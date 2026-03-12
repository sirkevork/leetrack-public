"""
hf_classifiers.py — HuggingFace Classifier Services (Genre & Instrument Detection)

Wraps HF Inference API calls for:
- dima806/music_genres_classification (Genre Auto-detection)
- dima806/musical_instrument_detection (Instrument Detection)
"""

import os
import logging
import requests
from typing import Dict, Any, List, Optional

logger = logging.getLogger(__name__)

GENRE_MODEL_ID = "dima806/music_genres_classification"
INSTRUMENT_MODEL_ID = "dima806/musical_instrument_detection"


def _use_hf_api() -> bool:
    provider = os.getenv("ANALYSIS_PROVIDER", "local").lower()
    return provider == "huggingface"


def detect_genre_hf(audio_url: str, local_audio_path: Optional[str] = None) -> Dict[str, Any]:
    """
    Detects genre using HuggingFace genre classifier model.
    Returns: {"detected_genre": str, "confidence": float}
    """
    hf_token = os.getenv("HF_API_TOKEN") or os.getenv("HUGGINGFACE_API_KEY")
    if not hf_token or not _use_hf_api():
        return {"detected_genre": "Pop", "confidence": 0.50}

    try:
        if local_audio_path and os.path.exists(local_audio_path):
            with open(local_audio_path, 'rb') as f:
                audio_data = f.read()
        else:
            resp = requests.get(audio_url, timeout=30)
            if resp.status_code != 200:
                return {"detected_genre": "Pop", "confidence": 0.50}
            audio_data = resp.content

        r = requests.post(
            f"https://api-inference.huggingface.co/models/{GENRE_MODEL_ID}",
            headers={"Authorization": f"Bearer {hf_token}"},
            data=audio_data,
            timeout=30
        )
        if r.status_code == 200:
            res = r.json()
            if isinstance(res, list) and len(res) > 0:
                top = res[0]
                return {
                    "detected_genre": top.get("label", "Pop").capitalize(),
                    "confidence": round(top.get("score", 0.85), 2)
                }
    except Exception as e:
        logger.warning(f"Genre detection failed: {e}")

    return {"detected_genre": "Pop", "confidence": 0.50}

def detect_instruments_hf(audio_url: str, local_audio_path: Optional[str] = None) -> List[str]:
    """
    Detects present instruments using HuggingFace instrument detection model.
    Returns list of instrument strings.
    """
    hf_token = os.getenv("HF_API_TOKEN") or os.getenv("HUGGINGFACE_API_KEY")
    default_instruments = ["drums", "synthesizer", "bass"]
    if not hf_token or not _use_hf_api():
        return default_instruments

    try:
        if local_audio_path and os.path.exists(local_audio_path):
            with open(local_audio_path, 'rb') as f:
                audio_data = f.read()
        else:
            resp = requests.get(audio_url, timeout=30)
            if resp.status_code != 200:
                return default_instruments
            audio_data = resp.content

        r = requests.post(
            f"https://api-inference.huggingface.co/models/{INSTRUMENT_MODEL_ID}",
            headers={"Authorization": f"Bearer {hf_token}"},
            data=audio_data,
            timeout=30
        )
        if r.status_code == 200:
            res = r.json()
            if isinstance(res, list):
                instruments = [item.get("label", "").lower() for item in res if item.get("score", 0) > 0.2]
                if instruments:
                    return list(set(instruments))[:5]
    except Exception as e:
        logger.warning(f"Instrument detection failed: {e}")

    return default_instruments
