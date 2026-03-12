"""
genre_classifier.py — Music genre classification using the dima806 model.

Uses the HuggingFace audio-classification pipeline with the
`dima806/music_genres_classification` model to predict the genre of an audio file.

NOTE: The model runs on CPU. For faster inference, run on a GPU instance.
The model is lazy-loaded on first call and cached for subsequent requests.
"""

import logging
from functools import lru_cache
from typing import Optional

logger = logging.getLogger(__name__)

# The classifier is loaded once and reused across requests
_classifier = None


def _get_classifier():
    """Lazy-load the genre classifier pipeline."""
    global _classifier
    if _classifier is None:
        try:
            from transformers import pipeline
            logger.info("Loading genre classifier model (dima806/music_genres_classification)...")
            _classifier = pipeline(
                "audio-classification",
                model="dima806/music_genres_classification",
            )
            logger.info("Genre classifier loaded successfully.")
        except Exception as e:
            logger.warning(f"Could not load genre classifier: {e}. Genre detection will be skipped.")
            _classifier = None
    return _classifier


def classify_genre(audio_path: str) -> Optional[dict]:
    """
    Classify the genre of an audio file.

    Args:
        audio_path: Path to a local audio file.

    Returns:
        Dict with 'predicted' (genre name) and 'confidence' (float 0-1),
        or None if the model is not available.

    Example return:
        { "predicted": "electronic", "confidence": 0.87 }
    """
    classifier = _get_classifier()
    if classifier is None:
        return None

    try:
        result = classifier(audio_path)
        if result and len(result) > 0:
            return {
                "predicted": result[0]["label"],
                "confidence": round(float(result[0]["score"]), 3),
                "top_5": [
                    {"label": r["label"], "score": round(float(r["score"]), 3)}
                    for r in result[:5]
                ],
            }
    except Exception as e:
        logger.warning(f"Genre classification failed: {e}")

    return None
