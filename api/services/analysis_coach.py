"""
analysis_coach.py — Rule-based coaching generator (no LLM required)

Turns real audio analysis telemetry + genre conventions + producer context into
structured, DAW-specific coaching feedback. Used when RunPod/Qwen is unavailable or
when LLM_PROVIDER is not set to runpod.
"""

from __future__ import annotations

import logging
from typing import Any, Dict, List, Optional

from api.services.genre_loader import load_genre

logger = logging.getLogger(__name__)

_DAW_AUTOMATION = {
    "FL Studio": "Right-click the parameter → 'Create automation clip' → draw your curve in the Playlist.",
    "Ableton Live": "Press A to show automation lanes, select the device parameter, and draw breakpoints in the clip.",
    "Logic Pro": "Press A for Automation view, choose the channel strip parameter, and draw the curve in the track lane.",
    "Cubase": "Click 'W' (Write) on the channel, move the parameter during playback, or draw in the automation lane.",
    "Studio One": "Press A to open automation envelopes, add an envelope for the target parameter, and draw the curve.",
    "Reaper": "Press V on the track to show envelopes, add a parameter envelope, and draw points with the mouse.",
    "Bitwig": "Open the clip's automation panel, pick the device parameter, and draw the modulation curve.",
    "Pro Tools": "Enable automation on the track (Auto: Write), move the plug-in control, or draw breakpoints in the automation window.",
    "GarageBand": "Press A, select Smart Controls for the track, and automate the filter or volume knob.",
}

_SIDECHAIN = {
    "FL Studio": "Route the synth to a Mixer track, add Fruity Limiter on that track, set sidechain input to your kick channel.",
    "Ableton Live": "Add Compressor to the synth group, enable Sidechain, set Audio From to the kick track.",
    "Logic Pro": "Insert Compressor on the synth bus, sidechain from the kick track via the Side Chain dropdown.",
    "Cubase": "Insert Compressor on the synth channel, activate Side-chain, choose the kick as the sidechain source.",
    "Studio One": "Add Compressor to the synth bus, enable Sidechain, and select the kick channel as input.",
    "Reaper": "Add ReaComp to the synth track, enable sidechain input from the kick track.",
    "Bitwig": "Add Compressor+ on the synth chain, set sidechain routing from the kick track output.",
    "Pro Tools": "Insert Dyn3 Compressor/Limiter, key input from the kick aux, adjust threshold for pumping.",
    "GarageBand": "Use the built-in compressor on the synth track and automate volume ducking manually to the kick.",
}


def _fmt_time(seconds: float) -> str:
    mins = int(seconds // 60)
    secs = int(seconds % 60)
    return f"{mins}:{secs:02d}"


def _section_times(section: Dict[str, Any]) -> tuple[str, str]:
    start = section.get("timestamp_start") or section.get("start_time")
    end = section.get("timestamp_end") or section.get("end_time")
    if not start and section.get("start") is not None:
        start = _fmt_time(float(section["start"]))
    if not end and section.get("end") is not None:
        end = _fmt_time(float(section["end"]))
    return start or "0:00", end or "0:30"


def _normalize_section_names(sections: List[Dict[str, Any]]) -> set[str]:
    names: set[str] = set()
    for s in sections:
        if isinstance(s, dict) and s.get("name"):
            names.add(str(s["name"]).lower())
    return names


def _find_missing_template_sections(
    detected: List[Dict[str, Any]], genre_data: Dict[str, Any]
) -> List[Dict[str, Any]]:
    template = genre_data.get("arrangement_template", {}).get("sections", [])
    detected_names = _normalize_section_names(detected)
    missing: List[Dict[str, Any]] = []

    for tpl in template:
        tpl_name = str(tpl.get("name", "")).lower()
        if not tpl_name:
            continue
        # Fuzzy match: "drop 2" matches "drop", "build 2" matches "build"
        found = any(
            tpl_name in dn or dn in tpl_name
            for dn in detected_names
        )
        if not found:
            missing.append(
                {
                    "name": tpl.get("name", "Section"),
                    "suggested_position": f"After your current peak section (~{tpl.get('bars', 8)} bars)",
                    "description": tpl.get(
                        "description",
                        f"Add a {tpl.get('name', 'section')} to match {genre_data.get('genre', 'genre')} conventions.",
                    ),
                    "daw_instructions": _SIDECHAIN.get("FL Studio", "Duplicate an existing section and strip layers to build contrast."),
                }
            )
    return missing[:4]


def _energy_label(level: float, max_level: float) -> str:
    if max_level <= 0:
        return "medium"
    ratio = level / max_level
    if ratio >= 0.75:
        return "high"
    if ratio <= 0.35:
        return "low"
    return "medium"


def _feedback_for_section(
    section: Dict[str, Any],
    idx: int,
    total: int,
    energies: List[float],
    max_energy: float,
    daw: str,
    genre_data: Dict[str, Any],
    instruments: List[str],
    stuck: str,
) -> Dict[str, str]:
    name = section.get("name", "Section")
    energy = energies[idx] if idx < len(energies) else 0.5
    energy_tag = _energy_label(energy, max_energy)
    must_haves = [i.lower() for i in genre_data.get("must_have_instruments", [])]
    inst_str = ", ".join(instruments[:5]) if instruments else "core elements"

    arrangement = ""
    instrumentation = ""
    energy_fb = ""
    rhythm = ""
    melody = ""
    transitions = ""

    if name.lower().startswith("intro"):
        arrangement = (
            f"Your intro reads as {energy_tag} energy — good for setting mood, but make sure it earns its length. "
            "Bedroom producers often loop 4 bars forever; aim for 8 bars with one new element entering every 2 bars."
        )
        instrumentation = (
            f"Detected: {inst_str}. Tease your main motif here filtered or simplified — don't give away the full drop."
        )
        energy_fb = (
            "Keep intro energy below your chorus/drop. Automate a slow filter opening or volume swell into the next section."
        )
        rhythm = "Sparse drums or no drums is fine — add a subtle percussive tick or reversed texture for movement."
        melody = "Establish the key center clearly; avoid introducing chords that clash with your main drop progression."
        transitions = (
            f"End the intro with a 1–2 bar fill or riser. {_DAW_AUTOMATION.get(daw, _DAW_AUTOMATION['FL Studio'])}"
        )

    elif "drop" in name.lower():
        arrangement = (
            "This is your peak section — it should feel like the payoff. If the second half mirrors the first exactly, "
            "add a counter-melody, drum fill variation, or new layer in bars 9–16."
        )
        missing_inst = [m for m in must_haves if not any(m.split()[0] in i for i in instruments)]
        if missing_inst:
            instrumentation = (
                f"For {genre_data.get('genre', 'this genre')}, consider adding: {', '.join(missing_inst[:3])}. "
                f"Your current palette ({inst_str}) can stay — layer on top rather than replacing."
            )
        else:
            instrumentation = (
                f"Instrument coverage looks reasonable ({inst_str}). Focus on making one element carry the hook "
                "and one element carry the low-end — avoid everything fighting in the midrange."
            )
        energy_fb = (
            f"Peak energy detected ({energy_tag}). {_SIDECHAIN.get(daw, 'Sidechain non-kick elements to the kick for genre-appropriate pumping.')}"
        )
        rhythm = (
            "Make sure your kick and bass occupy different frequency roles — high-pass non-bass elements around 120–150 Hz "
            "so the sub stays clean."
        )
        melody = (
            "If the lead feels static, try a call-and-response: 4 bars main motif, 4 bars answering phrase in a higher register."
        )
        transitions = "Before the next section, use a 2-bar snare roll + filter sweep or a half-time drum break for contrast."

    elif "break" in name.lower() or "breakdown" in name.lower():
        arrangement = (
            "Breakdowns exist to make the next drop hit harder. Strip to 2–3 elements max and introduce one emotional "
            "detail (piano, vocal chop, new pad texture)."
        )
        instrumentation = "Remove or filter the main lead; keep one melodic element that previews what's coming back."
        energy_fb = "Pull energy down 30–40% vs your drop — automate reverb send or low-pass filter on the master bus subtly."
        rhythm = "Half-time drums or remove kick for 4 bars can work well here before rebuilding tension."
        melody = "Try a simpler chord voicing or a new progression variant — even two chords can feel fresh."
        transitions = "Build back with a rising white-noise sweep, snare roll, or pitch riser over 4–8 bars."

    elif "build" in name.lower():
        arrangement = "Buildups should feel like tension stacking — add one layer every 4 bars, not everything at once."
        instrumentation = "Layer a noise riser, snare roll, and filter automation on the main synth simultaneously."
        energy_fb = "Automate filter cutoff from 200 Hz to wide open over the buildup length."
        rhythm = "Increase hi-hat density (8ths → 16ths → 32nd rolls) as you approach the drop downbeat."
        melody = "Consider pitching the lead up a fifth or octave in the last 2 bars before the drop."
        transitions = "The drop should feel like a release — mute all buildup elements on the downbeat except the core groove."

    elif name.lower().startswith("outro"):
        arrangement = (
            "Tracks that stop abruptly feel unfinished. Give yourself at least 8 bars to wind down — remove drums first, "
            "then bass, let pads ring out."
        )
        instrumentation = "Reference your intro sounds for bookend cohesion — reverse a cymbal or replay the intro motif filtered."
        energy_fb = "Fade energy linearly or in steps; avoid a hard cut unless it's a deliberate creative choice."
        rhythm = "Drop percussion gradually — last 4 bars can be pad + one melodic element only."
        melody = "Resolve to the tonic; avoid introducing new harmonic ideas in the outro."
        transitions = "No transition needed after outro — this is the finish line."

    else:
        arrangement = (
            f"This {name} section sits at {energy_tag} energy in your track's arc. Ask: is it doing a different job "
            "than the section before it? If energy and instrumentation are identical, merge or differentiate them."
        )
        instrumentation = f"Current detected elements: {inst_str}. Add or remove one layer to create contrast with adjacent sections."
        energy_fb = "Compare RMS/energy to neighboring sections — listeners need peaks and valleys, not a flat line."
        rhythm = "Try a syncopated hi-hat or percussion variation for 4 bars to refresh the groove without changing the whole beat."
        melody = "Hum the main motif — if you can't remember it after one listen, simplify or make it repeat more clearly."
        transitions = f"Into the next section: automate a filter or volume swell. {_DAW_AUTOMATION.get(daw, '')}"

    if stuck and idx == total // 2:
        arrangement += f" You mentioned being stuck on: \"{stuck[:120]}\" — tackle that here first before polishing mix details."

    return {
        "arrangement": arrangement,
        "instrumentation": instrumentation,
        "energy_dynamics": energy_fb,
        "rhythm_groove": rhythm,
        "melody_harmony": melody,
        "transitions": transitions,
    }


def _rating_for_section(energy: float, max_energy: float, name: str) -> int:
    ratio = energy / max_energy if max_energy > 0 else 0.5
    if "drop" in name.lower() and ratio >= 0.6:
        return 4
    if name.lower().startswith("intro") and ratio <= 0.5:
        return 4
    if ratio >= 0.5:
        return 3
    return 3


def _build_whats_next(
    missing_sections: List[Dict[str, Any]],
    genre_data: Dict[str, Any],
    completion_score: int,
    stuck: str,
    daw: str,
) -> List[str]:
    actions: List[str] = []

    for ms in missing_sections[:2]:
        actions.append(
            f"Add {ms.get('name', 'a missing section')}: {ms.get('description', '')} "
            f"({ms.get('suggested_position', 'mid-track')})."
        )

    for mistake in genre_data.get("common_mistakes", [])[:2]:
        actions.append(f"Genre check — {mistake}")

    if completion_score < 60:
        actions.append(
            f"In {daw}, map your track against the typical {genre_data.get('genre', 'genre')} section template — "
            "you're likely missing at least one major section (breakdown, second drop, or outro)."
        )
    elif completion_score < 80:
        actions.append(
            "Focus on transitions: add a 2-bar fill between every section boundary before touching sound design again."
        )
    else:
        actions.append(
            "You're close to finished — do one final pass on the outro and a second-drop variation, then export a demo."
        )

    if stuck:
        actions.append(f"Directly address where you're stuck: \"{stuck[:100]}\" — pick ONE fix and commit for 30 minutes.")

    actions.append(
        f"Sidechain your melodic/bus elements to the kick in {daw} for instant genre-appropriate movement. "
        f"{_SIDECHAIN.get(daw, '')}"
    )

    return actions[:5]


def generate_coaching_from_analysis(
    analysis: Dict[str, Any],
    user_context: Dict[str, Any],
    daw: str,
    genre: str,
    completion_score: int,
    genre_data: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """
    Produces Phase-5-shaped coaching JSON from analysis telemetry only (no LLM).
    """
    genre_data = genre_data or load_genre(genre)
    daw_clean = (daw or "FL Studio").strip()
    stuck = str(user_context.get("stuck_description") or "")
    vibe = str(user_context.get("vibe_description") or "Energetic & finished")
    sections_raw = analysis.get("sections") or []
    if not isinstance(sections_raw, list):
        sections_raw = []

    energies = [
        float(s.get("energy_level", 0.5)) for s in sections_raw if isinstance(s, dict)
    ]
    max_energy = max(energies) if energies else 1.0
    instruments = analysis.get("instruments_detected") or []
    if not isinstance(instruments, list):
        instruments = []

    detected_genre = analysis.get("detected_genre") or genre
    genre_conf = float(analysis.get("genre_confidence") or 0.85)
    bpm = analysis.get("bpm") or 120
    key = analysis.get("key") or "C Major"
    duration = analysis.get("duration") or analysis.get("duration_seconds") or 120

    missing_sections = _find_missing_template_sections(sections_raw, genre_data)
    refs = genre_data.get("reference_artists") or []
    ref_str = f" Think {refs[0]} or {refs[1]} arrangement pacing." if len(refs) >= 2 else ""

    overall = (
        f"Your {genre} track at {bpm} BPM in {key} scores {completion_score}/100 for arrangement completeness. "
        f"Energy and section analysis found {len(sections_raw)} distinct sections over ~{int(duration // 60)}:{int(duration % 60):02d}."
    )
    if missing_sections:
        overall += f" Biggest gap: missing {missing_sections[0].get('name', 'a key section')} — that's the fastest path to a finished track."
    overall += ref_str
    if vibe:
        overall += f" You said you want it to feel \"{vibe}\" — use automation and arrangement contrast to sell that intent."

    coaching_sections: List[Dict[str, Any]] = []
    for idx, sec in enumerate(sections_raw):
        if not isinstance(sec, dict):
            continue
        start_t, end_t = _section_times(sec)
        name = sec.get("name") or f"Section {idx + 1}"
        fb = _feedback_for_section(
            sec, idx, len(sections_raw), energies, max_energy,
            daw_clean, genre_data, instruments, stuck,
        )
        energy_val = energies[idx] if idx < len(energies) else 0.5
        coaching_sections.append(
            {
                "name": name,
                "start_time": start_t,
                "end_time": end_t,
                "feedback": fb,
                "rating": _rating_for_section(energy_val, max_energy, name),
                "daw_instructions": _SIDECHAIN.get(daw_clean) or _DAW_AUTOMATION.get(daw_clean, f"In {daw_clean}, automate filter cutoff into this section."),
            }
        )

    if not coaching_sections:
        coaching_sections.append(
            {
                "name": "Full Track",
                "start_time": "0:00",
                "end_time": _fmt_time(float(duration)),
                "feedback": _feedback_for_section(
                    {"name": "Verse", "energy_level": 0.5},
                    0, 1, [0.5], 1.0, daw_clean, genre_data, instruments, stuck,
                ),
                "rating": 3,
                "daw_instructions": _DAW_AUTOMATION.get(daw_clean, ""),
            }
        )

    whats_next = _build_whats_next(missing_sections, genre_data, completion_score, stuck, daw_clean)

    selected = str(user_context.get("genre") or genre)
    genre_mismatch = (
        selected.lower().replace(" ", "-") not in str(detected_genre).lower().replace(" ", "-")
        and genre_conf >= 0.6
    )

    return {
        "track_overview": {
            "detected_genre": detected_genre,
            "genre_confidence": genre_conf,
            "genre_mismatch": genre_mismatch,
            "bpm": bpm,
            "key": key,
            "completion_score": completion_score,
            "overall_assessment": overall,
        },
        "sections": coaching_sections,
        "missing_sections": missing_sections,
        "whats_next": whats_next,
        "strengths": [
            f"Clear tempo anchor at {bpm} BPM — easy to build arrangement around.",
            f"Key center ({key}) gives you a framework for bass and melody decisions.",
        ],
        "analysis_source": "pipeline",
    }


def to_frontend_coaching(coaching: Dict[str, Any]) -> Dict[str, Any]:
    """Map Phase-5 coaching shape → frontend sessions.coaching_data schema."""
    if coaching.get("overall_summary"):
        return coaching

    overview = coaching.get("track_overview") or {}
    sections_out: List[Dict[str, Any]] = []

    for sec in coaching.get("sections") or []:
        if not isinstance(sec, dict):
            continue
        fb = sec.get("feedback") or {}
        start = sec.get("timestamp_start") or sec.get("start_time") or "0:00"
        end = sec.get("timestamp_end") or sec.get("end_time") or "0:00"
        sections_out.append(
            {
                "name": sec.get("name", "Section"),
                "timestamp_start": start,
                "timestamp_end": end,
                "arrangement": fb.get("arrangement") or sec.get("arrangement") or "",
                "instrumentation": fb.get("instrumentation") or sec.get("instrumentation") or "",
                "energy": fb.get("energy_dynamics") or sec.get("energy") or "",
                "rhythm": fb.get("rhythm_groove") or sec.get("rhythm") or "",
                "melody_harmony": fb.get("melody_harmony") or "",
                "transitions": fb.get("transitions") or "",
            }
        )

    suggestions: List[Dict[str, Any]] = []
    raw_suggestions = coaching.get("suggestions")
    if isinstance(raw_suggestions, list) and raw_suggestions:
        suggestions = raw_suggestions
    else:
        for i, action in enumerate(coaching.get("whats_next") or []):
            text = action if isinstance(action, str) else str(action.get("action", action))
            suggestions.append(
                {
                    "priority": i + 1,
                    "action": text,
                    "daw_steps": coaching.get("daw") or "Apply in your DAW session.",
                    "impact": "Moves the track toward a finished arrangement",
                }
            )

    missing = coaching.get("missing_elements")
    if not missing:
        missing = [m.get("name", "") for m in coaching.get("missing_sections") or [] if isinstance(m, dict)]

    return {
        "completion_score": overview.get("completion_score") or coaching.get("completion_score") or 50,
        "overall_summary": overview.get("overall_assessment") or coaching.get("overall_summary") or "",
        "sections": sections_out,
        "suggestions": suggestions,
        "missing_elements": missing or [],
        "strengths": coaching.get("strengths") or [],
        "track_overview": overview,
        "analysis_source": coaching.get("analysis_source", "pipeline"),
    }
