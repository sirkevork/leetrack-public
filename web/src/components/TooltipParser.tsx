"use client";

import React, { useState, useRef, useEffect } from 'react';

// Dictionary of musical coaching terms and their simple definitions
const TECH_DICTIONARY: Record<string, string> = {
    // Technical audio terms
    "LUFS": "Loudness Units relative to Full Scale. The modern standard for measuring perceived loudness. Streaming platforms generally aim for -14 LUFS.",
    "RMS": "Root Mean Square. Measures the average sustained energy or 'thickness' of an audio signal over time.",
    "Spectral Centroid": "The 'center of mass' of the frequency spectrum. Higher values mean a brighter, harsher sound; lower values mean a darker, warmer sound.",
    "Sidechain": "Using the volume of one track (like a kick drum) to automatically duck the volume of another track (like a bassline) to prevent masking and create pumping energy.",
    "Sidechain Compression": "Using the volume of one track (like a kick drum) to automatically duck the volume of another track (like a bassline) to prevent masking.",
    "Masking": "When two sounds share the same frequency range and the louder one makes the quieter one difficult to hear.",
    "Fundamental": "The lowest and typically loudest frequency of a sound, defining its perceived pitch.",
    "Transients": "The very short, high-energy initial burst of a sound (like the click of a kick drum or the pluck of a guitar).",
    "Saturator": "A tool that adds harmonic distortion to a sound, making it perceived as warmer, thicker, or more aggressive.",
    "Dynamic EQ": "An equalizer that only cuts or boosts a frequency when that specific frequency crosses a certain volume threshold.",
    "Phase": "The position of a sound wave in time. If two identical waves are 'out of phase', they cancel each other out, deeply weakening the sound.",
    // Musical / arrangement coaching terms
    "arrangement": "The overall structure and layering of a track — which instruments play when, which sections exist, and how elements are added or removed throughout the song.",
    "counter-melody": "A secondary melodic line that plays alongside the main melody, adding harmonic interest and preventing the mix from feeling empty.",
    "energy curve": "The shape of a track's intensity over time. A well-designed energy curve builds tension, releases it at the right moments, and keeps the listener engaged.",
    "buildup": "A section designed to increase tension before a drop or chorus. Typically includes rising elements like filter sweeps, snare rolls, and increasing density.",
    "breakdown": "A stripped-back section after a drop that reduces energy — often just pads and melody — to create contrast before the next drop.",
    "riser": "An ascending sound effect (sweep, reverse cymbal, etc.) used to build anticipation before a section change.",
    "filter sweep": "Gradually opening or closing a filter on a sound over time, creating movement and tension. Common in buildup sections.",
    "drop": "The high-energy section where the full arrangement hits after a buildup. The emotional payoff of the track.",
    "groove": "The rhythmic feel or 'swing' of a track — what makes people want to move. Comes from how instruments relate in time to each other.",
    "tension": "Musical suspense created by unresolved harmony, rising energy, sparse arrangement, or rhythmic anticipation.",
    "release": "The resolution of musical tension — a satisfying payoff after a buildup. Usually the drop or chorus.",
    "vocal chop": "A technique where vocal samples are cut into short segments and rearranged rhythmically, common in future bass, house, and electronic genres.",
    "automation clip": "A recorded movement of a parameter (filter, volume, effect) over time. Brings life and movement to static elements.",
    "arrangement template": "A bar-by-bar structure guide for a specific genre — showing how long each section should be and what elements should appear.",
    "completion score": "A 0–100 metric measuring how 'finished' a track is, based on arrangement fullness, section variety, instrument coverage, and energy flow.",
    "stem": "An individual isolated audio track — such as the drums, bass, vocals, or melody — separated from the full mix.",
    "sub-bass": "The very low-frequency bass (typically below 80Hz) that you feel more than hear. Essential for fullness in electronic genres.",
    "supersaw": "A synthesizer sound created by layering multiple detuned sawtooth waves. The characteristic 'big' sound in trance and future bass.",
    "pluck": "A short, percussive synthesizer sound that mimics the attack of a plucked string. Common in house, trap, and future bass.",
    "pad": "A sustained, evolving synthesizer sound used for harmonic background texture. Creates atmosphere and fills space.",
    "arpeggio": "A chord where notes are played one at a time in sequence rather than simultaneously, creating a melodic pattern.",
    "chord progression": "A sequence of chords that forms the harmonic foundation of a section. For example, Am → F → C → G.",
    "half-time": "A rhythmic feel where the groove moves at half the expected speed, making a section feel heavier or more laid-back.",
    "bounce": "The rhythmic, energetic groove that makes a listener want to move — often refers to the feel of a well-constructed drop.",
    "outro": "The final section of a track that winds down the energy — usually removes elements one by one or lets the main theme fade.",
    "intro": "The opening section of a track that establishes mood and gradually introduces elements to draw the listener in."
};

interface TooltipProps {
    text: string;
}

export default function TooltipParser({ text }: TooltipProps) {
    // We need to parse the text and wrap any recognized dictionary terms in a hover point.
    // To avoid overlapping matches (e.g. finding "Compression" inside "Sidechain Compression"),
    // we could do a complex regex, but for this MVP, splitting by words and checking is safer.

    const createTooltips = (inputText: string) => {
        // Sort keys by length descending to match longer multi-word phrases first
        const terms = Object.keys(TECH_DICTIONARY).sort((a, b) => b.length - a.length);

        // Create a regex that safely matches any of the terms (case-insensitive)
        const regexPattern = new RegExp(`\\b(${terms.join('|')})\\b`, 'gi');

        const parts = inputText.split(regexPattern);

        return parts.map((part, index) => {
            // Find if this part matches a dictionary term (case-insensitive)
            const matchedTerm = Object.keys(TECH_DICTIONARY).find(
                key => key.toLowerCase() === part.toLowerCase()
            );

            if (matchedTerm) {
                return (
                    <span key={index} className="relative inline-block group/word border-b border-primary/50 cursor-help text-primary/90 font-bold opacity-90 hover:opacity-100 transition-opacity">
                        {part}
                        {/* Tooltip Popup */}
                        <span className="invisible opacity-0 group-hover/word:visible group-hover/word:opacity-100 transition-all duration-200 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-surface border border-primary/30 shadow-[4px_4px_0px_rgba(0,0,0,0.5)] z-50 text-xs text-muted font-mono leading-relaxed normal-case font-normal pointer-events-none">
                            <span className="block text-primary font-sans font-bold mb-1 uppercase tracking-widest">{matchedTerm}</span>
                            {TECH_DICTIONARY[matchedTerm]}
                            {/* Triangle pointer */}
                            <svg className="absolute top-full left-1/2 -translate-x-1/2 w-4 h-4 text-primary/30" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 21l-12-18h24z" />
                            </svg>
                        </span>
                    </span>
                );
            }

            return <React.Fragment key={index}>{part}</React.Fragment>;
        });
    };

    return (
        <>
            {createTooltips(text)}
        </>
    );
}
