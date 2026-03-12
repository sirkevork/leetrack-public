export type Dimension =
  | "arrangement"
  | "instrumentation"
  | "energy"
  | "rhythm"
  | "melody"
  | "transitions";

export interface ContentBlock {
  type: "paragraph" | "heading" | "list";
  text?: string;
  items?: string[];
}

export interface LearningModule {
  slug: string;
  title: string;
  dimension: Dimension;
  readTime: number; // minutes
  description: string;
  content: ContentBlock[];
}

export const learnModules: LearningModule[] = [
  {
    slug: "arrangement-templates",
    title: "Arrangement Templates That Actually Work",
    dimension: "arrangement",
    readTime: 5,
    description:
      "Stop staring at a blank timeline. These battle-tested structures give your track a skeleton to build around — not a cage to stay in.",
    content: [
      {
        type: "paragraph",
        text: "Most unfinished tracks die in the loop phase. You have a great 8-bar idea and no idea where to take it. The fix isn't inspiration — it's having a map before you leave home. Arrangement templates give you that map.",
      },
      {
        type: "heading",
        text: "The Universal 4-Part Arc",
      },
      {
        type: "paragraph",
        text: "Virtually every finished track in any genre follows some variation of: Setup → Build → Payoff → Release. The specific section names change (Intro/Verse/Chorus/Outro in pop, Intro/Buildup/Drop/Breakdown in dance music), but the emotional arc is the same. When your track feels incomplete, map it against this arc and find the missing stage.",
      },
      {
        type: "heading",
        text: "Bar Counts That Feel Natural",
      },
      {
        type: "list",
        items: [
          "Sections almost always fall on multiples of 4 bars (4, 8, 16, 32) — listeners feel the grid even if they can't count",
          "Intros: 8–16 bars. Long enough to set mood, short enough to not lose the listener before the track starts",
          "Verses/main themes: 16 bars is the workhorse length. 8 bars if you have lots of them; 32 bars only if the content demands it",
          "Buildups/pre-drops: 8 bars is the sweet spot — enough tension without overstaying",
          "Drops/choruses: 16–32 bars. This is your payoff; don't shortchange it",
          "Breakdowns/bridges: 8–16 bars. A moment of contrast before the final push",
          "Outros: 8–16 bars. Mirror the intro in energy; give the listener a clean exit",
        ],
      },
      {
        type: "heading",
        text: "The Fastest Way to Use a Template",
      },
      {
        type: "paragraph",
        text: "Drop empty markers at bar 1, 9, 25, 33, 49, 57, 65 in your DAW before you add a single note. Label them: Intro, Verse 1, Buildup, Drop 1, Breakdown, Drop 2, Outro. Now you have 7 sections. Your only job for the next session is to fill each one — even with a single element. A section that exists but is sparse is infinitely closer to done than a section that doesn't exist at all.",
      },
      {
        type: "heading",
        text: "When to Break the Template",
      },
      {
        type: "paragraph",
        text: "Templates are launchpads, not laws. Once your track has all the sections, you can collapse a 16-bar verse to 12 for urgency, stretch a breakdown to 24 bars for drama, or cut the second drop entirely and go straight to outro for impact. But you can only make those intentional decisions after you have a complete draft to edit.",
      },
    ],
  },
  {
    slug: "choosing-instruments",
    title: "Choosing Instruments for Your Genre",
    dimension: "instrumentation",
    readTime: 4,
    description:
      "The wrong instruments in the wrong genre create friction listeners can't name but will feel immediately. Here's how to pick sounds that belong.",
    content: [
      {
        type: "paragraph",
        text: "Every genre has a core instrument palette — a set of sounds that listeners associate with that genre at a gut level. Straying too far from that palette without intention makes your track feel unfinished or confused, even if every note is right.",
      },
      {
        type: "heading",
        text: "The Three Layers Every Track Needs",
      },
      {
        type: "list",
        items: [
          "Low end anchor: kick + bass working together to define the groove. Everything else sits on top of this foundation",
          "Midrange identity: the instrument or instruments that make your track instantly recognizable — the supersaw lead in future bass, the piano in lo-fi, the plucked arp in tropical house",
          "High-frequency texture: hi-hats, shakers, cymbals, atmospheric pads, or foley that adds air and movement without competing for attention",
        ],
      },
      {
        type: "heading",
        text: "Matching Sounds to Genre Expectations",
      },
      {
        type: "paragraph",
        text: "Before reaching for a preset, ask: what does this genre use in the frequency range I'm trying to fill? A trap beat uses 808 sub-bass and crisp hi-hats; a deep house track uses a punchy kick and a filtered bass with subtle movement. Same frequency roles, completely different timbres. Look up two or three reference tracks in your target genre, identify what sits in each frequency layer, and aim to match the category of sound (not the exact preset).",
      },
      {
        type: "heading",
        text: "The Fastest Way Out of Sound Selection Hell",
      },
      {
        type: "paragraph",
        text: "Decision fatigue from browsing presets is one of the top reasons tracks stay unfinished. Set a rule: you get 5 minutes to pick a sound for each layer. Set a timer. Take the best option you've found when it goes off. A placeholder sound that locks in your arrangement is worth more than the perfect sound that you're still searching for two hours later. You can always swap the sound later — you cannot swap a section that was never written.",
      },
      {
        type: "heading",
        text: "Instruments to Add vs. Remove",
      },
      {
        type: "paragraph",
        text: "Most unfinished tracks have too many similar sounds competing in the same frequency range rather than too few sounds. Before adding another element, check whether removing or muting one of your existing parts creates the space you were trying to fill with something new. Subtraction is arrangement too.",
      },
    ],
  },
  {
    slug: "energy-and-dynamics",
    title: "How to Build and Release Energy",
    dimension: "energy",
    readTime: 5,
    description:
      "A flat energy curve is why tracks feel boring before the listener can explain why. Learn to push and pull energy so your track earns its emotional moments.",
    content: [
      {
        type: "paragraph",
        text: "Energy in music isn't just loudness. It's the combination of density (how many elements are playing), movement (how much each element is changing), harmonic tension (unresolved chords vs. resolved ones), and rhythmic intensity (how busy the groove is). Managing all four levers is how you build a track that feels like it's going somewhere.",
      },
      {
        type: "heading",
        text: "The Energy Curve Principle",
      },
      {
        type: "paragraph",
        text: "Draw a line across a piece of paper. Sketch where you want the emotional intensity to be at each section of your track — low in the intro, rising through the verse and buildup, peaking at the drop, dipping in the breakdown, peaking again at drop 2. Now compare that to what your track actually does. The gap between the two is your to-do list.",
      },
      {
        type: "heading",
        text: "Five Tools for Raising Energy",
      },
      {
        type: "list",
        items: [
          "Add layers: introduce a new instrument or percussion element entering a section",
          "Open the filter: sweep a low-pass filter upward to reveal high-frequency content progressively",
          "Increase rhythmic density: add hi-hat rolls, ghost notes on the snare, or a busier bassline",
          "Rise pitch upward: white noise sweeps, reverse cymbal, or a pitch-bent note create anticipation",
          "Reduce space: tighten up silence and off-beat gaps; a denser arrangement feels more intense",
        ],
      },
      {
        type: "heading",
        text: "Five Tools for Releasing Energy",
      },
      {
        type: "list",
        items: [
          "Strip layers: mute elements rather than stopping them; leave space after a dense section",
          "Close the filter: a low-pass sweep downward signals a breakdown or outro",
          "Rhythmic simplification: go from a 4-on-the-floor kick + hi-hats to just kick, or just snare",
          "Harmonic resolution: move to a consonant chord after tension; the ear relaxes with it",
          "Reverb and space: a long reverb tail after a tight section creates breathing room",
        ],
      },
      {
        type: "heading",
        text: "The Most Common Energy Mistake",
      },
      {
        type: "paragraph",
        text: "Running the same energy level for too long. If your drop has been full-energy for 32 bars with no variation, the listener stops perceiving it as high-energy — they adapt. Break your sections into 8-bar sub-sections and introduce at least one small change every 8 bars: a new hi-hat pattern, a filter sweep, a vocal chop answering the melody, or even a 1-bar break. Micro-variations keep the listener engaged without undermining the overall energy level.",
      },
    ],
  },
  {
    slug: "groove-and-rhythm",
    title: "Groove and Rhythm Patterns by Genre",
    dimension: "rhythm",
    readTime: 4,
    description:
      "Your drum pattern is the skeleton your track moves inside. Wrong groove for the genre and the whole track fights itself. Here's what each genre expects.",
    content: [
      {
        type: "paragraph",
        text: "Groove is the feel of the rhythm — the exact placement of each hit relative to the grid, the swing, the velocity variation, and the syncopation. Two tracks at the same BPM can feel completely different because one has a tight quantized grid and one has a looser, swung feel. Matching the groove to the genre is as important as matching the BPM.",
      },
      {
        type: "heading",
        text: "Groove Signatures by Genre",
      },
      {
        type: "list",
        items: [
          "Trap & Hip-Hop: straight grid kick, snare on 3 (not 2 and 4), triplet hi-hat rolls, 808 sub that slides between pitches",
          "House: four-on-the-floor kick, open hi-hat on the off-beat (the 'and' of every beat), clap or snare on 2 and 4",
          "Drum & Bass: kick on 1 and the 'and' of 2, snare on 3, busy amen-style hi-hats with velocity variation",
          "Lo-Fi Hip-Hop: loose quantization (10–20% swing), kick and snare slightly behind the beat, vinyl crackle layer",
          "Future Bass: 4-on-the-floor kick, heavy syncopated snare, sidechain compression making pads pump with the kick",
          "Pop: kick on 1 and 3 (or 1 and 2.5), snare on 2 and 4, 8th-note hi-hats with velocity drops on off-beats",
        ],
      },
      {
        type: "heading",
        text: "Swing and Quantization",
      },
      {
        type: "paragraph",
        text: "Quantizing everything to 100% locks your groove to a mechanical grid. Most genres that feel 'human' or 'loose' use 50–70% swing (where off-beats are pushed slightly later) or have velocity variation (hits are not all the same volume). In your DAW, try applying 10–20% swing to your drum pattern and notice how it changes the feel. Tight electronic genres (techno, EDM) want less swing. Organic or sample-based genres (lo-fi, boom bap) want more.",
      },
      {
        type: "heading",
        text: "Fixing a Rhythm That Isn't Working",
      },
      {
        type: "paragraph",
        text: "If your track's groove feels wrong but you can't pinpoint why, try this: import a drum loop from a reference track into your DAW (just for analysis). Place it alongside your pattern at the same BPM. Listen to both. The differences in kick placement, snare timing, and hi-hat density will be immediately obvious. You're not copying — you're diagnosing. Then make the specific changes your pattern needs.",
      },
    ],
  },
  {
    slug: "writing-melodies",
    title: "Writing Melodies That Stick",
    dimension: "melody",
    readTime: 6,
    description:
      "A melody that stays in the listener's head is the difference between a track people return to and one they forget instantly. These are the principles behind melodies that work.",
    content: [
      {
        type: "paragraph",
        text: "The most memorable melodies in any genre share a set of structural traits — not because there's a formula, but because human auditory memory has predictable preferences. Understanding those preferences lets you write with intention rather than luck.",
      },
      {
        type: "heading",
        text: "The Hook Principle: Repetition With Variation",
      },
      {
        type: "paragraph",
        text: "The brain learns a melody by hearing it repeat. But pure repetition becomes boring after two or three passes. The technique that works across every genre is stating a short phrase (2–4 bars), repeating it with a small variation (a different ending note, a rhythmic shift, a higher register), and then departing from it. The variation proves you heard the original; the departure creates forward momentum.",
      },
      {
        type: "heading",
        text: "Note Choice: In-Scale Is a Starting Point, Not a Rule",
      },
      {
        type: "paragraph",
        text: "Playing only the notes of your key is safe but often bland. The tension and expressiveness in a melody usually come from approach notes (a half-step below a chord tone), passing notes (brief notes between chord tones), or deliberate outside notes that resolve back to the scale. In a C minor track, hitting a D natural (not in the natural minor scale) and resolving it down to C creates tension and release that an all-in-scale melody cannot.",
      },
      {
        type: "heading",
        text: "Rhythmic Identity Matters as Much as Pitch",
      },
      {
        type: "paragraph",
        text: "Hum the chorus of any famous song. Notice that you recognize it from the rhythm of the notes before you consciously register the pitches. A melody with a strong rhythmic identity — syncopation, a signature dotted rhythm, or a distinctive rest placement — is stickier than a melodically interesting line with a bland rhythm. Write your melody rhythm first (tap it out before you find notes) and then find the pitches.",
      },
      {
        type: "heading",
        text: "Contour: Give Your Melody a Shape",
      },
      {
        type: "list",
        items: [
          "Rising contour: climbs in pitch → creates excitement, urgency, builds tension",
          "Falling contour: descends in pitch → creates resolution, sadness, relaxation",
          "Arch contour: rises then falls → the most universally satisfying shape; feels complete",
          "Valley contour: falls then rises → creates yearning; common in emotional pop and R&B",
          "Zigzag contour: alternates up and down → creates unpredictability; common in jazz and complex genres",
        ],
      },
      {
        type: "heading",
        text: "The One-Bar Loop Trap",
      },
      {
        type: "paragraph",
        text: "The fastest way to write a forgettable melody is to build it inside a 1-bar loop. One bar forces you into repetitive, symmetrical patterns. Write your melody across 4 bars minimum so it has room to breathe, develop, and land somewhere. Even if the first 2 bars repeat, bars 3–4 can answer and resolve. That answer-and-response structure is what separates a hook from a riff.",
      },
    ],
  },
  {
    slug: "transition-techniques",
    title: "Transitions: The Glue Between Sections",
    dimension: "transitions",
    readTime: 4,
    description:
      "Abrupt section changes are the most common reason tracks feel amateurish. Transitions are a skill — and a short list of techniques covers 90% of situations.",
    content: [
      {
        type: "paragraph",
        text: "A transition is everything that happens in the 1–4 bars before a section change. Its job is to tell the listener something new is coming while making the arrival feel inevitable rather than sudden. Without transitions, sections sound pasted together. With them, the track feels like one continuous piece of music.",
      },
      {
        type: "heading",
        text: "The Core Transition Toolkit",
      },
      {
        type: "list",
        items: [
          "Snare roll / drum fill: a standard fill or roll in the last 1–2 bars signals the change rhythmically",
          "Riser: a pitched sound that rises in both pitch and volume into the next section — white noise, a reversed cymbal, or a synth sweep",
          "Filter sweep: open or close a low-pass filter over the last 2–4 bars to shift tonal energy",
          "Reverse cymbal: a reversed crash cymbal in the 1 bar before a section lands creates anticipation subconsciously",
          "Vocal or melodic cue: a held note, a spoken word, or a melodic phrase that naturally ends on beat 1 of the new section",
          "Impact hit: a single loud percussive hit on beat 1 of the new section, often with a sub-bass thud, announces the change",
        ],
      },
      {
        type: "heading",
        text: "Matching Transition Intensity to Section Contrast",
      },
      {
        type: "paragraph",
        text: "The bigger the energy difference between two sections, the more transition work you need. Going from a verse (medium energy) to a chorus (high energy) in pop needs a 2-bar build — snare roll plus a riser is usually enough. Going from a breakdown (very low energy) to a drop (maximum energy) in EDM needs the full toolkit: 4 bars of buildup, a filter opening, a riser, a reverse cymbal, a drum roll, and often a 1-bar or 2-bar 'silence' right before the drop to maximize impact.",
      },
      {
        type: "heading",
        text: "The Cut as a Transition",
      },
      {
        type: "paragraph",
        text: "Not every transition needs a riser or fill. A hard cut — removing everything on beat 1 of a new section — is a valid technique when used intentionally and sparingly. One hard cut in a track reads as a bold editorial decision. Three hard cuts in a row reads as an unfinished arrangement. Use silence and abrupt changes as deliberate contrast tools after you've established your transition vocabulary through the rest of the track.",
      },
    ],
  },
];

export function getModuleBySlug(slug: string): LearningModule | undefined {
  return learnModules.find((m) => m.slug === slug);
}
