"""
report_compiler.py — LLM Report Compiler & 5-Dimension Completion Score Algorithm

Compiles all telemetry analysis data, stem separation results, derived MERT features,
genre conventions, and producer context into a structured prompt report for Qwen2-Audio.

Includes the 5-Dimension Completion Score Algorithm (Phase 6):
1. Section coverage (35%)
2. Instrument completeness (25%)
3. Track duration (15%)
4. Energy curve shape (15%)
5. Producer-reported stage (10%)
"""

import os
import logging
import numpy as np
from typing import Dict, Any, List
from api.services.genre_loader import get_genre_for_prompt, load_genre

logger = logging.getLogger(__name__)

STAGE_SCORES = {
    "idea": 0.10,
    "sketch": 0.35,
    "partial": 0.60,
    "nearly_done": 0.85,
    "done": 1.00,
}

def compute_completion_score(analysis_data: Dict[str, Any], user_context: Dict[str, Any], genre_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Computes the 5-Dimension Completion Score (0-100).
    """
    # 1. Section coverage (35%)
    sections = analysis_data.get("sections", [])
    detected_section_names = set(s.get("name", "").lower() for s in sections if isinstance(s, dict))
    template_sections = genre_data.get("arrangement_template", {}).get("sections", [])
    expected_count = len(template_sections) if template_sections else 6
    section_ratio = min(len(detected_section_names) / max(expected_count, 1), 1.0)
    score_sections = round(section_ratio * 35.0, 1)

    # 2. Instrument completeness (25%)
    detected_instruments = set(i.lower() for i in analysis_data.get("instruments_detected", []))
    must_haves = [i.lower() for i in genre_data.get("must_have_instruments", [])]
    if must_haves:
        match_count = sum(1 for mh in must_haves if any(det in mh or mh in det for det in detected_instruments))
        inst_ratio = min(match_count / len(must_haves), 1.0)
    else:
        inst_ratio = 0.70
    score_instruments = round(inst_ratio * 25.0, 1)

    # 3. Track duration (15%)
    actual_duration = float(analysis_data.get("duration", 120))
    target_duration = float(genre_data.get("arrangement_template", {}).get("typical_duration_seconds", 180))
    duration_ratio = min(actual_duration / max(target_duration, 1.0), 1.0)
    score_duration = round(duration_ratio * 15.0, 1)

    # 4. Energy curve shape (15%)
    # Evaluate if sections show dynamic progression vs flat energy
    energy_levels = [s.get("energy_level", 0.5) for s in sections if isinstance(s, dict)]
    if len(energy_levels) > 1:
        energy_variance = float(np.var(energy_levels))
        energy_ratio = min(energy_variance * 4.0, 1.0)
    else:
        energy_ratio = 0.50
    score_energy = round(energy_ratio * 15.0, 1)

    # 5. Producer-reported stage (10%)
    stage = str(user_context.get("track_stage", "partial")).lower()
    stage_multiplier = STAGE_SCORES.get(stage, 0.60)
    score_stage = round(stage_multiplier * 10.0, 1)

    total_score = int(round(score_sections + score_instruments + score_duration + score_energy + score_stage))
    total_score = max(5, min(98, total_score))

    return {
        "total": total_score,
        "breakdown": {
            "section_coverage": score_sections,
            "instrument_completeness": score_instruments,
            "duration": score_duration,
            "energy_curve": score_energy,
            "reported_stage": score_stage,
        }
    }

def compile_coaching_report(analysis_data: Dict[str, Any], user_context: Dict[str, Any], genre_slug: str, daw: str) -> Dict[str, Any]:
    """
    Compiles analysis telemetry and user context into system prompt and user prompt string.
    """
    genre_data = load_genre(genre_slug)
    completion_data = compute_completion_score(analysis_data, user_context, genre_data)
    
    # Format MERT summary block
    mert_info = analysis_data.get("mert_features", {}).get("derived_features", {})
    if mert_info:
        mert_summary = (
            "MERT AUDIO ANALYSIS:\n"
            f"- Tonal stability: {mert_info.get('tonal_stability', 0.72)} (key center stability)\n"
            f"- Rhythmic regularity: {mert_info.get('rhythmic_regularity', 0.85)} (beat pulse consistency)\n"
            f"- Harmonic complexity: {mert_info.get('harmonic_complexity', 0.44)} (chord variation spread)\n"
            f"- Textural density: {mert_info.get('textural_density', 0.61)} (active layering density)"
        )
    else:
        mert_summary = "MERT AUDIO ANALYSIS: Standard feature extraction used."

    # Format Sections Summary Block
    sections = analysis_data.get("sections", [])
    sec_lines = []
    for s in sections:
        if isinstance(s, dict):
            sec_lines.append(f"{s.get('start', '0:00')}-{s.get('end', '0:00')}  {s.get('name', 'Section')} (energy: {s.get('energy', 'medium')})")
    sections_summary = "\n".join(sec_lines) if sec_lines else "0:00-1:30 Full Track (energy: medium)"

    # Format duration string
    duration_secs = int(analysis_data.get("duration", 0))
    duration_fmt = f"{duration_secs // 60}:{duration_secs % 60:02d}"

    # Load prompt template from file
    prompt_file = os.path.join(os.path.dirname(os.path.dirname(__file__)), "prompts", "coaching_prompt_v1.txt")
    system_prompt = "You are Leetrack, an expert AI music production coach. Respond strictly in valid JSON."
    user_template = ""

    if os.path.exists(prompt_file):
        try:
            with open(prompt_file, "r", encoding="utf-8") as f:
                content = f.read()
                parts = content.split("=== USER PROMPT TEMPLATE ===")
                if len(parts) >= 2:
                    system_prompt = parts[0].replace("=== SYSTEM PROMPT ===", "").strip()
                    user_template = parts[1].strip()
        except Exception as e:
            logger.error(f"Error reading prompt template file: {e}")

    # Build formatted user prompt
    genre_block = get_genre_for_prompt(genre_slug)
    mood = analysis_data.get("mood")
    mood_str = f"{mood.get('primary_mood', 'energetic')} (valence: {mood.get('valence', 0.7)}, arousal: {mood.get('arousal', 0.65)})" if isinstance(mood, dict) else "Analysis in progress"

    # Build formatted user prompt safely using string replacements
    user_prompt = user_template
    replacements = {
        "{bpm}": str(analysis_data.get("bpm", 120)),
        "{key}": str(analysis_data.get("key", "C Major")),
        "{duration_formatted}": duration_fmt,
        "{selected_genre}": str(user_context.get("genre", genre_slug)),
        "{detected_genre}": str(analysis_data.get("detected_genre", genre_slug)),
        "{genre_confidence}": str(analysis_data.get("genre_confidence", 0.85)),
        "{instruments_detected}": ", ".join(analysis_data.get("instruments_detected", ["drums", "bass", "synth"])),
        "{mood_description}": mood_str,
        "{track_stage}": str(user_context.get("track_stage", "partial")),
        "{completion_score}": str(completion_data["total"]),
        "{mert_summary_block}": mert_summary,
        "{sections_summary_block}": sections_summary,
        "{daw}": daw,
        "{stuck_description}": str(user_context.get("stuck_description", "Arrangement mid-track")),
        "{vibe_description}": str(user_context.get("vibe_description", "Energetic & finished")),
        "{genre_conventions_block}": genre_block,
    }

    for k, v in replacements.items():
        user_prompt = user_prompt.replace(k, v)


    return {
        "system_prompt": system_prompt,
        "user_prompt": user_prompt,
        "completion_score": completion_data,
        "genre_data": genre_data,
    }
