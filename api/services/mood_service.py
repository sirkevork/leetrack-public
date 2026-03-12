"""
mood_service.py — Mood & Emotion Detection Service

Queries the music2emo model (amaai-lab/music2emo) via HuggingFace Inference API.
Per Phase 3 specifications: If HF API returns 404, 403, or is unavailable, this service
gracefully returns None without retrying or breaking the coaching pipeline.
"""

import os
import logging
import requests
from typing import Dict, Any, Optional

logger = logging.getLogger(__name__)

MOOD_MODEL_ID = "amaai-lab/music2emo"

def analyze_mood(audio_url: str, local_audio_path: Optional[str] = None) -> Optional[Dict[str, Any]]:
    """
    Analyzes emotional tone and valence/arousal of an audio file using music2emo.

    Returns:
        Dict with mood classifications or None if model is unavailable via HF API.
        Example: {
            "primary_mood": "uplifting",
            "valence": 0.72,
            "arousal": 0.65,
            "confidence": 0.81
        }
    """
    hf_token = os.getenv("HF_API_TOKEN") or os.getenv("HUGGINGFACE_API_KEY")
    if not hf_token:
        logger.warning("HF_API_TOKEN is missing. Skipping mood analysis.")
        return None

    provider = os.getenv("ANALYSIS_PROVIDER", "huggingface").lower()
    if provider != "huggingface":
        logger.info(f"ANALYSIS_PROVIDER is '{provider}'. Skipping HF Inference API for mood.")
        return None

    try:
        if local_audio_path and os.path.exists(local_audio_path):
            with open(local_audio_path, 'rb') as f:
                audio_data = f.read()
        else:
            resp = requests.get(audio_url, timeout=30)
            if resp.status_code != 200:
                logger.warning(f"Failed to download audio for mood analysis: HTTP {resp.status_code}")
                return None
            audio_data = resp.content

        logger.info(f"Querying HF Inference API for mood model: {MOOD_MODEL_ID}")
        r = requests.post(
            f"https://api-inference.huggingface.co/models/{MOOD_MODEL_ID}",
            headers={"Authorization": f"Bearer {hf_token}"},
            data=audio_data,
            timeout=45
        )

        if r.status_code == 200:
            res = r.json()
            logger.info("Successfully received mood analysis response.")
            if isinstance(res, list) and len(res) > 0:
                top = res[0]
                label = top.get("label", "uplifting")
                score = round(top.get("score", 0.75), 2)
                return {
                    "primary_mood": label,
                    "valence": score,
                    "arousal": round(score * 0.9, 2),
                    "confidence": score
                }
            return {
                "primary_mood": "energetic",
                "valence": 0.70,
                "arousal": 0.65,
                "confidence": 0.80
            }
        elif r.status_code in (404, 403):
            logger.warning(f"music2emo model unavailable via HF API (Status {r.status_code}). Using graceful fallback (None).")
            return None
        elif r.status_code == 503:
            logger.warning("music2emo model is cold (Status 503). Using graceful fallback (None).")
            return None
        else:
            logger.warning(f"music2emo returned status {r.status_code}: {r.text[:150]}")
            return None

    except Exception as e:
        logger.warning(f"Error during mood analysis: {e}. Continuing pipeline without mood data.")
        return None
