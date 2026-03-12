"""
audio_features.py — Core audio feature extraction using librosa and pyloudnorm.

Extracted from the original main.py and modularized. Provides BPM, musical key,
LUFS loudness, spectral brightness, duration, and RMS energy curve.
"""

import numpy as np
import librosa
import pyloudnorm as pyln
import logging

logger = logging.getLogger(__name__)

# Krumhansl-Schmuckler key profiles (Pearson correlation against 12 pitch classes)
_MAJ_PROFILE = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]
_MIN_PROFILE = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]
_NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]


def detect_key(y: np.ndarray, sr: int) -> str:
    """
    Detect the musical key using Krumhansl-Schmuckler correlation.

    Args:
        y: Audio time series (mono, float32).
        sr: Sample rate.

    Returns:
        String in the format "C# Minor" or "G Major".
    """
    chroma = librosa.feature.chroma_stft(y=y, sr=sr)
    chroma_sum = np.sum(chroma, axis=1)

    maj_corrs = [
        np.corrcoef(chroma_sum, np.roll(_MAJ_PROFILE, i))[0, 1]
        for i in range(12)
    ]
    min_corrs = [
        np.corrcoef(chroma_sum, np.roll(_MIN_PROFILE, i))[0, 1]
        for i in range(12)
    ]

    if max(maj_corrs) > max(min_corrs):
        return f"{_NOTE_NAMES[maj_corrs.index(max(maj_corrs))]} Major"
    else:
        return f"{_NOTE_NAMES[min_corrs.index(max(min_corrs))]} Minor"


def detect_bpm(y: np.ndarray, sr: int) -> float:
    """
    Detect BPM using onset strength envelope and beat tracking.

    Args:
        y: Audio time series.
        sr: Sample rate.

    Returns:
        BPM as a float, rounded to 1 decimal place.
    """
    onset_env = librosa.onset.onset_strength(y=y, sr=sr)
    tempo_array, _ = librosa.beat.beat_track(onset_envelope=onset_env, sr=sr)

    if isinstance(tempo_array, np.ndarray) and tempo_array.size > 0:
        bpm = float(tempo_array[0])
    else:
        bpm = float(tempo_array)

    return round(bpm, 1)


def detect_lufs(y: np.ndarray, sr: int) -> float:
    """
    Detect integrated loudness in LUFS using pyloudnorm.

    Args:
        y: Audio time series.
        sr: Sample rate.

    Returns:
        LUFS value as float. Returns -70.0 for silent/near-silent audio.
    """
    meter = pyln.Meter(sr)
    try:
        lufs = float(meter.integrated_loudness(y))
    except ValueError:
        lufs = -70.0
    return round(lufs, 2)


def detect_brightness(y: np.ndarray, sr: int) -> float:
    """
    Calculate spectral centroid (brightness).

    Args:
        y: Audio time series.
        sr: Sample rate.

    Returns:
        Mean spectral centroid in Hz.
    """
    cent = librosa.feature.spectral_centroid(y=y, sr=sr)
    return round(float(np.mean(cent)), 2)


def compute_energy_curve(y: np.ndarray, sr: int, chunk_duration: float = 5.0) -> list:
    """
    Compute RMS energy over time-chunks for the energy curve visualization.

    Args:
        y: Audio time series.
        sr: Sample rate.
        chunk_duration: Duration of each analysis window in seconds.

    Returns:
        List of RMS values (floats) normalized to 4 decimal places.
    """
    samples_per_chunk = int(sr * chunk_duration)
    energy_curve = []

    for i in range(0, len(y), samples_per_chunk):
        chunk = y[i: i + samples_per_chunk]
        if len(chunk) > 0:
            rms = float(np.mean(librosa.feature.rms(y=chunk)))
            energy_curve.append(round(rms, 4))

    return energy_curve


def extract_basic_features(
    audio_path: str,
    max_duration_seconds: float | None = None,
    fast: bool = False,
) -> dict:
    """
    Extract all basic audio features from a file path.

    This is the main entry point used by the /detect and /analyze/full endpoints.

    Args:
        audio_path: Path to a local audio file.
        max_duration_seconds: Optional cap — analyzes only the first N seconds (faster on CPU).

    Returns:
        Dict with keys: bpm, key, lufs, brightness_centroid, duration_seconds,
        energy_curve.
    """
    logger.info(f"Extracting features from: {audio_path}")

    # Load audio natively to preserve original amplitude for accurate LUFS
    load_kwargs: dict = {"sr": 22050 if fast else None, "mono": True if fast else False}
    if max_duration_seconds:
        load_kwargs["duration"] = float(max_duration_seconds)
    y, sr = librosa.load(audio_path, **{k: v for k, v in load_kwargs.items() if v is not None})
    duration = round(librosa.get_duration(y=y, sr=sr), 2)
    if max_duration_seconds:
        try:
            full_duration = round(float(librosa.get_duration(path=audio_path)), 2)
            duration = full_duration
        except Exception:
            pass

    return {
        "bpm": detect_bpm(y, sr),
        "key": detect_key(y, sr),
        "lufs": detect_lufs(y, sr),
        "brightness_centroid": detect_brightness(y, sr),
        "duration_seconds": duration,
        "energy_curve": compute_energy_curve(y, sr),
    }
