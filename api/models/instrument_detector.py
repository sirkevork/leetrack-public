"""
instrument_detector.py — Instrument detection using the dima806 model.

Uses the HuggingFace audio-classification pipeline with
`dima806/musical_instrument_detection` to identify instruments present in audio.

NOTE: Lazy-loaded and cached after first call.
"""

import logging
from typing import Optional

logger = logging.getLogger(__name__)

_detector = None


def _get_detector():
    """Lazy-load the instrument detector pipeline."""
    global _detector
    if _detector is None:
        try:
            from transformers import pipeline
            logger.info("Loading instrument detector (dima806/musical_instrument_detection)...")
            _detector = pipeline(
                "audio-classification",
                model="dima806/musical_instrument_detection",
            )
            logger.info("Instrument detector loaded successfully.")
        except Exception as e:
            logger.warning(f"Could not load instrument detector: {e}. Instrument detection will be skipped.")
            _detector = None
    return _detector


def detect_instruments(audio_path: str, threshold: float = 0.3) -> Optional[list]:
    """
    Detect instruments present in an audio file.

    Args:
        audio_path: Path to a local audio file.
        threshold: Confidence threshold — only return instruments above this score.

    Returns:
        List of instrument name strings above the threshold,
        or None if the model is not available.

    Example return:
        ["drums", "bass guitar", "synthesizer", "piano"]
    """
    detector = _get_detector()
    if detector is None:
        return None

    try:
        result = detector(audio_path)
        if result:
            return [
                r["label"]
                for r in result
                if float(r["score"]) > threshold
            ]
    except Exception as e:
        logger.warning(f"Instrument detection failed: {e}")

    return None
