"""
section_analysis.py — Detect section boundaries in audio using librosa.

Uses self-similarity matrix analysis and novelty peaks to identify where
sections (intro, verse, drop, etc.) begin and end. This is a signal-processing
approach — for higher accuracy, use the MERT model embeddings via mert_extractor.py.
"""

import numpy as np
import librosa
import logging
from typing import Optional

logger = logging.getLogger(__name__)

# Map energy/spectral characteristics to generic section names
# Sections are labeled heuristically based on their position and energy level
_SECTION_LABELS = [
    "Intro",
    "Verse",
    "Build",
    "Drop",
    "Breakdown",
    "Drop 2",
    "Outro",
]


def detect_sections(
    audio_path: str,
    bpm: Optional[float] = None,
    num_segments: int = 6,
    max_duration_seconds: Optional[float] = None,
) -> list[dict]:
    """
    Detect structural sections in an audio file.

    Uses librosa's spectral self-similarity and checkerboard novelty kernel
    to find likely section boundary points, then labels them heuristically
    based on RMS energy levels.

    Args:
        audio_path: Path to the local audio file.
        bpm: Optional BPM value for bar-accurate segment sizing.
        num_segments: Target number of sections to detect (result may vary).

    Returns:
        List of dicts with keys: name, start (seconds), end (seconds),
        start_bar, bars, energy_level (0-1).
    """
    logger.info(f"Detecting sections for: {audio_path}")

    load_kwargs: dict = {"sr": 22050}
    if max_duration_seconds:
        load_kwargs["duration"] = float(max_duration_seconds)
    y, sr = librosa.load(audio_path, **load_kwargs)
    duration = librosa.get_duration(y=y, sr=sr)
    if max_duration_seconds:
        try:
            duration = float(librosa.get_duration(path=audio_path))
        except Exception:
            pass

    # Compute MFCC-based self-similarity matrix for structure detection
    mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=20)
    recurrence = librosa.segment.recurrence_matrix(
        mfcc,
        width=max(2, int(sr * 2 / 512)),  # ~2-second minimum section length
        mode="affinity",
        sym=True,
    )

    # Laplacian segmentation
    bounds_frames = librosa.segment.agglomerative(recurrence, num_segments)
    bounds_times = librosa.frames_to_time(bounds_frames, sr=sr)

    # Add start and end bounds
    bounds = np.concatenate([[0.0], bounds_times, [duration]])
    bounds = np.unique(bounds)  # Remove duplicates

    # Compute RMS energy for each segment
    sections = []
    for i in range(len(bounds) - 1):
        start_time = float(bounds[i])
        end_time = float(bounds[i + 1])
        segment_duration = end_time - start_time

        if segment_duration < 0.5:
            continue  # Skip very short segments

        # Extract audio chunk for this segment
        start_sample = int(start_time * sr)
        end_sample = int(end_time * sr)
        chunk = y[start_sample:end_sample]

        rms = float(np.mean(librosa.feature.rms(y=chunk))) if len(chunk) > 0 else 0.0

        # Convert times to bar numbers if BPM is known
        if bpm and bpm > 0:
            seconds_per_bar = (60.0 / bpm) * 4
            start_bar = int(start_time / seconds_per_bar)
            bar_count = max(1, round(segment_duration / seconds_per_bar))
        else:
            start_bar = i
            bar_count = max(1, round(segment_duration / 8))  # Rough 8-second per bar estimate

        # Format timestamps as M:SS
        def fmt_time(t: float) -> str:
            mins = int(t // 60)
            secs = int(t % 60)
            return f"{mins}:{secs:02d}"

        sections.append({
            "name": "",  # Will be labeled below
            "start": start_time,
            "end": end_time,
            "timestamp_start": fmt_time(start_time),
            "timestamp_end": fmt_time(end_time),
            "start_bar": start_bar,
            "bars": bar_count,
            "energy_level": round(rms, 4),
        })

    # Label sections heuristically based on position and energy
    if sections:
        _label_sections(sections)

    logger.info(f"Detected {len(sections)} sections")
    return sections


def _label_sections(sections: list[dict]) -> None:
    """
    Apply heuristic labels to detected sections based on position and energy.
    Modifies sections in-place.
    """
    n = len(sections)
    if n == 0:
        return

    energies = [s["energy_level"] for s in sections]
    max_energy = max(energies) if max(energies) > 0 else 1.0
    normalized = [e / max_energy for e in energies]

    for i, section in enumerate(sections):
        rel_pos = i / max(n - 1, 1)  # 0.0 = first, 1.0 = last
        energy = normalized[i]

        if i == 0:
            section["name"] = "Intro"
        elif i == n - 1:
            section["name"] = "Outro"
        elif rel_pos < 0.2:
            section["name"] = "Verse"
        elif energy > 0.75 and rel_pos < 0.6:
            section["name"] = "Drop" if i < n // 2 else "Drop 2"
        elif energy < 0.4 and 0 < i < n - 1:
            section["name"] = "Breakdown"
        elif energy > 0.5 and rel_pos < 0.45:
            section["name"] = "Build"
        elif 0.3 < rel_pos < 0.6:
            section["name"] = "Chorus" if i % 2 == 0 else "Verse"
        elif rel_pos > 0.6 and energy > 0.5:
            section["name"] = "Drop 2"
        else:
            section["name"] = "Bridge"
