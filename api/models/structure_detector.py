"""
structure_detector.py — Thin wrapper around section_analysis.py.

Provides a callable interface consistent with the other model wrappers,
so the main.py pipeline can call all models the same way.
"""

from api.analysis.section_analysis import detect_sections


def detect_structure(audio_path: str, bpm: float = None, num_segments: int = 6) -> list:
    """
    Detect structural sections in an audio file.

    Args:
        audio_path: Local path to the audio file.
        bpm: Optional BPM for bar-accurate segmentation.
        num_segments: Target number of sections.

    Returns:
        List of section dicts.
    """
    return detect_sections(audio_path, bpm=bpm, num_segments=num_segments)
