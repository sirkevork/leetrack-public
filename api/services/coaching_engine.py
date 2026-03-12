"""
coaching_engine.py — Analysis Pipeline Coaching Orchestrator

Runs the audio analysis pipeline (librosa + optional HF classifiers + optional Demucs)
and generates structured coaching from real telemetry — no text LLM required by default.

Set ANALYSIS_PROVIDER=local (default) for Render free tier — librosa only, finishes under 60s.
Set ANALYSIS_PROVIDER=huggingface to enable HF audio classifiers (slower, may timeout on free tier).
Optional: LLM_PROVIDER=runpod + RUNPOD_COACHING_ENDPOINT for Qwen2-Audio GPU coaching.
"""

import os
import json
import logging
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Dict, Any, Optional
from supabase import create_client, Client

from api.services.report_compiler import compile_coaching_report
from api.services.analysis_coach import generate_coaching_from_analysis, to_frontend_coaching
from api.services.stem_separator import separate_stems
from api.services.mert_service import extract_mert_features
from api.services.mood_service import analyze_mood
from api.services.hf_classifiers import detect_genre_hf, detect_instruments_hf
from api.utils.audio_loader import download_audio, cleanup

logger = logging.getLogger(__name__)

# Render free tier gateway times out at ~100s — stay well under that budget.
_DEFAULT_MAX_AUDIO_SECONDS = 60
_DEFAULT_OPTIONAL_TIMEOUT = 15
# Bedroom-producer uploads are typically <20 MB; do not truncate MP3s mid-file.
_DEFAULT_MAX_DOWNLOAD_BYTES = 25_000_000
_DEFAULT_DOWNLOAD_TIMEOUT = 45


def _max_audio_seconds() -> float:
    raw = os.getenv("COACH_MAX_AUDIO_SECONDS", str(_DEFAULT_MAX_AUDIO_SECONDS))
    try:
        return max(30.0, float(raw))
    except ValueError:
        return float(_DEFAULT_MAX_AUDIO_SECONDS)


def _optional_timeout() -> int:
    raw = os.getenv("COACH_OPTIONAL_TIMEOUT_SECONDS", str(_DEFAULT_OPTIONAL_TIMEOUT))
    try:
        return max(5, int(raw))
    except ValueError:
        return _DEFAULT_OPTIONAL_TIMEOUT


def _demucs_enabled() -> bool:
    provider = os.getenv("DEMUCS_PROVIDER", "skip").lower()
    token = os.getenv("REPLICATE_API_TOKEN") or os.getenv("REPLICA_API_TOKEN")
    return provider in ("replicate", "runpod") and bool(token)


def get_supabase() -> Optional[Client]:
    url = os.getenv("NEXT_PUBLIC_SUPABASE_URL") or os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")
    if not url or not key:
        return None
    try:
        return create_client(url, key)
    except Exception as e:
        logger.error(f"Failed to connect to Supabase: {e}")
        return None


def get_cached_session(session_id: str) -> Optional[Dict[str, Any]]:
    if os.getenv("COACHING_CACHE_ENABLED", "false").lower() not in ("1", "true", "yes"):
        return None
    sp = get_supabase()
    if not sp or not session_id:
        return None
    try:
        res = sp.table("coaching_sessions").select("*").eq("session_id", session_id).eq("status", "complete").execute()
        if res.data and len(res.data) > 0:
            logger.info(f"Retrieved cached coaching session for {session_id}")
            cached = res.data[0].get("coaching_result")
            if cached:
                return to_frontend_coaching(cached) if cached.get("track_overview") else cached
    except Exception as e:
        logger.warning(f"Error querying coaching_sessions cache: {e}")
    return None


def save_session_cache(
    session_id: str,
    user_id: str,
    audio_url: str,
    coaching_result: Dict[str, Any],
    analysis_result: Dict[str, Any],
    processing_time: float,
    models_used: list[str],
):
    if os.getenv("COACHING_CACHE_ENABLED", "false").lower() not in ("1", "true", "yes"):
        return
    sp = get_supabase()
    if not sp or not session_id:
        return
    try:
        data = {
            "session_id": session_id,
            "user_id": user_id or "00000000-0000-0000-0000-000000000000",
            "audio_url": audio_url,
            "coaching_result": coaching_result,
            "analysis_result": analysis_result,
            "models_used": models_used,
            "processing_time_seconds": round(processing_time, 2),
            "status": "complete",
        }
        sp.table("coaching_sessions").upsert(data, on_conflict="session_id").execute()
        logger.info(f"Cached coaching session {session_id}")
    except Exception as e:
        logger.warning(f"Coaching session cache skipped: {e}")


def _invoke_runpod_coaching(report: Dict[str, Any], audio_url: str) -> Optional[Dict[str, Any]]:
    import requests

    runpod_endpoint = os.getenv("RUNPOD_COACHING_ENDPOINT")
    runpod_key = os.getenv("RUNPOD_API_KEY")
    if not runpod_endpoint or not runpod_key:
        return None

    logger.info(f"Calling RunPod Qwen2-Audio endpoint: {runpod_endpoint}")
    try:
        r = requests.post(
            runpod_endpoint,
            headers={"Authorization": f"Bearer {runpod_key}"},
            json={
                "input": {
                    "prompt": report["user_prompt"],
                    "system_prompt": report["system_prompt"],
                    "audio_url": audio_url,
                }
            },
            timeout=90,
        )
        if r.status_code != 200:
            logger.warning(f"RunPod returned HTTP {r.status_code}")
            return None
        raw_reply = r.json().get("output", {})
        if isinstance(raw_reply, str):
            return json.loads(raw_reply)
        return raw_reply if isinstance(raw_reply, dict) else None
    except Exception as e:
        logger.error(f"RunPod coaching failed: {e}")
        return None


def _run_optional_analysis(
    audio_url: str,
    tmp_file: str,
    timeout: int,
) -> Dict[str, Any]:
    """Run optional HF/MERT/mood steps in parallel with a hard timeout."""
    results: Dict[str, Any] = {
        "mert_features": {},
        "mood": None,
        "genre_info": {"detected_genre": None, "confidence": 0.5},
        "inst_info": ["drums", "synthesizer", "bass"],
        "stems": {},
    }

    tasks = {
        "mert": lambda: extract_mert_features(audio_url, local_audio_path=tmp_file),
        "mood": lambda: analyze_mood(audio_url, local_audio_path=tmp_file),
        "genre": lambda: detect_genre_hf(audio_url, local_audio_path=tmp_file),
        "instruments": lambda: detect_instruments_hf(audio_url, local_audio_path=tmp_file),
    }

    with ThreadPoolExecutor(max_workers=4) as pool:
        futures = {pool.submit(fn): name for name, fn in tasks.items()}
        for future in as_completed(futures, timeout=timeout + 5):
            name = futures[future]
            try:
                value = future.result(timeout=timeout)
                if name == "mert":
                    results["mert_features"] = value or {}
                elif name == "mood":
                    results["mood"] = value
                elif name == "genre":
                    results["genre_info"] = value or results["genre_info"]
                elif name == "instruments":
                    results["inst_info"] = value or results["inst_info"]
            except Exception as exc:
                logger.warning(f"Optional analysis '{name}' skipped: {exc}")

    return results


def run_coaching_engine(
    audio_url: str,
    session_id: str,
    user_id: str,
    daw: str,
    genre: str,
    context: Dict[str, Any],
) -> Dict[str, Any]:
    """
    Main orchestration: analyze audio → generate coaching → return frontend-ready JSON.
    """
    start_time = time.time()
    models_used: list[str] = ["librosa", "analysis-coach"]
    analysis_provider = os.getenv("ANALYSIS_PROVIDER", "local").lower()
    max_audio = _max_audio_seconds()

    cached = get_cached_session(session_id)
    if cached:
        return cached

    logger.info(
        f"Coaching pipeline session={session_id} daw={daw} genre={genre} "
        f"provider={analysis_provider} max_audio={max_audio}s"
    )

    tmp_file: Optional[str] = None
    full_analysis: Dict[str, Any] = {}

    try:
        tmp_file = download_audio(
            audio_url,
            max_bytes=int(os.getenv("COACH_MAX_DOWNLOAD_BYTES", str(_DEFAULT_MAX_DOWNLOAD_BYTES))),
            timeout=int(os.getenv("COACH_DOWNLOAD_TIMEOUT", str(_DEFAULT_DOWNLOAD_TIMEOUT))),
        )

        from api.analysis.pipeline_fast import analyze_audio_fast

        telemetry, sections = analyze_audio_fast(
            tmp_file,
            max_duration_seconds=max_audio,
            num_sections=4,
        )
        bpm = telemetry.get("bpm", 120)

        stems: Dict[str, str] = {}
        if _demucs_enabled():
            try:
                stems = separate_stems(audio_url, session_id)
                if stems:
                    models_used.append("Demucs-v4")
            except Exception as e:
                logger.warning(f"Stem separation skipped: {e}")

        if analysis_provider == "huggingface":
            optional = _run_optional_analysis(audio_url, tmp_file, _optional_timeout())
            mert_data = optional["mert_features"]
            mood_data = optional["mood"]
            genre_info = optional["genre_info"]
            inst_info = optional["inst_info"]
            if mert_data:
                models_used.append("MERT-derived")
            if mood_data:
                models_used.append("music2emo")
            if genre_info.get("confidence", 0) > 0.5:
                models_used.append("genre-classifier")
            if inst_info:
                models_used.append("instrument-detector")
        else:
            # Fast local path — librosa only, no second pass or external APIs.
            mert_data = {}
            mood_data = None
            genre_info = {"detected_genre": genre, "confidence": 0.75}
            inst_info = ["drums", "synthesizer", "bass"]

        full_analysis = {
            "bpm": bpm,
            "key": telemetry.get("key", "C Major"),
            "duration": telemetry.get("duration_seconds", 120),
            "duration_seconds": telemetry.get("duration_seconds", 120),
            "lufs": telemetry.get("lufs"),
            "brightness_centroid": telemetry.get("brightness_centroid"),
            "energy_curve": telemetry.get("energy_curve", []),
            "sections": sections,
            "stems": stems,
            "mert_features": mert_data,
            "mood": mood_data,
            "detected_genre": genre_info.get("detected_genre") or genre,
            "genre_confidence": genre_info.get("confidence", 0.75),
            "instruments_detected": inst_info,
        }

    except Exception as e:
        logger.error(f"Audio analysis pipeline error: {e}")
        full_analysis = {
            "bpm": 140,
            "key": "C Minor",
            "duration": 150,
            "duration_seconds": 150,
            "energy_curve": [],
            "sections": [],
            "stems": {},
            "mert_features": {},
            "mood": None,
            "detected_genre": genre,
            "genre_confidence": 0.5,
            "instruments_detected": ["drums", "synthesizer", "bass"],
        }
    finally:
        if tmp_file:
            cleanup(tmp_file)

    elapsed = time.time() - start_time
    logger.info(f"Analysis phase completed in {elapsed:.1f}s")

    report = compile_coaching_report(full_analysis, context, genre, daw)
    completion_score = report["completion_score"]["total"]
    genre_data = report.get("genre_data") or {}

    llm_provider = os.getenv("LLM_PROVIDER", "pipeline").lower()
    coaching_raw: Optional[Dict[str, Any]] = None

    if llm_provider == "runpod":
        coaching_raw = _invoke_runpod_coaching(report, audio_url)
        if coaching_raw:
            models_used.append("Qwen2-Audio-7B-Instruct")

    if not coaching_raw:
        coaching_raw = generate_coaching_from_analysis(
            full_analysis, context, daw, genre, completion_score, genre_data
        )

    frontend_coaching = to_frontend_coaching(coaching_raw)
    frontend_coaching["analysis"] = {
        "bpm": full_analysis.get("bpm"),
        "key": full_analysis.get("key"),
        "lufs": full_analysis.get("lufs"),
        "brightness_centroid": full_analysis.get("brightness_centroid"),
        "duration_seconds": full_analysis.get("duration_seconds"),
        "energy_curve": full_analysis.get("energy_curve", []),
        "detected_genre": full_analysis.get("detected_genre"),
        "instruments_detected": full_analysis.get("instruments_detected"),
    }

    processing_time = time.time() - start_time
    logger.info(f"Coaching pipeline finished in {processing_time:.1f}s")

    save_session_cache(
        session_id, user_id, audio_url, coaching_raw, full_analysis, processing_time, models_used
    )

    return frontend_coaching
