"""
warmup.py — Pre-compile librosa/numba on startup so first user request is fast.
"""

import logging
import os
import tempfile
import wave

logger = logging.getLogger(__name__)


def warmup_librosa() -> None:
    """Generate a short silent clip and run the fast analysis path (JIT compile)."""
    if os.getenv("SKIP_LIBROSA_WARMUP", "").lower() in ("1", "true", "yes"):
        logger.info("Librosa warmup skipped (SKIP_LIBROSA_WARMUP)")
        return

    try:
        import numpy as np
        import librosa

        fd, path = tempfile.mkstemp(suffix=".wav")
        os.close(fd)
        sr = 22050
        samples = np.zeros(sr * 4, dtype=np.float32)
        with wave.open(path, "w") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sr)
            wf.writeframes((samples * 32767).astype(np.int16).tobytes())

        from api.analysis.pipeline_fast import analyze_audio_fast

        analyze_audio_fast(path, max_duration_seconds=4.0, num_sections=2)
        os.remove(path)
        logger.info("Librosa fast-pipeline warmup complete")
    except Exception as exc:
        logger.warning("Librosa warmup failed (non-fatal): %s", exc)
