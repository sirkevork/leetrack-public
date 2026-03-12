-- ─── Schema migration ────────────────────────────────────────────────────────
ALTER TABLE challenges ADD COLUMN IF NOT EXISTS difficulty text DEFAULT 'medium';

-- ─── Seed data ────────────────────────────────────────────────────────────────
-- 12 challenges staggered 7 days apart.
-- Only the first challenge (The Full Map) is active.

INSERT INTO challenges (id, title, description, rules, constraints, badge_name, badge_icon, difficulty, is_active, ends_at)
VALUES

-- 1. The Full Map (ACTIVE)
(
  gen_random_uuid(),
  'The Full Map',
  'Chart every region of your track from first note to last. A complete arrangement is not an accident — it is a decision made in advance. Sit down, map the journey, and commit to every section before you touch a single knob.',
  '["Track must include all 7 sections in order: intro, verse, buildup, drop, breakdown, drop 2, outro.", "Each section must be a minimum of 4 bars long.", "All 7 sections must be completed in a single uninterrupted session."]'::jsonb,
  '["No adding new instruments or samples after the drop section begins."]'::jsonb,
  'Cartographer',
  '🗺️',
  'hard',
  true,
  NOW() + INTERVAL '7 days'
),

-- 2. Section Minimalist
(
  gen_random_uuid(),
  'Section Minimalist',
  'More sections do not mean a better track. This challenge forces you to think carefully about what each part of your music actually does, and whether it earns its place. Finish a complete-feeling track using exactly 4 sections of your choice.',
  '["Choose exactly 4 sections — no more, no fewer.", "Each section must serve a clearly distinct musical purpose.", "Total track length must fall between 2 and 4 minutes."]'::jsonb,
  '["No section may be structurally repeated — every section must be unique in content."]'::jsonb,
  'Minimalist',
  '🧱',
  'medium',
  false,
  NOW() + INTERVAL '14 days'
),

-- 3. The Trio
(
  gen_random_uuid(),
  'The Trio',
  'Strip your toolkit down to just three instruments and force yourself to make each one carry more weight. When you finish, you will understand what your sounds are really doing.',
  '["Only 3 audio or MIDI channels are allowed in the session.", "All 3 instruments must be clearly audible at some point in the track.", "Track must be fully arranged with a beginning, middle, and end."]'::jsonb,
  '["No sample packs — all sounds must come from synthesis or live recording only."]'::jsonb,
  'Trio',
  '♟️',
  'hard',
  false,
  NOW() + INTERVAL '21 days'
),

-- 4. Genre Transplant
(
  gen_random_uuid(),
  'Genre Transplant',
  'Take your current favorite preset and drop it into a genre it was never built for. The tension between the sound and its new home is where creativity lives.',
  '["Your transplanted preset must function as the lead sound throughout the track.", "The genre must be clearly and unmistakably identifiable to a first-time listener."]'::jsonb,
  '["You may not change the preset''s core synthesis parameters — only effects and automation are allowed."]'::jsonb,
  'Transplant',
  '🌱',
  'medium',
  false,
  NOW() + INTERVAL '28 days'
),

-- 5. The Rollercoaster
(
  gen_random_uuid(),
  'The Rollercoaster',
  'Flat energy is the silent killer of unfinished tracks. This challenge demands that your track takes the listener somewhere — up, down, and somewhere unexpected. Every rise and fall must be earned through deliberate arrangement choices.',
  '["Track must contain at least 3 clearly distinct energy levels.", "Each energy level must be sustained for a minimum of 8 bars.", "The energy arc must be intentional and non-flat — any shape is valid except a straight line."]'::jsonb,
  '["No automation allowed — all energy changes must be driven by arrangement elements only."]'::jsonb,
  'Rollercoaster',
  '🎢',
  'hard',
  false,
  NOW() + INTERVAL '35 days'
),

-- 6. The Contrast Rule
(
  gen_random_uuid(),
  'The Contrast Rule',
  'If every section of your track feels the same, the listener stops listening. This challenge trains your ear for contrast by making it a hard rule: no two adjacent sections are allowed to occupy the same energy space.',
  '["Plan your full energy curve on paper or in your DAW before producing a single note.", "No two adjacent sections may share the same energy level — every transition must shift the feeling."]'::jsonb,
  '["Track must include at least one full breakdown section."]'::jsonb,
  'Contrastist',
  '⚡',
  'medium',
  false,
  NOW() + INTERVAL '42 days'
),

-- 7. Genre Tourist
(
  gen_random_uuid(),
  'Genre Tourist',
  'The fastest way to grow as a producer is to make music you have never made before. Pick a genre you have never produced, do your homework on three reference tracks, then build a full beat that sounds like it belongs there.',
  '["Choose a genre you have genuinely never produced before.", "Listen to at least 3 reference tracks in that genre before starting.", "BPM and groove must be genre-appropriate."]'::jsonb,
  '["No genre-mixing — keep the track stylistically pure to the chosen genre."]'::jsonb,
  'Tourist',
  '✈️',
  'easy',
  false,
  NOW() + INTERVAL '49 days'
),

-- 8. The Triplet
(
  gen_random_uuid(),
  'The Triplet',
  'Step off the straight-4/4 grid entirely. The triplet feel is the rhythmic backbone of an enormous amount of music across genres, and most producers who live on the 16th-note grid have never truly inhabited it.',
  '["The kick pattern must be placed on a triplet grid throughout.", "The snare placement must also conform to the triplet grid.", "The primary melodic rhythm must reinforce the triplet feel."]'::jsonb,
  '["No straight 4/4 or 16th-note rhythmic elements in the main groove — triplet grid only."]'::jsonb,
  'Tripleter',
  '🎲',
  'hard',
  false,
  NOW() + INTERVAL '56 days'
),

-- 9. Outside the Scale
(
  gen_random_uuid(),
  'Outside the Scale',
  'The notes outside your key are not mistakes — they are tension waiting to be resolved. This challenge trains the most musical skill a producer can develop: the ability to step outside the safe zone on purpose and find your way back home.',
  '["Your melody must include at least 2 notes that are outside the track''s primary scale.", "Each non-scale note must resolve back to a scale tone within 1 bar.", "The melody must be at least 8 bars long."]'::jsonb,
  '["No random note placement is allowed — every outside note must be a conscious compositional decision."]'::jsonb,
  'Chromatic',
  '🎵',
  'medium',
  false,
  NOW() + INTERVAL '63 days'
),

-- 10. The Non-Repeat
(
  gen_random_uuid(),
  'The Non-Repeat',
  'Most chord loops are just the same 4 bars on repeat. This challenge breaks that habit by making repetition illegal. Every bar of your chord progression must move somewhere new.',
  '["Write at least 8 bars of chords.", "No two consecutive bars may be harmonically identical.", "The progression must feel musically coherent — not random."]'::jsonb,
  '["All chords must function within a single key — no key changes allowed."]'::jsonb,
  'Harmonic Explorer',
  '🧭',
  'hard',
  false,
  NOW() + INTERVAL '70 days'
),

-- 11. The 2-Hour Track
(
  gen_random_uuid(),
  'The 2-Hour Track',
  'Every unfinished track in your project folder is waiting for a decision you never made. This challenge makes finishing non-negotiable by putting a hard clock on the session. Two hours. Whatever is done at the end is the track.',
  '["Set a visible countdown timer before you open your DAW.", "Stop producing at exactly 2 hours — the clock ends the session.", "Track must be fully arranged and export-ready by the time the timer hits zero."]'::jsonb,
  '["Once a section is complete, it is locked — no revisiting previous decisions."]'::jsonb,
  'Speed Finisher',
  '⏱️',
  'easy',
  false,
  NOW() + INTERVAL '77 days'
),

-- 12. No Undo
(
  gen_random_uuid(),
  'No Undo',
  'The undo button is the most used feature in every DAW, and the biggest enemy of decisiveness. This challenge strips it away entirely, forcing you to treat every placement, every note, every level as final. Finish anyway.',
  '["Disable or avoid the undo shortcut for the entire session before you begin.", "Every decision — note, sample, level, effect — is permanent once made.", "Track must be fully arranged with at least 5 sections."]'::jsonb,
  '["No undo shortcut and no track deletion allowed from start to export."]'::jsonb,
  'Committed',
  '🔒',
  'hard',
  false,
  NOW() + INTERVAL '84 days'
);
