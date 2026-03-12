"""
mert_extractor.py — Music feature extraction using MERT-v1-330M.

MERT (Music Encoder Representations from Transformers) extracts rich musical
representations that can be used for genre, mood, key, and rhythm analysis.
This module provides raw feature extraction — downstream classification models
can consume these features.

NOTE: MERT requires significant memory (~2GB RAM or GPU VRAM). It's lazy-loaded
and cached. Consider running on a GPU instance for production use.
"""

import logging
import numpy as np
from typing import Optional

logger = logging.getLogger(__name__)

_model = None
_processor = None


def _get_model():
    """Lazy-load the MERT model and feature extractor."""
    global _model, _processor
    if _model is None:
        try:
            from transformers import AutoModel, AutoFeatureExtractor
            logger.info("Loading MERT-v1-330M model...")
            _processor = AutoFeatureExtractor.from_pretrained(
                "m-a-p/MERT-v1-330M",
                trust_remote_code=True,
            )
            _model = AutoModel.from_pretrained(
                "m-a-p/MERT-v1-330M",
                trust_remote_code=True,
            )
            _model.eval()  # Inference mode
            logger.info("MERT-v1-330M loaded successfully.")
        except Exception as e:
            logger.warning(f"Could not load MERT model: {e}. Deep feature extraction will be skipped.")
            _model = None
            _processor = None
    return _model, _processor


def extract_mert_features(audio_path: str) -> Optional[np.ndarray]:
    """
    Extract MERT embeddings from an audio file.

    Processes up to the first 30 seconds of audio (MERT's optimal window).
    For longer tracks, process section-by-section and aggregate.

    Args:
        audio_path: Path to a local audio file.

    Returns:
        Numpy array of shape (layers, time_steps, hidden_size) containing
        the layer-wise hidden states, or None if the model is unavailable.
    """
    model, processor = _get_model()
    if model is None or processor is None:
        return None

    try:
        import librosa
        import torch

        # MERT expects 24kHz audio
        y, sr = librosa.load(audio_path, sr=24000, duration=30.0)

        inputs = processor(
            y,
            sampling_rate=sr,
            return_tensors="pt",
            padding=True,
        )

        with torch.no_grad():
            outputs = model(**inputs, output_hidden_states=True)

        # Stack all hidden states: shape (num_layers, time, hidden_size)
        all_hidden_states = torch.stack(outputs.hidden_states, dim=1)
        # Mean-pool over time dimension for a compact representation per layer
        pooled = all_hidden_states.mean(dim=2)  # (batch, layers, hidden_size)

        return pooled.squeeze(0).cpu().numpy()  # (layers, hidden_size)

    except Exception as e:
        logger.warning(f"MERT feature extraction failed: {e}")
        return None


def get_mert_summary(audio_path: str) -> Optional[dict]:
    """
    Get a summary-level feature vector from MERT (mean of all layers).

    Useful for downstream similarity matching and classification.

    Args:
        audio_path: Path to a local audio file.

    Returns:
        Dict with 'embedding' (list of floats, length=hidden_size) and
        'num_layers' used, or None if unavailable.
    """
    features = extract_mert_features(audio_path)
    if features is None:
        return None

    # Average across all layers to get a single embedding vector
    mean_embedding = features.mean(axis=0)
    return {
        "embedding": mean_embedding.tolist(),
        "num_layers": features.shape[0],
        "embedding_size": features.shape[1],
    }
