"""
scoring.py — Completion score calculation for Leetrack coaching sessions.

Computes a 0–100 integer score indicating how "complete" a music track is,
based on four weighted criteria:

  1. Arrangement fullness (40 pts): Are the essential structural sections
     present? (Intro, Build, Drop/Chorus, Breakdown, Outro)
  2. Section variety (20 pts): Does the track have enough distinct section
     types — not just a single looping idea?
  3. Energy flow (25 pts): Does the energy curve have peaks and valleys?
     A flat energy curve means no tension/release, which equals unfinished.
  4. Duration completeness (15 pts): Is the track in the typical length
     range for its genre?

The score is coaching-oriented: it measures structural completeness, not
technical mix quality. It answers "does this track have the bones of a
finished piece?" — not "does it sound polished?"

Public API
----------
calculate_completion_score(sections, basic_features, genre) -> int
    Pure calculation from pre-computed data. Fast — no audio I/O.

compute_completion_score(audio_path, genre) -> int
    Wrapper that runs the full feature + section pipeline first.
    Used by POST /score when only an audio_url is provided.
"""

import logging
from typing import Optional

import numpy as np

logger = logging.getLogger(__name__)


# ─── Genre duration ranges (seconds) ─────────────────────────────────────────
# Tracks inside (min, max) score full duration marks.
# Tracks below min score partial credit; tracks above max get a small penalty.

_GENRE_DURATION_RANGES: dict[str, tuple[float, float]] = {
    "edm": (180, 300),
    "house": (180, 360),
    "deep house": (240, 420),
    "techno": (360, 480),
    "trance": (360, 480),
    "drum and bass": (180, 300),
    "dnb": (180, 300),
    "dubstep": (150, 270),
    "future bass": (150, 240),
    "trap": (150, 240),
    "lo-fi": (120, 240),
    "lo fi": (120, 240),
    "lofi": (120, 240),
    "hip hop": (150, 270),
    "hip-hop": (150, 270),
    "rap": (150, 270),
    "pop": (180, 240),
    "indie": (180, 270),
    "rock": (180, 300),
    "jazz": (180, 420),
    "classical": (120, 600),
    "ambient": (180, 600),
    "r&b": (180, 270),
    "rnb": (180, 270),
    "soul": (180, 270),
    "reggae": (180, 300),
    "afrobeats": (180, 270),
    "funk": (180, 300),
    "metal": (180, 360),
    "punk": (90, 180),
    "country": (150, 240),
    # Fallback for unknown genres
    "_default": (150, 300),
}

# ─── Section label buckets ────────────────────────────────────────────────────
# Used by arrangement fullness scoring. Labels are matched case-insensitively.

_INTRO_LABELS = {"intro"}
_PEAK_LABELS = {"drop", "drop 2", "chorus", "hook", "climax"}
_BUILD_LABELS = {"build", "buildup", "pre-chorus", "pre-drop", "riser"}
_REST_LABELS = {"breakdown", "bridge", "break", "verse"}
_OUTRO_LABELS = {"outro"}


# ─── Public API ───────────────────────────────────────────────────────────────


def calculate_completion_score(
    sections: list[dict],
    basic_features: dict,
    genre: Optional[str] = None,
) -> int:
    """
    Calculate a completion score (0–100) from pre-computed analysis data.

    This is the pure calculation path — no audio I/O, no model calls.
    Use this when sections and basic_features are already available
    (e.g. fetched from a cached coaching session in Supabase).

    Args:
        sections: List of section dicts from detect_sections(). Each dict
                  must have: name (str), start (float), end (float),
                  energy_level (float).
        basic_features: Dict from extract_basic_features(). Must include
                        duration_seconds (float) and energy_curve (list[float]).
                        Optional keys: bpm, key, lufs, brightness_centroid.
        genre: Optional genre string (case-insensitive). Affects duration
               scoring and the target range for energy arc expectations.

    Returns:
        Integer score from 0 to 100 (inclusive).
    """
    detailed = _calculate_detailed(sections, basic_features, genre)
    return detailed["total"]


def calculate_completion_score_detailed(
    sections: list[dict],
    basic_features: dict,
    genre: Optional[str] = None,
) -> dict:
    """
    Like calculate_completion_score() but returns the full breakdown.

    Returns:
        Dict with keys:
          total (int): 0–100 overall score
          arrangement_fullness (float): 0–40
          section_variety (float): 0–20
          energy_flow (float): 0–25
          duration_completeness (float): 0–15
          details (dict): human-readable notes per dimension
    """
    return _calculate_detailed(sections, basic_features, genre)


def compute_completion_score(
    audio_path: str,
    genre: Optional[str] = None,
) -> int:
    """
    Compute the completion score for an audio file.

    Runs the full extract_basic_features + detect_sections pipeline before
    scoring. Use this when only an audio_url is available and cached data
    is not. If you already have sections + basic_features, call
    calculate_completion_score() directly — it's much faster.

    Args:
        audio_path: Path to a local audio file (WAV, MP3, FLAC).
        genre: Optional genre name string.

    Returns:
        Integer completion score (0–100).
    """
    # Imported inside the function to keep module import lightweight and to
    # mirror the lazy-load pattern used elsewhere in the API.
    from api.analysis.audio_features import extract_basic_features
    from api.analysis.section_analysis import detect_sections

    logger.info(f"Computing completion score for: {audio_path} | genre={genre}")
    basic = extract_basic_features(audio_path)
    sections = detect_sections(audio_path, bpm=basic["bpm"])
    return calculate_completion_score(sections, basic, genre)


# ─── Internal calculation ─────────────────────────────────────────────────────


def _calculate_detailed(
    sections: list[dict],
    basic_features: dict,
    genre: Optional[str],
) -> dict:
    """Run all four sub-scores and assemble the full result dict."""
    energy_curve = basic_features.get("energy_curve", [])
    duration = basic_features.get("duration_seconds", 0.0)

    arrangement_pts, arrangement_notes = _score_arrangement_fullness(sections)
    variety_pts, variety_notes = _score_section_variety(sections)
    energy_pts, energy_notes = _score_energy_flow(energy_curve)
    duration_pts, duration_notes = _score_duration(duration, genre)

    raw = arrangement_pts + variety_pts + energy_pts + duration_pts
    total = int(round(min(100, max(0, raw))))

    logger.info(
        f"Score breakdown — total={total} | "
        f"arrangement={arrangement_pts:.1f}/40 | "
        f"variety={variety_pts:.1f}/20 | "
        f"energy={energy_pts:.1f}/25 | "
        f"duration={duration_pts:.1f}/15 | "
        f"genre={genre} | sections={len(sections)} | "
        f"duration_s={duration:.1f}"
    )

    return {
        "total": total,
        "arrangement_fullness": round(arrangement_pts, 2),
        "section_variety": round(variety_pts, 2),
        "energy_flow": round(energy_pts, 2),
        "duration_completeness": round(duration_pts, 2),
        "details": {
            "arrangement": arrangement_notes,
            "variety": variety_notes,
            "energy": energy_notes,
            "duration": duration_notes,
        },
    }


# ─── Sub-score functions ──────────────────────────────────────────────────────


def _score_arrangement_fullness(
    sections: list[dict],
) -> tuple[float, dict]:
    """
    Score 0–40: reward presence of key structural section types.

    Points:
      - Has an Intro:                     8 pts
      - Has a peak section (Drop/Chorus): 14 pts  (highest weight — it's the payoff)
      - Has a Build/Pre-chorus:           8 pts
      - Has a rest section (Verse/Break): 4 pts
      - Has an Outro:                     6 pts

    Why these weights: a track without a peak section is fundamentally
    unfinished no matter what else it has. Intros and builds matter more
    than outros because they're harder to add retroactively.
    """
    if not sections:
        return 0.0, {"missing": "all sections", "has": []}

    labels = {s["name"].lower() for s in sections if s.get("name")}

    has_intro = bool(labels & _INTRO_LABELS)
    has_peak = bool(labels & _PEAK_LABELS)
    has_build = bool(labels & _BUILD_LABELS)
    has_rest = bool(labels & _REST_LABELS)
    has_outro = bool(labels & _OUTRO_LABELS)

    pts = 0.0
    present = []
    missing = []

    if has_intro:
        pts += 8
        present.append("intro")
    else:
        missing.append("intro")

    if has_peak:
        pts += 14
        present.append("drop/chorus")
    else:
        missing.append("drop/chorus — this is the most important missing element")

    if has_build:
        pts += 8
        present.append("build/pre-chorus")
    else:
        missing.append("build/pre-drop")

    if has_rest:
        pts += 4
        present.append("breakdown/verse")
    else:
        missing.append("breakdown or verse")

    if has_outro:
        pts += 6
        present.append("outro")
    else:
        missing.append("outro")

    notes = {"has": present, "missing": missing}
    return pts, notes


def _score_section_variety(
    sections: list[dict],
) -> tuple[float, dict]:
    """
    Score 0–20: reward a track with enough distinct, varied sections.

    A track that loops a single 8-bar pattern endlessly scores near 0.
    A fully developed track with 6+ meaningfully different sections scores
    close to full marks.

    Points:
      - Section count score: up to 12 pts (diminishing returns above 8 sections)
      - Distinct type score: up to 8 pts (based on unique section label count)
    """
    if not sections:
        return 0.0, {"section_count": 0, "distinct_types": 0}

    n_sections = len(sections)
    distinct_types = len({s["name"].lower() for s in sections if s.get("name")})

    # Linear ramp: 8+ sections = full 12 pts
    count_pts = min(12.0, (n_sections / 8.0) * 12.0)
    # Linear ramp: 5+ distinct types = full 8 pts
    type_pts = min(8.0, (distinct_types / 5.0) * 8.0)

    notes = {
        "section_count": n_sections,
        "distinct_types": distinct_types,
        "target_sections": 8,
        "target_types": 5,
    }
    return count_pts + type_pts, notes


def _score_energy_flow(energy_curve: list[float]) -> tuple[float, dict]:
    """
    Score 0–25: reward dynamic energy movement — peaks and valleys.

    A flat energy curve (constant RMS throughout) scores 0.
    A well-shaped arc with a clear climax and release scores full marks.

    Components:
      1. Dynamic range (std deviation of normalized curve): 0–10 pts
         Higher std = more movement = better.
      2. Peak-to-trough contrast (inner 80% of track): 0–8 pts
         Avoids penalizing intentional fade-in/out edges.
      3. Arc position (where does the energy peak?): 0–7 pts
         Peak at 25–80% into the track = full score (that's where drops live).
         Peak at the very start or very end suggests structural issues.
    """
    if not energy_curve or len(energy_curve) < 3:
        return 0.0, {"reason": "not enough data points"}

    arr = np.array(energy_curve, dtype=float)
    arr_range = float(arr.max() - arr.min())

    if arr_range == 0:
        return 0.0, {"reason": "perfectly flat energy — no dynamic movement"}

    arr_norm = (arr - arr.min()) / arr_range  # Scale to 0..1

    # 1. Dynamic range via standard deviation (0–10 pts)
    std = float(np.std(arr_norm))
    # std ~0.30 is a well-shaped curve; values above that are great
    dynamic_pts = min(10.0, (std / 0.30) * 10.0)

    # 2. Peak-to-trough contrast in the inner 80% of the track (0–8 pts)
    n = len(arr_norm)
    inner_start = max(0, n // 10)
    inner_end = max(inner_start + 1, n - n // 10)
    inner = arr_norm[inner_start:inner_end]

    if len(inner) > 1:
        contrast = float(inner.max() - inner.min())
        contrast_pts = min(8.0, contrast * 8.0)
    else:
        contrast_pts = 0.0
        contrast = 0.0

    # 3. Arc position — where is the energy peak? (0–7 pts)
    peak_idx = int(np.argmax(arr_norm))
    peak_position = peak_idx / max(len(arr_norm) - 1, 1)  # 0.0 .. 1.0

    if 0.25 <= peak_position <= 0.80:
        # Ideal: peak in the productive middle-to-late zone (typical drop/chorus placement)
        arc_pts = 7.0
    elif 0.10 <= peak_position < 0.25 or 0.80 < peak_position <= 0.95:
        # Acceptable but not ideal
        arc_pts = 4.0
    else:
        # Peak at the very first or last 10% — unusual, likely a structural issue
        arc_pts = 1.0

    notes = {
        "std_deviation": round(std, 4),
        "inner_contrast": round(contrast, 4),
        "peak_position_pct": round(peak_position * 100, 1),
        "dynamic_pts": round(dynamic_pts, 2),
        "contrast_pts": round(contrast_pts, 2),
        "arc_pts": round(arc_pts, 2),
    }
    return dynamic_pts + contrast_pts + arc_pts, notes


def _score_duration(
    duration_seconds: float,
    genre: Optional[str],
) -> tuple[float, dict]:
    """
    Score 0–15: reward a track in the appropriate length range for its genre.

    Very short tracks (under 60s) score near 0 — they're clearly unfinished loops.
    Tracks in the genre's target window score full 15 pts.
    Tracks well over the target max lose up to 10 pts — they may be overlong jams.

    The genre target window is defined in _GENRE_DURATION_RANGES.
    """
    if duration_seconds <= 0:
        return 0.0, {"reason": "no duration data"}

    genre_key = (genre or "").lower().strip()
    min_dur, max_dur = _GENRE_DURATION_RANGES.get(
        genre_key, _GENRE_DURATION_RANGES["_default"]
    )

    if duration_seconds < 30:
        pts = 0.0
        note = "under 30s — not a complete track"
    elif duration_seconds < 60:
        pts = 2.0
        note = "30–60s — very early sketch"
    elif duration_seconds < min_dur:
        # Linear ramp from 60s up to the genre minimum
        ratio = (duration_seconds - 60.0) / max(min_dur - 60.0, 1.0)
        pts = round(ratio * 10.0, 2)
        note = f"below target range ({min_dur}s–{max_dur}s for {genre_key or 'unknown genre'})"
    elif duration_seconds <= max_dur:
        pts = 15.0
        note = f"in target range ({min_dur}s–{max_dur}s)"
    else:
        # Over target: lose up to 10 pts spread over 2 extra minutes
        overshoot = duration_seconds - max_dur
        penalty = min(10.0, (overshoot / 120.0) * 10.0)
        pts = max(5.0, 15.0 - penalty)
        note = f"over target range ({max_dur}s) — may be an overlong arrangement"

    notes = {
        "duration_seconds": round(duration_seconds, 1),
        "genre_target_min": min_dur,
        "genre_target_max": max_dur,
        "note": note,
    }
    return pts, notes
