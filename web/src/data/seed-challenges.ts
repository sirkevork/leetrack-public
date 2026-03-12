export const seedChallenges: {
  title: string;
  description: string;
  rules: string[];
  constraints: string[];
  badge_name: string;
  badge_icon: string;
  difficulty: "easy" | "medium" | "hard";
  dimension: string;
}[] = [
  // ─── ARRANGEMENT ────────────────────────────────────────────────────────────

  {
    title: "The Full Map",
    description:
      "Chart every region of your track from first note to last. A complete arrangement is not an accident — it is a decision made in advance. Sit down, map the journey, and commit to every section before you touch a single knob.",
    rules: [
      "Track must include all 7 sections in order: intro, verse, buildup, drop, breakdown, drop 2, outro.",
      "Each section must be a minimum of 4 bars long.",
      "All 7 sections must be completed in a single uninterrupted session.",
    ],
    constraints: [
      "No adding new instruments or samples after the drop section begins.",
    ],
    badge_name: "Cartographer",
    badge_icon: "🗺️",
    difficulty: "hard",
    dimension: "arrangement",
  },
  {
    title: "Section Minimalist",
    description:
      "More sections do not mean a better track. This challenge forces you to think carefully about what each part of your music actually does, and whether it earns its place. Finish a complete-feeling track using exactly 4 sections of your choice.",
    rules: [
      "Choose exactly 4 sections — no more, no fewer.",
      "Each section must serve a clearly distinct musical purpose.",
      "Total track length must fall between 2 and 4 minutes.",
    ],
    constraints: [
      "No section may be structurally repeated — every section must be unique in content.",
    ],
    badge_name: "Minimalist",
    badge_icon: "🧱",
    difficulty: "medium",
    dimension: "arrangement",
  },

  // ─── INSTRUMENTATION ────────────────────────────────────────────────────────

  {
    title: "The Trio",
    description:
      "The greatest constraint is the greatest teacher. Strip your toolkit down to just three instruments and force yourself to make each one carry more weight. When you finish, you will understand what your sounds are really doing.",
    rules: [
      "Only 3 audio or MIDI channels are allowed in the session.",
      "All 3 instruments must be clearly audible at some point in the track.",
      "Track must be fully arranged with a beginning, middle, and end.",
    ],
    constraints: [
      "No sample packs — all sounds must come from synthesis or live recording only.",
    ],
    badge_name: "Trio",
    badge_icon: "♟️",
    difficulty: "hard",
    dimension: "instrumentation",
  },
  {
    title: "Genre Transplant",
    description:
      "Every sound has a context it was designed for — and a completely different context it was never meant to enter. Take your current favorite preset and drop it into a genre it was never built for. The tension between the sound and its new home is where creativity lives.",
    rules: [
      "Your transplanted preset must function as the lead sound throughout the track.",
      "The genre must be clearly and unmistakably identifiable to a first-time listener.",
    ],
    constraints: [
      "You may not change the preset's core synthesis parameters — only effects and automation are allowed.",
    ],
    badge_name: "Transplant",
    badge_icon: "🌱",
    difficulty: "medium",
    dimension: "instrumentation",
  },

  // ─── ENERGY & DYNAMICS ──────────────────────────────────────────────────────

  {
    title: "The Rollercoaster",
    description:
      "Flat energy is the silent killer of unfinished tracks. This challenge demands that your track takes the listener somewhere — up, down, and somewhere unexpected. Every rise and fall must be earned through deliberate arrangement choices, not just volume automation.",
    rules: [
      "Track must contain at least 3 clearly distinct energy levels.",
      "Each energy level must be sustained for a minimum of 8 bars.",
      "The energy arc must be intentional and non-flat — any shape is valid except a straight line.",
    ],
    constraints: [
      "No automation allowed — all energy changes must be driven by arrangement elements only (adding or removing instruments, pattern variation, etc.).",
    ],
    badge_name: "Rollercoaster",
    badge_icon: "🎢",
    difficulty: "hard",
    dimension: "energy",
  },
  {
    title: "The Contrast Rule",
    description:
      "If every section of your track feels the same, the listener stops listening. This challenge trains your ear for contrast by making it a hard rule: no two adjacent sections are allowed to occupy the same energy space. Plan before you play.",
    rules: [
      "Plan your full energy curve on paper or in your DAW before producing a single note.",
      "No two adjacent sections may share the same energy level — every transition must shift the feeling.",
    ],
    constraints: [
      "Track must include at least one full breakdown section.",
    ],
    badge_name: "Contrastist",
    badge_icon: "⚡",
    difficulty: "medium",
    dimension: "energy",
  },

  // ─── RHYTHM ─────────────────────────────────────────────────────────────────

  {
    title: "Genre Tourist",
    description:
      "The fastest way to grow as a producer is to make music you have never made before. Pick a genre you have never produced, do your homework on three reference tracks, then build a full beat that sounds like it belongs there. No genre tourism without research.",
    rules: [
      "Choose a genre you have genuinely never produced before.",
      "Listen to at least 3 reference tracks in that genre before starting.",
      "BPM and groove must be genre-appropriate.",
    ],
    constraints: [
      "No genre-mixing — keep the track stylistically pure to the chosen genre.",
    ],
    badge_name: "Tourist",
    badge_icon: "✈️",
    difficulty: "easy",
    dimension: "rhythm",
  },
  {
    title: "The Triplet",
    description:
      "Step off the straight-4/4 grid entirely. The triplet feel is the rhythmic backbone of an enormous amount of music across genres, and most producers who live on the 16th-note grid have never truly inhabited it. This challenge forces full commitment to the triplet world.",
    rules: [
      "The kick pattern must be placed on a triplet grid throughout.",
      "The snare placement must also conform to the triplet grid.",
      "The primary melodic rhythm must reinforce the triplet feel.",
    ],
    constraints: [
      "No straight 4/4 or 16th-note rhythmic elements in the main groove — triplet grid only.",
    ],
    badge_name: "Tripleter",
    badge_icon: "🎲",
    difficulty: "hard",
    dimension: "rhythm",
  },

  // ─── MELODY & HARMONY ───────────────────────────────────────────────────────

  {
    title: "Outside the Scale",
    description:
      "The notes outside your key are not mistakes — they are tension waiting to be resolved. This challenge trains the most musical skill a producer can develop: the ability to step outside the safe zone on purpose and find your way back home. Every outside note must be a deliberate choice, not an accident.",
    rules: [
      "Your melody must include at least 2 notes that are outside the track's primary scale.",
      "Each non-scale note must resolve back to a scale tone within 1 bar.",
      "The melody must be at least 8 bars long.",
    ],
    constraints: [
      "No random note placement is allowed — every outside note must be a conscious compositional decision.",
    ],
    badge_name: "Chromatic",
    badge_icon: "🎵",
    difficulty: "medium",
    dimension: "melody",
  },
  {
    title: "The Non-Repeat",
    description:
      "Most chord loops are just the same 4 bars on repeat. This challenge breaks that habit by making repetition illegal. Every bar of your chord progression must move somewhere new, forcing you to think harmonically across the full length of the track rather than inside a tiny loop.",
    rules: [
      "Write at least 8 bars of chords.",
      "No two consecutive bars may be harmonically identical.",
      "The progression must feel musically coherent — not random.",
    ],
    constraints: [
      "All chords must function within a single key — no key changes allowed.",
    ],
    badge_name: "Harmonic Explorer",
    badge_icon: "🧭",
    difficulty: "hard",
    dimension: "melody",
  },

  // ─── CROSS-DIMENSIONAL FINISHERS ────────────────────────────────────────────

  {
    title: "The 2-Hour Track",
    description:
      "Every unfinished track in your project folder is waiting for a decision you never made. This challenge makes finishing non-negotiable by putting a hard clock on the session. Two hours. Whatever is done at the end is the track. Ship it.",
    rules: [
      "Set a visible countdown timer before you open your DAW.",
      "Stop producing at exactly 2 hours — the clock ends the session.",
      "Track must be fully arranged and export-ready by the time the timer hits zero.",
    ],
    constraints: [
      "Once a section is complete, it is locked — no revisiting previous decisions.",
    ],
    badge_name: "Speed Finisher",
    badge_icon: "⏱️",
    difficulty: "easy",
    dimension: "finishing",
  },
  {
    title: "No Undo",
    description:
      "The undo button is the most used feature in every DAW, and the biggest enemy of decisiveness. This challenge strips it away entirely, forcing you to treat every placement, every note, every level as final. You will make mistakes. Commit to them. Finish anyway.",
    rules: [
      "Disable or avoid the undo shortcut for the entire session before you begin.",
      "Every decision — note, sample, level, effect — is permanent once made.",
      "Track must be fully arranged with at least 5 sections.",
    ],
    constraints: [
      "No undo shortcut and no track deletion allowed from start to export.",
    ],
    badge_name: "Committed",
    badge_icon: "🔒",
    difficulty: "hard",
    dimension: "finishing",
  },
];
