"""
main.py — Leetrack Audio Analysis API (V2)

FastAPI server providing audio analysis endpoints for the Leetrack coaching platform.
Uses librosa for fast basic analysis and optional HuggingFace models for deeper
musical understanding (genre, instruments, mood, structure).

Endpoints:
  GET  /          — Health check
  POST /detect    — Fast BPM, key, duration detection (for upload preview)
  POST /analyze   — Legacy endpoint (maps to /analyze/full for backwards compat)
  POST /analyze/full — Full analysis pipeline

Architecture:
  All heavy model loading is lazy (done on first request, cached thereafter).
  Models are imported from the api/models/ package.
  Audio feature extraction is in api/analysis/audio_features.py.
"""

import logging
import os
import asyncio
from concurrent.futures import ThreadPoolExecutor
from dotenv import load_dotenv

# Load environment variables from root .env or .env.local
load_dotenv()

# Sentry Observability
SENTRY_DSN = os.getenv("SENTRY_DSN")
if SENTRY_DSN:
    import sentry_sdk
    from sentry_sdk.integrations.fastapi import FastApiIntegration
    sentry_sdk.init(
        dsn=SENTRY_DSN,
        integrations=[FastApiIntegration()],
        traces_sample_rate=1.0,
    )

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Dict


from api.utils.audio_loader import download_audio, cleanup
from api.analysis.audio_features import extract_basic_features
from api.analysis.pipeline_fast import analyze_audio_fast
from api.analysis.section_analysis import detect_sections
from api.analysis.scoring import (
    calculate_completion_score_detailed,
    compute_completion_score,
)
from api.analysis.reference_comparison import compare_tracks

_log_handlers: list[logging.Handler] = [logging.StreamHandler()]
if os.getenv("LOG_TO_FILE", "").lower() in ("1", "true", "yes"):
    _log_handlers.append(logging.FileHandler("api_debug.log"))

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=_log_handlers,
    force=True,
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Leetrack Audio Analysis Engine",
    description="Audio feature extraction and coaching data pipeline for Leetrack V2.",
    version="2.0.0",
)

# Thread pool for running blocking librosa/model operations
_executor = ThreadPoolExecutor(max_workers=4)


@app.on_event("startup")
async def _startup_warmup() -> None:
    """Pre-compile librosa/numba before accepting traffic (Render free tier)."""
    from api.utils.warmup import warmup_librosa

    loop = asyncio.get_event_loop()
    await loop.run_in_executor(_executor, warmup_librosa)


CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Request / Response Models ────────────────────────────────────────────────

class DetectRequest(BaseModel):
    audio_url: str


class FullAnalysisRequest(BaseModel):
    audio_url: str
    genre: Optional[str] = None
    daw: Optional[str] = None
    run_advanced: Optional[bool] = False  # Set true to run slow models (genre, instruments, mood)


class CompareRequest(BaseModel):
    track_url: str       # Producer's track (Supabase storage URL or any accessible URL)
    reference_url: str   # Reference track to compare against


class CompareResponse(BaseModel):
    success: bool
    track: dict          # Basic features for the producer's track
    reference: dict      # Basic features for the reference track
    gap_report: dict     # BPM delta, key compatibility, energy curve stats, brightness delta


class ScoreRequest(BaseModel):
    # Option A: provide an audio URL and the API re-runs feature + section extraction.
    # Use this when no cached analysis data is available.
    audio_url: Optional[str] = None

    # Option B: provide pre-computed data from a cached /analyze/full result.
    # Much faster — avoids re-downloading and re-processing the audio.
    # Both sections AND basic_features must be provided together.
    sections: Optional[list[dict]] = None
    basic_features: Optional[dict] = None

    genre: Optional[str] = None  # Case-insensitive genre name (e.g. "Future Bass")


class ScoreBreakdown(BaseModel):
    arrangement_fullness: float  # 0–40
    section_variety: float       # 0–20
    energy_flow: float           # 0–25
    duration_completeness: float # 0–15
    details: dict                # Human-readable notes per dimension


class ScoreResponse(BaseModel):
    success: bool
    completion_score: int        # 0–100
    breakdown: ScoreBreakdown


# ─── Routes ───────────────────────────────────────────────────────────────────

@app.get("/")
def health_check():
    """Health check endpoint."""
    return {"status": "Leetrack analysis engine running", "version": "2.0.0"}


@app.post("/detect")
async def detect_audio(request: DetectRequest):
    """
    Fast audio detection — BPM, key, duration, format.

    Used during the upload flow to show detected values before the user
    confirms and launches a full coaching session. Runs only librosa-based
    analysis (fast, CPU-only).

    Input:  { audio_url: string }
    Output: { bpm, key, duration_seconds, energy_curve }
    """
    tmp_file = None
    detect_max_seconds = float(os.getenv("DETECT_MAX_AUDIO_SECONDS", "90"))
    detect_max_bytes = int(os.getenv("DETECT_MAX_DOWNLOAD_BYTES", "25000000"))
    detect_timeout = int(os.getenv("DETECT_DOWNLOAD_TIMEOUT", "45"))
    try:
        loop = asyncio.get_event_loop()

        tmp_file = await loop.run_in_executor(
            _executor,
            lambda: download_audio(
                request.audio_url,
                max_bytes=detect_max_bytes,
                timeout=detect_timeout,
            ),
        )

        features, _sections = await loop.run_in_executor(
            _executor,
            analyze_audio_fast,
            tmp_file,
            detect_max_seconds,
            2,
        )

        return {
            "success": True,
            "data": {
                "bpm": features["bpm"],
                "key": features["key"],
                "duration_seconds": features["duration_seconds"],
                "energy_curve": features["energy_curve"],
            },
        }

    except RuntimeError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.exception("Error in /detect")
        raise HTTPException(status_code=500, detail=f"Detection failed: {str(e)}")
    finally:
        if tmp_file:
            cleanup(tmp_file)


@app.post("/analyze")
async def analyze_legacy(payload: dict):
    """
    Legacy /analyze endpoint — maintained for backwards compatibility with V1.

    Maps to the /analyze/full pipeline. Accepts the old payload format:
    { audio_url: string }
    """
    audio_url = payload.get("audio_url")
    if not audio_url:
        raise HTTPException(status_code=400, detail="Missing audio_url in payload")

    request = FullAnalysisRequest(audio_url=audio_url, run_advanced=False)
    return await analyze_full(request)


@app.post("/analyze/full")
async def analyze_full(request: FullAnalysisRequest):
    """
    Full audio analysis pipeline.

    Runs basic librosa analysis (always fast) plus optional advanced models
    (genre classification, instrument detection, mood, section detection).

    When run_advanced=True, this endpoint will attempt to load and run the
    HuggingFace models. These are slow on CPU — use a GPU instance for production.

    Input:
      { audio_url, genre?, daw?, run_advanced? }

    Output:
      {
        basic: { bpm, key, lufs, brightness_centroid, duration_seconds, energy_curve },
        structure: { sections: [...] },
        genre_detection: { predicted, confidence } | null,
        instruments: [...] | null,
        mood: { categorical, valence, arousal } | null,
      }
    """
    tmp_file = None
    try:
        loop = asyncio.get_event_loop()

        # Step 1: Download audio
        tmp_file = await loop.run_in_executor(
            _executor, download_audio, request.audio_url
        )

        # Step 2: Basic features (always run — fast, no heavy models)
        basic = await loop.run_in_executor(
            _executor, extract_basic_features, tmp_file
        )

        # Step 3: Structure detection (medium speed — librosa only)
        sections = await loop.run_in_executor(
            _executor,
            detect_sections,
            tmp_file,
            basic["bpm"],
            6,
        )

        result = {
            "success": True,
            "data": {
                "basic": {
                    "bpm": basic["bpm"],
                    "key": basic["key"],
                    "lufs": basic["lufs"],
                    "brightness_centroid": basic["brightness_centroid"],
                    "duration_seconds": basic["duration_seconds"],
                    "energy_curve": basic["energy_curve"],
                },
                "structure": {"sections": sections},
                "genre_detection": None,
                "instruments": None,
                "mood": None,
            },
        }

        # Step 4: Advanced model analysis (optional — only if run_advanced=True)
        if request.run_advanced:
            # Run genre, instrument, and mood detection in parallel
            genre_future = loop.run_in_executor(
                _executor, _safe_classify_genre, tmp_file
            )
            instrument_future = loop.run_in_executor(
                _executor, _safe_detect_instruments, tmp_file
            )
            mood_future = loop.run_in_executor(
                _executor, _safe_detect_mood, tmp_file
            )

            genre_result, instrument_result, mood_result = await asyncio.gather(
                genre_future, instrument_future, mood_future,
                return_exceptions=True,
            )

            result["data"]["genre_detection"] = (
                genre_result if not isinstance(genre_result, Exception) else None
            )
            result["data"]["instruments"] = (
                instrument_result if not isinstance(instrument_result, Exception) else None
            )
            result["data"]["mood"] = (
                mood_result if not isinstance(mood_result, Exception) else None
            )

        return result

    except RuntimeError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.exception("Error in /analyze/full")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")
    finally:
        if tmp_file:
            cleanup(tmp_file)


@app.post("/score", response_model=ScoreResponse)
async def score_track(request: ScoreRequest) -> ScoreResponse:
    """
    Calculate a completion score (0–100) for a music track.

    Supports two modes:

    Mode A — audio URL (slower, re-runs full analysis):
      { "audio_url": "https://...", "genre": "Future Bass" }

    Mode B — pre-computed data (fast, preferred when session data is cached):
      {
        "sections": [...],       # from /analyze/full response
        "basic_features": {...}, # from /analyze/full response
        "genre": "Future Bass"
      }

    Response:
      {
        "success": true,
        "completion_score": 67,
        "breakdown": {
          "arrangement_fullness": 30.0,
          "section_variety": 14.5,
          "energy_flow": 17.2,
          "duration_completeness": 15.0,
          "details": { ... }
        }
      }
    """
    tmp_file = None
    try:
        loop = asyncio.get_event_loop()

        # Mode B: pre-computed sections + features provided — no audio I/O needed.
        if request.sections is not None and request.basic_features is not None:
            result = await loop.run_in_executor(
                _executor,
                calculate_completion_score_detailed,
                request.sections,
                request.basic_features,
                request.genre,
            )
            return ScoreResponse(
                success=True,
                completion_score=result["total"],
                breakdown=ScoreBreakdown(
                    arrangement_fullness=result["arrangement_fullness"],
                    section_variety=result["section_variety"],
                    energy_flow=result["energy_flow"],
                    duration_completeness=result["duration_completeness"],
                    details=result["details"],
                ),
            )

        # Mode A: audio URL provided — download and run full pipeline.
        if request.audio_url:
            tmp_file = await loop.run_in_executor(
                _executor, download_audio, request.audio_url
            )

            # compute_completion_score runs extract_basic_features + detect_sections
            # internally, but we need the breakdown too — so run the detailed path.
            basic = await loop.run_in_executor(
                _executor, extract_basic_features, tmp_file
            )
            sections = await loop.run_in_executor(
                _executor, detect_sections, tmp_file, basic["bpm"], 6
            )
            result = await loop.run_in_executor(
                _executor,
                calculate_completion_score_detailed,
                sections,
                basic,
                request.genre,
            )
            return ScoreResponse(
                success=True,
                completion_score=result["total"],
                breakdown=ScoreBreakdown(
                    arrangement_fullness=result["arrangement_fullness"],
                    section_variety=result["section_variety"],
                    energy_flow=result["energy_flow"],
                    duration_completeness=result["duration_completeness"],
                    details=result["details"],
                ),
            )

        raise HTTPException(
            status_code=422,
            detail=(
                "Provide either 'audio_url' (Mode A) or both "
                "'sections' + 'basic_features' (Mode B)."
            ),
        )

    except HTTPException:
        raise
    except RuntimeError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.exception("Error in /score")
        raise HTTPException(status_code=500, detail=f"Scoring failed: {str(e)}")
    finally:
        if tmp_file:
            cleanup(tmp_file)


@app.post("/compare", response_model=CompareResponse)
async def compare_tracks_endpoint(request: CompareRequest) -> CompareResponse:
    """
    Compare a producer's track against a reference track.

    Downloads both audio files, runs extract_basic_features on each, then returns
    a structured gap report covering energy curve shape, BPM distance, key
    compatibility, and brightness difference.

    Input:
      { "track_url": "https://...", "reference_url": "https://..." }

    Output:
      {
        "success": true,
        "track":     { bpm, key, brightness_centroid, duration_seconds },
        "reference": { bpm, key, brightness_centroid, duration_seconds },
        "gap_report": {
          "bpm_delta": 10.5,
          "key_compatibility": { track_key, reference_key, relationship, score },
          "energy_curve": { correlation, mean_diff },
          "brightness_delta": -320.5
        }
      }

    key_compatibility.score:
      0.0 = same key | 0.3 = relative major/minor | 1.0 = unrelated
    brightness_delta:
      positive = track is brighter than reference; negative = reference is brighter
    """
    track_tmp = None
    reference_tmp = None
    try:
        loop = asyncio.get_event_loop()

        # Download both files in parallel
        track_future = loop.run_in_executor(_executor, download_audio, request.track_url)
        reference_future = loop.run_in_executor(_executor, download_audio, request.reference_url)
        track_tmp, reference_tmp = await asyncio.gather(track_future, reference_future)

        result = await loop.run_in_executor(
            _executor, compare_tracks, track_tmp, reference_tmp
        )

        return CompareResponse(
            success=True,
            track=result["track"],
            reference=result["reference"],
            gap_report=result["gap_report"],
        )

    except RuntimeError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.exception("Error in /compare")
        raise HTTPException(status_code=500, detail=f"Comparison failed: {str(e)}")
    finally:
        if track_tmp:
            cleanup(track_tmp)
        if reference_tmp:
            cleanup(reference_tmp)


# ─── Safe wrappers (return None instead of raising on model failure) ──────────

def _safe_classify_genre(audio_path: str):
    """Call genre classifier, return None on any error."""
    try:
        from api.models.genre_classifier import classify_genre
        return classify_genre(audio_path)
    except Exception as e:
        logger.warning(f"Genre classification skipped: {e}")
        return None


def _safe_detect_instruments(audio_path: str):
    """Call instrument detector, return None on any error."""
    try:
        from api.models.instrument_detector import detect_instruments
        return detect_instruments(audio_path)
    except Exception as e:
        logger.warning(f"Instrument detection skipped: {e}")
        return None


def _safe_detect_mood(audio_path: str):
    """Call mood detector, return None on any error."""
    try:
        from api.models.mood_detector import detect_mood
        return detect_mood(audio_path)
    except Exception as e:
        logger.warning(f"Mood detection skipped: {e}")
        return None


# ─── Phase 5 AI Coaching Pipeline Endpoint ───────────────────────────────────

class CoachRequest(BaseModel):
    session_id: str
    user_id: Optional[str] = "00000000-0000-0000-0000-000000000000"
    audio_url: str
    daw: str = "FL Studio"
    genre: str = "Future Bass"
    stuck_description: Optional[str] = "Stuck mid-track"
    vibe_description: Optional[str] = "Energetic & finished"
    track_stage: Optional[str] = "partial"
    reference_track_url: Optional[str] = None


@app.post("/analyze/coach")
async def analyze_coach_endpoint(request: CoachRequest):
    """
    Phase 5 AI Coaching Pipeline Endpoint.
    Orchestrates stem separation, MERT feature extraction, genre conventions,
    5-dimension completion score, and Qwen2-Audio DAW-specific coaching output.
    Uses Supabase coaching_sessions table for result caching.
    """
    logger.info(f"POST /analyze/coach received for session_id={request.session_id}, daw={request.daw}, genre={request.genre}")
    
    try:
        from api.services.coaching_engine import run_coaching_engine
        
        loop = asyncio.get_event_loop()
        context = {
            "stuck_description": request.stuck_description,
            "vibe_description": request.vibe_description,
            "track_stage": request.track_stage,
            "genre": request.genre,
            "reference_url": request.reference_track_url,
        }
        
        coaching_result = await loop.run_in_executor(
            _executor,
            run_coaching_engine,
            request.audio_url,
            request.session_id,
            request.user_id,
            request.daw,
            request.genre,
            context
        )
        
        return {
            "success": True,
            "session_id": request.session_id,
            "coaching": coaching_result,
            "analysis": coaching_result.get("analysis") if isinstance(coaching_result, dict) else None,
        }
    except Exception as e:
        logger.exception(f"Error in /analyze/coach for session_id={request.session_id}")
        raise HTTPException(status_code=500, detail=f"Coaching pipeline failed: {str(e)}")


class ChatRequest(BaseModel):
    session_id: Optional[str] = None
    message: str
    conversation_history: Optional[List[Dict[str, str]]] = []
    daw: Optional[str] = "FL Studio"


@app.post("/analyze/chat")
async def analyze_chat_endpoint(request: ChatRequest):
    """
    Phase 5 Interactive Chat Coaching Endpoint.
    Fast text-only chat coaching (3-8s latency) using session context & conversation history.
    """
    logger.info(f"POST /analyze/chat received for session_id={request.session_id}")
    
    try:
        from api.services.chat_service import handle_chat_coaching
        
        loop = asyncio.get_event_loop()
        chat_result = await loop.run_in_executor(
            _executor,
            handle_chat_coaching,
            request.session_id or "",
            request.message,
            request.conversation_history or [],
            request.daw or "FL Studio"
        )
        
        return {
            "success": True,
            "reply": chat_result["reply"],
            "session_id": request.session_id
        }
    except Exception as e:
        logger.exception(f"Error in /analyze/chat for session_id={request.session_id}")
        raise HTTPException(status_code=500, detail=f"Chat coaching failed: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("api.main:app", host="0.0.0.0", port=port, reload=True)

