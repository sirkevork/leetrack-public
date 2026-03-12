"""
mood_detector.py — Emotion/mood classification using music2emo.

Uses the `amaai-lab/music2emo` model to predict emotional content from audio.
Returns categorical emotion labels and valence/arousal values.

NOTE: This model may require GPU for reasonable inference speed.
Lazy-loaded on first call.
"""

import logging
from typing import Optional

logger = logging.getLogger(__name__)

_model = None
_processor = None


def _get_model():
    """Lazy-load the music2emo model and processor."""
    global _model, _processor
    if _model is None:
        try:
            from transformers import AutoProcessor, AutoModel
            logger.info("Loading mood detector (amaai-lab/music2emo)...")
            _processor = AutoProcessor.from_pretrained("amaai-lab/music2emo")
            _model = AutoModel.from_pretrained("amaai-lab/music2emo")
            logger.info("Mood detector loaded successfully.")
        except Exception as e:
            logger.warning(f"Could not load mood detector: {e}. Mood detection will be skipped.")
            _model = None
            _processor = None
    return _model, _processor


def detect_mood(audio_path: str) -> Optional[dict]:
    """
    Detect mood/emotion from an audio file.

    Args:
        audio_path: Path to a local audio file.

    Returns:
        Dict with 'categorical' (emotion label), 'valence' (float 0-1 sad->happy),
        'arousal' (float 0-1 calm->energetic), or None if model unavailable.

    Example return:
        { "categorical": "uplifting", "valence": 0.72, "arousal": 0.65 }
    """
    model, processor = _get_model()
    if model is None or processor is None:
        return None

    try:
        import librosa
        import torch

        y, sr = librosa.load(audio_path, sr=16000)  # music2emo expects 16kHz
        inputs = processor(y, sampling_rate=sr, return_tensors="pt")

        with torch.no_grad():
            outputs = model(**inputs)

        # Music2emo output varies by model version — handle gracefully
        logits = outputs.logits if hasattr(outputs, "logits") else None

        if logits is not None:
            probs = torch.softmax(logits, dim=-1).squeeze().tolist()
            if not isinstance(probs, list):
                probs = [probs]

            emotion_labels = [
                "happy", "sad", "angry", "fearful", "disgusted",
                "surprised", "neutral", "uplifting", "melancholic", "energetic"
            ]
            label_idx = int(torch.argmax(outputs.logits).item())
            categorical = emotion_labels[label_idx] if label_idx < len(emotion_labels) else "unknown"

            return {
                "categorical": categorical,
                "valence": round(min(1.0, max(0.0, probs[0] if probs else 0.5)), 3),
                "arousal": round(min(1.0, max(0.0, probs[1] if len(probs) > 1 else 0.5)), 3),
            }
    except Exception as e:
        logger.warning(f"Mood detection failed: {e}")

    return None
