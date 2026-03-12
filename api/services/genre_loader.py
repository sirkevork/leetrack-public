"""
genre_loader.py — Genre Knowledge Base & Fallback Service

Loads genre conventions from api/data/genres/ and handles graceful fallback
for unrecognized genres. Formats genre rules into plain-text blocks for LLM prompt injection.
"""

import os
import json
import logging
from typing import Dict, Any

logger = logging.getLogger(__name__)

GENRES_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "genres")
FALLBACK_FILE = os.path.join(GENRES_DIR, "_fallback.json")

def load_genre(slug: str) -> Dict[str, Any]:
    """
    Loads genre definition by slug (e.g., 'future-bass', 'trap').
    If slug is unrecognized or missing, returns _fallback.json data and logs a WARNING.
    """
    if not slug:
        slug = "_fallback"

    normalized_slug = slug.strip().lower().replace(" ", "-")
    file_path = os.path.join(GENRES_DIR, f"{normalized_slug}.json")

    if os.path.exists(file_path):
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                data = json.load(f)
                data["is_fallback"] = False
                return data
        except Exception as e:
            logger.error(f"Error loading genre file {file_path}: {e}")

    # Fallback path
    logger.warning(f"Genre slug '{slug}' not found in database. Loading _fallback.json template.")
    if os.path.exists(FALLBACK_FILE):
        try:
            with open(FALLBACK_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                data["requested_slug"] = slug
                data["is_fallback"] = True
                return data
        except Exception as e:
            logger.error(f"Error loading fallback file {FALLBACK_FILE}: {e}")

    # Ultimate fallback in-memory dict
    return {
        "genre": "General Music",
        "slug": "_fallback",
        "is_fallback": True,
        "bpm_range": {"min": 60, "max": 200, "typical": 120},
        "arrangement_template": {
            "sections": [
                {"name": "Intro", "bars": 8},
                {"name": "Verse", "bars": 16},
                {"name": "Chorus", "bars": 16},
                {"name": "Outro", "bars": 8}
            ],
            "total_bars": 48,
            "typical_duration_seconds": 180
        },
        "must_have_instruments": ["Drums", "Bass", "Melody"],
        "common_mistakes": ["Track ends abruptly", "Repetitive arrangement"],
        "energy_curve_description": "Low -> peak -> wind down"
    }

def get_genre_for_prompt(slug: str) -> str:
    """
    Formats genre conventions into a clean text block for Qwen2-Audio prompt injection.
    """
    genre_data = load_genre(slug)
    genre_name = genre_data.get("genre", "Unknown")
    is_fallback = genre_data.get("is_fallback", False)

    lines = [f"GENRE CONVENTIONS ({genre_name.upper()}):"]

    if is_fallback:
        lines.append("- Note: Genre-specific conventions unavailable for this exact genre. Apply general arrangement principles based on what you hear.")
    
    bpm_info = genre_data.get("bpm_range", {})
    if bpm_info:
        lines.append(f"- Expected BPM range: {bpm_info.get('min', 60)}-{bpm_info.get('max', 200)} (typical: {bpm_info.get('typical', 120)})")

    template = genre_data.get("arrangement_template", {})
    sections = template.get("sections", [])
    if sections:
        sec_str = " -> ".join([f"{s.get('name')}({s.get('bars', 8)}b)" for s in sections])
        lines.append(f"- Typical arrangement: {sec_str} = {template.get('total_bars', 80)} bars total")

    must_haves = genre_data.get("must_have_instruments", [])
    if must_haves:
        lines.append(f"- Must-have elements: {', '.join(must_haves)}")

    mistakes = genre_data.get("common_mistakes", [])
    if mistakes:
        lines.append(f"- Common genre mistakes to flag: {'; '.join(mistakes)}")

    energy = genre_data.get("energy_curve_description")
    if energy:
        lines.append(f"- Expected energy flow: {energy}")

    return "\n".join(lines)
