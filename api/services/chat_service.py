"""
chat_service.py — Interactive Chat Coaching (analysis-context only, no text LLM)

Uses cached session coaching + conversation keywords to return actionable replies.
"""

import logging
from typing import Dict, Any, List, Optional
from api.services.coaching_engine import get_cached_session

logger = logging.getLogger(__name__)


def handle_chat_coaching(
    session_id: str,
    message: str,
    conversation_history: List[Dict[str, str]],
    daw: str = "FL Studio",
) -> Dict[str, Any]:
    cached_session = get_cached_session(session_id) if session_id else None
    daw_name = daw or "your DAW"
    msg_lower = message.lower()

    overview = {}
    sections: List[Dict[str, Any]] = []
    suggestions: List[Dict[str, Any]] = []

    if cached_session and isinstance(cached_session, dict):
        overview = cached_session.get("track_overview") or {}
        sections = cached_session.get("sections") or []
        suggestions = cached_session.get("suggestions") or []

    genre = overview.get("detected_genre") or "your track"
    score = overview.get("completion_score") or cached_session.get("completion_score") if cached_session else 60
    assessment = overview.get("overall_assessment") or cached_session.get("overall_summary", "") if cached_session else ""

    reply = ""

    if "transition" in msg_lower or "build" in msg_lower or "buildup" in msg_lower:
        reply = (
            f"For smoother transitions in {daw_name}, try a 2-bar snare roll plus a rising white-noise sweep "
            f"automated into the downbeat. In {genre}, tension usually comes from filter automation and "
            "hi-hat density — not just throwing on a riser sample."
        )
    elif "next" in msg_lower or "what should i do" in msg_lower or "stuck" in msg_lower:
        if suggestions:
            top = suggestions[0]
            action = top.get("action") if isinstance(top, dict) else str(top)
            steps = top.get("daw_steps", "") if isinstance(top, dict) else ""
            reply = f"Priority move: {action}"
            if steps:
                reply += f" In {daw_name}: {steps}"
        else:
            reply = (
                f"Based on your {score}/100 completion score, add a breakdown after your loudest section, "
                f"then rebuild into a second drop variation. Strip layers first in {daw_name}, don't start from scratch."
            )
    elif "sound" in msg_lower or "instrument" in msg_lower or "synth" in msg_lower:
        reply = (
            f"Layer one new texture in the mid-high register for movement — a pluck, vocal chop, or counter-melody. "
            f"In {daw_name}, duplicate your lead channel, high-pass around 800 Hz, and write a simpler answering phrase."
        )
    elif "mix" in msg_lower or "eq" in msg_lower or "loud" in msg_lower:
        reply = (
            "Arrangement first: make sure each section has a distinct job before EQ tweaks. "
            f"If the drop feels small, sidechain pads and leads to the kick in {daw_name} — "
            "that often reads as 'pro' before touching individual track EQ."
        )
    elif sections:
        first = sections[0]
        name = first.get("name", "opening section")
        tip = first.get("arrangement") or first.get("transitions") or ""
        reply = f"On your {name}: {tip[:400]}" if tip else (
            f"Your {name} sets the tone — make sure energy builds every 4 bars with one new element or automation move."
        )
    elif assessment:
        reply = f"{assessment[:500]} Ask me about transitions, sound choice, or what to do next."
    else:
        reply = (
            f"In {daw_name}, focus on section contrast: intro quieter, drop louder, breakdown stripped back. "
            "Pick one section to improve in the next 30 minutes — finishing beats perfecting."
        )

    return {"reply": reply, "session_id": session_id}
