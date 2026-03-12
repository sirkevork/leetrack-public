"""
pipeline_fast.py — Single-pass librosa analysis tuned for Render free tier.

Loads audio once at 22.05 kHz mono, capped to max_duration_seconds, then
extracts BPM/key/energy and lightweight section boundaries without a second decode pass.
"""

from __future__ import annotations

import logging
from typing import Any

import librosa
import numpy as np

from api.analysis.audio_features import (
    compute_energy_curve,
    detect_bpm,
    detect_brightness,
    detect_key,
    detect_lufs,
)

logger = logging.getLogger(__name__)

_SECTION_NAMES = ["Intro", "Verse", "Build", "Drop", "Breakdown", "Drop 2", "Outro"]


def _fmt_time(seconds: float) -> str:
    mins = int(seconds // 60)
    secs = int(seconds % 60)
    return f"{mins}:{secs:02d}"


def _label_sections(sections: list[dict[str, Any]]) -> None:
    n = len(sections)
    if n == 0:
        return

    energies = [s["energy_level"] for s in sections]
    max_energy = max(energies) if max(energies) > 0 else 1.0
    normalized = [e / max_energy for e in energies]

    for i, section in enumerate(sections):
        rel_pos = i / max(n - 1, 1)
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


def _detect_sections_fast(
    y: np.ndarray,
    sr: int,
    analyzed_duration: float,
    full_duration: float,
    bpm: float,
    num_segments: int = 4,
) -> list[dict[str, Any]]:
    """Equal-duration segments with RMS energy — avoids heavy MFCC segmentation."""
    num_segments = max(2, min(num_segments, 6))
    segment_len = analyzed_duration / num_segments
    sections: list[dict[str, Any]] = []

    seconds_per_bar = (60.0 / bpm) * 4 if bpm and bpm > 0 else 8.0

    for i in range(num_segments):
        start = i * segment_len
        end = min(analyzed_duration, (i + 1) * segment_len)
        if end - start < 0.5:
            continue

        start_sample = int(start * sr)
        end_sample = int(end * sr)
        chunk = y[start_sample:end_sample]
        rms = float(np.mean(librosa.feature.rms(y=chunk))) if len(chunk) > 0 else 0.0

        sections.append(
            {
                "name": "",
                "start": round(start, 2),
                "end": round(end, 2),
                "timestamp_start": _fmt_time(start),
                "timestamp_end": _fmt_time(end),
                "start_bar": int(start / seconds_per_bar),
                "bars": max(1, round((end - start) / seconds_per_bar)),
                "energy_level": round(rms, 4),
            }
        )

    if sections and full_duration > analyzed_duration:
        sections[-1]["timestamp_end"] = _fmt_time(full_duration)
        sections[-1]["end"] = round(full_duration, 2)

    _label_sections(sections)
    return sections


def analyze_audio_fast(
    audio_path: str,
    max_duration_seconds: float = 60.0,
    num_sections: int = 4,
) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    """
    Single librosa.load pass → telemetry dict + section list.
    """
    max_duration_seconds = max(30.0, float(max_duration_seconds))
    logger.info(
        "Fast pipeline: path=%s max_duration=%ss sections=%s",
        audio_path,
        max_duration_seconds,
        num_sections,
    )

    y, sr = librosa.load(
        audio_path,
        sr=22050,
        mono=True,
        duration=max_duration_seconds,
    )
    analyzed_duration = round(float(librosa.get_duration(y=y, sr=sr)), 2)
    try:
        full_duration = round(float(librosa.get_duration(path=audio_path)), 2)
    except Exception:
        full_duration = analyzed_duration

    bpm = detect_bpm(y, sr)
    telemetry = {
        "bpm": bpm,
        "key": detect_key(y, sr),
        "lufs": detect_lufs(y, sr),
        "brightness_centroid": detect_brightness(y, sr),
        "duration_seconds": full_duration,
        "energy_curve": compute_energy_curve(y, sr),
    }
    sections = _detect_sections_fast(
        y, sr, analyzed_duration, full_duration, bpm, num_sections
    )
    logger.info(
        "Fast pipeline done: bpm=%s sections=%s analyzed=%ss full=%ss",
        bpm,
        len(sections),
        analyzed_duration,
        full_duration,
    )
    return telemetry, sections
