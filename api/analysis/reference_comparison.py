"""
reference_comparison.py — Compare a producer's track against a reference track.

Runs extract_basic_features on both audio files, then computes a structured gap
report covering energy curve correlation, BPM delta, key compatibility, and
brightness delta.

Used by POST /compare in main.py.
"""

import numpy as np
import logging

from api.analysis.audio_features import extract_basic_features

logger = logging.getLogger(__name__)

_NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]


def _parse_key(key_str: str) -> tuple[int, str]:
    """
    Parse a key string like 'C# Minor' or 'G Major' into (semitone_index, mode).

    Returns:
        (note_index, mode) where note_index is 0–11 and mode is 'Major' or 'Minor'.

    Raises:
        ValueError if the string cannot be parsed.
    """
    parts = key_str.strip().rsplit(" ", 1)
    if len(parts) != 2:
        raise ValueError(f"Cannot parse key: {key_str!r}")
    note, mode = parts[0].strip(), parts[1].strip().capitalize()
    if note not in _NOTE_NAMES:
        raise ValueError(f"Unknown note name: {note!r}")
    return _NOTE_NAMES.index(note), mode


def _key_compatibility(key1: str, key2: str) -> dict:
    """
    Compute the harmonic relationship between two key strings.

    Relationship tiers:
      - "same"     → identical root and mode              → score 0.0
      - "relative" → relative major/minor (same key sig)  → score 0.3
      - "unrelated"→ all other combinations               → score 1.0
      - "unknown"  → parse failure                        → score 0.5

    The relative minor of a Major key is 9 semitones above its root (e.g. C Major → A Minor).
    The relative major of a Minor key is 3 semitones above its root (e.g. A Minor → C Major).
    """
    try:
        root1, mode1 = _parse_key(key1)
        root2, mode2 = _parse_key(key2)
    except ValueError:
        return {
            "track_key": key1,
            "reference_key": key2,
            "relationship": "unknown",
            "score": 0.5,
        }

    if root1 == root2 and mode1 == mode2:
        return {
            "track_key": key1,
            "reference_key": key2,
            "relationship": "same",
            "score": 0.0,
        }

    is_relative = False
    if mode1 == "Major" and mode2 == "Minor":
        # Relative minor sits 9 semitones above the major root
        is_relative = (root1 + 9) % 12 == root2
    elif mode1 == "Minor" and mode2 == "Major":
        # Relative major sits 3 semitones above the minor root
        is_relative = (root1 + 3) % 12 == root2

    if is_relative:
        return {
            "track_key": key1,
            "reference_key": key2,
            "relationship": "relative",
            "score": 0.3,
        }

    return {
        "track_key": key1,
        "reference_key": key2,
        "relationship": "unrelated",
        "score": 1.0,
    }


def _resample_curve(curve: list, target_length: int) -> np.ndarray:
    """Linearly resample a 1-D curve to exactly target_length points."""
    arr = np.array(curve, dtype=float)
    if len(arr) == target_length:
        return arr
    x_orig = np.linspace(0.0, 1.0, len(arr))
    x_new = np.linspace(0.0, 1.0, target_length)
    return np.interp(x_new, x_orig, arr)


def _energy_curve_stats(curve1: list, curve2: list) -> dict:
    """
    Compute Pearson correlation and mean absolute difference between two energy curves.

    Both curves are resampled to the length of the longer one before comparison
    so that tracks of different durations can be compared fairly.

    Returns:
        dict with 'correlation' (−1 to 1) and 'mean_diff' (≥ 0).
    """
    if not curve1 or not curve2:
        return {"correlation": None, "mean_diff": None}

    target_len = max(len(curve1), len(curve2))
    arr1 = _resample_curve(curve1, target_len)
    arr2 = _resample_curve(curve2, target_len)

    # Pearson correlation — returns 0.0 if either signal is flat (std == 0)
    if np.std(arr1) == 0.0 or np.std(arr2) == 0.0:
        correlation = 0.0
    else:
        correlation = float(np.corrcoef(arr1, arr2)[0, 1])

    mean_diff = float(np.mean(np.abs(arr1 - arr2)))

    return {
        "correlation": round(correlation, 4),
        "mean_diff": round(mean_diff, 4),
    }


def compare_tracks(track_path: str, reference_path: str) -> dict:
    """
    Run feature extraction on both audio files and return a structured gap report.

    Args:
        track_path:     Local filesystem path to the producer's track.
        reference_path: Local filesystem path to the reference track.

    Returns:
        dict with three top-level keys:
          - "track"      — basic features for the producer's track
          - "reference"  — basic features for the reference track
          - "gap_report" — computed deltas and compatibility scores
    """
    logger.info(f"Comparing tracks: {track_path!r} vs {reference_path!r}")

    track_features = extract_basic_features(track_path)
    reference_features = extract_basic_features(reference_path)

    energy_stats = _energy_curve_stats(
        track_features["energy_curve"],
        reference_features["energy_curve"],
    )

    key_compat = _key_compatibility(
        track_features["key"],
        reference_features["key"],
    )

    bpm_delta = round(abs(track_features["bpm"] - reference_features["bpm"]), 1)

    # Positive = track is brighter than reference; negative = reference is brighter
    brightness_delta = round(
        track_features["brightness_centroid"] - reference_features["brightness_centroid"],
        2,
    )

    return {
        "track": {
            "bpm": track_features["bpm"],
            "key": track_features["key"],
            "brightness_centroid": track_features["brightness_centroid"],
            "duration_seconds": track_features["duration_seconds"],
        },
        "reference": {
            "bpm": reference_features["bpm"],
            "key": reference_features["key"],
            "brightness_centroid": reference_features["brightness_centroid"],
            "duration_seconds": reference_features["duration_seconds"],
        },
        "gap_report": {
            "bpm_delta": bpm_delta,
            "key_compatibility": key_compat,
            "energy_curve": energy_stats,
            # Positive = track is brighter; negative = reference is brighter
            "brightness_delta": brightness_delta,
        },
    }
