export interface ArrangementSection {
  name: string;
  bars: number;
  description: string;
  elements: string[];
}

export interface ReferenceTrack {
  artist: string;
  title: string;
  year: number;
  whyReference: string;
}

export interface Genre {
  slug: string;
  name: string;
  parent: string | null;
  category: string;
  bpmRange: [number, number];
  keySignatures: string[];
  description: string;
  coreInstruments: string[];
  arrangementTemplate: ArrangementSection[];
  energyCurve: number[];
  commonMistakes: string[];
  mustHaveElements: string[];
  referenceTracks: ReferenceTrack[];
  dawTips: Record<string, string[]>;
}

export const GENRES: Genre[] = [
  // ─── ELECTRONIC ───────────────────────────────────────────────────────────
  {
    slug: "deep-house",
    name: "Deep House",
    parent: "house",
    category: "Electronic",
    bpmRange: [118, 125],
    keySignatures: ["Am", "Cm", "Gm", "Fm", "Bbm"],
    description:
      "Deep house is characterized by its smooth, soulful sound, featuring deep bass lines, warm pads, subtle percussion, and occasional vocal elements. Rooted in Chicago and New York house music, it prioritizes groove and atmosphere over aggression.",
    coreInstruments: [
      "Four-on-the-floor kick",
      "Deep sub-bass",
      "Hi-hat with swing",
      "Warm pad",
      "Rhodes/electric piano",
      "Vocal chop or scat",
      "Percussive elements (claps, shakers)",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 8, description: "Filtered pad + soft kick introduction. Sets the mood without revealing all elements.", elements: ["filtered pad", "soft kick", "minimal hi-hat"] },
      { name: "Verse 1", bars: 16, description: "Full groove kicks in. Bass, full drums, Rhodes chord stabs.", elements: ["full kick", "bassline", "hi-hat swing", "Rhodes chords"] },
      { name: "Breakdown", bars: 8, description: "Energy drops, just pad and bass. Allows listener to breathe before next section.", elements: ["pad", "filtered bass", "ambient FX"] },
      { name: "Build", bars: 8, description: "Energy slowly rebuilds. Filter sweeps open, snare roll, more elements return.", elements: ["returning elements", "filter sweep", "snare roll"] },
      { name: "Main Section", bars: 16, description: "Full arrangement with all elements at their peak energy.", elements: ["all elements", "vocal chop", "percussion layers"] },
      { name: "Second Breakdown", bars: 8, description: "A second energy reset, often introducing a new melodic idea.", elements: ["pad variation", "new melodic element"] },
      { name: "Outro", bars: 8, description: "Elements removed one by one. Filter closes, energy fades.", elements: ["filtered elements", "fade out"] },
    ],
    energyCurve: [2, 3, 5, 6, 6, 7, 7, 8, 8, 8, 5, 4, 3, 5, 7, 8, 9, 9, 8, 7, 5, 4, 5, 7, 8, 9, 8, 6, 4, 3],
    commonMistakes: [
      "Making the intro too short — deep house needs time to breathe and set the mood",
      "Forgetting the swing on the hi-hats — straight quantization kills the groove",
      "Using too many melodic layers at once — deep house is about restraint",
      "Bass and kick not locking together — they should breathe as one unit",
      "No filter movement — automation keeps the mix alive and interesting",
    ],
    mustHaveElements: [
      "Four-on-the-floor kick pattern",
      "Swung hi-hats (try triplet or 1/8T swing)",
      "Deep sub-bass that moves in the low end",
      "A warm harmonic element (Rhodes, pad, or chord stab)",
      "At least one filter automation to create movement",
    ],
    referenceTracks: [
      { artist: "Larry Heard", title: "Can You Feel It", year: 1986, whyReference: "The original deep house blueprint — minimal, soulful, and deeply hypnotic." },
      { artist: "Kerri Chandler", title: "Bar A Thym", year: 1994, whyReference: "Perfect example of layered percussion and soulful Rhodes over a deep groove." },
      { artist: "Moodymann", title: "I Can't Kick This Feeling When It Hits", year: 1997, whyReference: "Shows how raw and organic elements can create deep emotional impact." },
    ],
    dawTips: {
      "FL Studio": [
        "Use Fruity Filter on your pad channel — automate the cutoff knob by right-clicking it and selecting 'Create automation clip'",
        "Set your FPC drum machine swing to around 12–18 for that characteristic deep house groove",
        "Layer Sytrus with a slow LFO on the filter for evolving pad textures",
      ],
      "Ableton": [
        "Press A in the arrangement view to enable automation — draw filter sweeps on your pad clips",
        "Use Auto Filter with an LFO set to around 0.2Hz for slow pad filter movement",
        "Groove Pool in the clip view — try the Swing 16ths 62% preset on your drums",
      ],
      "Logic Pro": [
        "Use the Arpeggiator MIDI plug-in to create rolling bass patterns from chord inputs",
        "ES2 synth in 'Pad' mode works excellently for warm deep house textures",
        "Smart Quantize with swing setting at 60–65% for hi-hat groove",
      ],
    },
  },

  {
    slug: "future-bass",
    name: "Future Bass",
    parent: "electronic",
    category: "Electronic",
    bpmRange: [140, 160],
    keySignatures: ["C Major", "G Major", "D Major", "A Major", "F Major"],
    description:
      "Future bass is an emotional, melodic electronic genre characterized by supersaturated saw wave chords, pitched vocal chops, and intense energy builds leading to euphoric drops.",
    coreInstruments: [
      "Supersaw lead (detuned saw waves)",
      "Pitched vocal chops",
      "Pluck synth",
      "Hard-hitting kick",
      "Sub-bass",
      "Airy pads",
      "Hi-hats and claps",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 8, description: "Filtered chords or pluck melody. Establishes the key and emotional tone.", elements: ["filtered supersaw", "pluck melody", "minimal drums"] },
      { name: "Verse", bars: 16, description: "Main melodic idea with light drums and vocal chops. Energy builds gradually.", elements: ["vocal chops", "pad", "half-beat drums", "pluck melody"] },
      { name: "Pre-Drop Buildup", bars: 8, description: "Intense energy build with rising white noise, snare roll, pitch riser. Drop imminent.", elements: ["white noise sweep", "snare roll", "pitch riser", "filter opening"] },
      { name: "Drop 1", bars: 16, description: "Full supersaw chords hit with hard kick and sub. Maximum emotional impact.", elements: ["supersaw chords", "hard kick", "sub bass", "vocal chop stabs"] },
      { name: "Breakdown", bars: 8, description: "Strip to piano or simple pluck melody. Emotional moment before drop 2.", elements: ["piano", "ambient pad", "no drums"] },
      { name: "Build 2", bars: 8, description: "Second buildup, often more intense than the first.", elements: ["white noise sweep", "layered risers", "crowd vocal"] },
      { name: "Drop 2", bars: 16, description: "Drop 2 variation — often adds a new element or changes the vocal chop rhythm.", elements: ["supersaw variation", "new vocal chop pattern", "harder kick"] },
      { name: "Outro", bars: 8, description: "Reverb tails, elements fade out, filter closes.", elements: ["reverb wash", "filter sweep down", "fade"] },
    ],
    energyCurve: [3, 4, 5, 6, 7, 7, 7, 6, 5, 6, 7, 8, 9, 10, 10, 10, 6, 5, 4, 3, 4, 6, 8, 10, 10, 10, 9, 7, 5, 3],
    commonMistakes: [
      "Only one layer on the supersaw — needs at least 6–8 detuned voices for fullness",
      "Vocal chops without pitch quantization — they should lock to the key of the track",
      "Drop has no sub-bass layer — the low end punch is crucial for future bass",
      "Buildup lacks a satisfying riser — the anticipation needs to peak right before the drop",
      "No chord voicing variety — using the same voicing throughout kills emotional movement",
    ],
    mustHaveElements: [
      "Supersaw chords (6+ detuned voices, medium-high cutoff)",
      "Pitched vocal chop arpeggios or stabs",
      "Hard-transient kick with sub-bass (sidechain the bass to the kick)",
      "White noise sweep in the buildup",
      "Pitch riser effect before the drop",
    ],
    referenceTracks: [
      { artist: "Flume", title: "Never Be Like You", year: 2016, whyReference: "Clean future bass arrangement with perfect vocal integration." },
      { artist: "Marshmello", title: "Alone", year: 2016, whyReference: "Textbook future bass structure with highly effective buildup and drop." },
      { artist: "San Holo", title: "Light", year: 2016, whyReference: "Shows how live guitar elements blend with electronic future bass production." },
    ],
    dawTips: {
      "FL Studio": [
        "Use FLEX or Serum to create supersaw patches — layer multiple oscillators and detune by 15–25 cents",
        "For vocal chops: drag audio into FruityLoops, right-click the sample in the playlist and 'Chop at transients', then pitch each slice",
        "Right-click the kick knob to create an automation clip for sidechain-style ducking on your supersaw",
      ],
      "Ableton": [
        "Wavetable synth works great for supersaw — use 3 wavetable oscillators all set to Saw, detune the second ±10 cents and third ±20 cents",
        "For vocal chops: use Sampler with Warp mode on the audio clip, then assign pitches in the MIDI clip",
        "Use Compressor in sidechain mode with the kick as the sidechain source on your bass and supersaw channels",
      ],
      "Logic Pro": [
        "Retro Synth in Analog mode can create good supersaw patches with 8 voices and medium Detune",
        "Use Quick Sampler to instantly chop vocals — drag audio in, press 'Trim' and 'Slice at transients'",
        "Enveloper plugin in 'Compressor' mode works as a sidechain ducking effect",
      ],
    },
  },

  {
    slug: "trap-edm",
    name: "Trap (EDM)",
    parent: "electronic",
    category: "Electronic",
    bpmRange: [130, 165],
    keySignatures: ["Am", "Dm", "Em", "F#m", "Gm"],
    description:
      "EDM trap blends hip-hop trap's hard-hitting 808s and snare rolls with electronic production aesthetics — big synth drops, pitched 808 glides, and intense builds.",
    coreInstruments: [
      "Hard-hitting 808 kick",
      "Snare with heavy reverb",
      "Triplet hi-hat rolls",
      "Bass 808 slides",
      "Lead synth",
      "White noise sweeps",
      "Riser effects",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 8, description: "Minimal beat, sets the dark or aggressive tone.", elements: ["sparse kick", "ambient synth", "subtle hi-hats"] },
      { name: "Verse", bars: 16, description: "Full trap beat with melody. Energy builds progressively.", elements: ["full drums", "808 bass", "triplet hi-hats", "lead melody"] },
      { name: "Buildup", bars: 8, description: "Snare roll intensifies, white noise rises, everything builds to breaking point.", elements: ["snare roll", "white noise sweep", "pitch riser", "filter opening"] },
      { name: "Drop", bars: 16, description: "Heavy 808s and aggressive lead hit. Maximum impact.", elements: ["heavy 808", "hard snare", "lead synth", "bass stabs"] },
      { name: "Break", bars: 8, description: "Energy drops briefly. Sometimes adds a melodic moment.", elements: ["minimal elements", "melodic pad", "no 808"] },
      { name: "Drop 2", bars: 16, description: "Same or harder version of drop 1.", elements: ["full drop elements", "variation"] },
      { name: "Outro", bars: 8, description: "Fade out or hard stop.", elements: ["reverb tail", "fade"] },
    ],
    energyCurve: [3, 4, 6, 7, 7, 8, 8, 7, 7, 8, 9, 10, 10, 10, 10, 10, 5, 4, 4, 5, 7, 9, 10, 10, 10, 10, 8, 6, 4, 2],
    commonMistakes: [
      "808s not tuned to the key of the track — always pitch your 808s",
      "Snare too dry — trap snare needs reverb and sometimes distortion",
      "Hi-hat rolls too mechanical — add velocity variation and slight timing humanization",
      "Drop is too loud without dynamics — the drop hits harder when verse is quieter",
      "Missing the triplet hi-hat pattern — it's the signature element of the genre",
    ],
    mustHaveElements: [
      "808 kick/bass (tuned to key)",
      "Trap snare with reverb",
      "Triplet hi-hat rolls (set grid to 1/12 or 1/24)",
      "White noise sweep in the buildup",
      "Drop with clear sonic contrast from the verse",
    ],
    referenceTracks: [
      { artist: "Baauer", title: "Harlem Shake", year: 2012, whyReference: "The track that brought trap into mainstream electronic music consciousness." },
      { artist: "Jauz", title: "Feel the Volume", year: 2015, whyReference: "Excellent example of EDM trap structure with effective drops." },
    ],
    dawTips: {
      "FL Studio": [
        "Set your Piano Roll grid to 1/12 for triplet hi-hat patterns. Draw hits on the off-beats",
        "Use the 3xOSC or Harmor for detuned bass synths, or load 808 samples into FPC",
        "Pitch 808 samples to your track's key by tuning the channel in the Channel Settings window",
      ],
      "Ableton": [
        "Set the MIDI clip grid to 1/12 or 1/24 for triplet hi-hat patterns",
        "Use Sampler with 808 one-shots — pitch them using the 'Transpose' parameter",
        "Use a Frequency Shifter or vinyl simulation plugin on your snare for that trashy reverb texture",
      ],
    },
  },

  // ─── HIP HOP ────────────────────────────────────────────────────────────────
  {
    slug: "lofi-hip-hop",
    name: "Lo-Fi Hip Hop",
    parent: "hip-hop",
    category: "Hip Hop",
    bpmRange: [70, 90],
    keySignatures: ["Am", "Dm", "Cm", "Gm", "Bm"],
    description:
      "Lo-Fi hip hop is a chilled, nostalgic genre defined by dusty vinyl textures, jazz-influenced chords, mellow melodies, and intentionally imperfect production. It creates a feeling of studying, relaxing, or late-night reflection.",
    coreInstruments: [
      "Boom bap drum kit (with vinyl crackle)",
      "Jazzy chord samples or Rhodes",
      "Melodic bass (walking bass feel)",
      "Simple melody (piano, flute, marimba)",
      "Vinyl crackle/noise texture",
      "Rain or ambient sounds",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 8, description: "Just ambient texture and chords. Sets the vibe immediately.", elements: ["vinyl crackle", "jazz chords", "no drums"] },
      { name: "Main Loop", bars: 16, description: "The core groove. Drums enter, bass fills in, melody over top.", elements: ["boom bap drums", "bass", "chord stabs", "main melody"] },
      { name: "Variation", bars: 16, description: "Subtle variation on the main loop — slightly different melody or percussion element.", elements: ["drum variation", "melody variation", "extra chord layer"] },
      { name: "Bridge", bars: 8, description: "Pull back, often just chords and bass or a brief solo.", elements: ["minimal drums", "chord solo", "ambient texture"] },
      { name: "Return", bars: 16, description: "Main loop returns, feels like coming home.", elements: ["full drums", "full melody", "bass"] },
      { name: "Outro", bars: 8, description: "Elements fade, vinyl crackle returns, gentle ending.", elements: ["fading elements", "vinyl crackle", "fade out"] },
    ],
    energyCurve: [2, 3, 4, 5, 5, 5, 5, 5, 4, 5, 5, 5, 5, 5, 5, 4, 4, 4, 5, 5, 4, 4, 5, 5, 4, 4, 3, 3, 2, 2],
    commonMistakes: [
      "Over-quantizing drums — lo-fi needs slight timing variation for a human feel",
      "Mix is too clean — add vinyl noise, EQ warmth cuts, and light distortion",
      "Drums are too loud and modern-sounding — they should sit back in the mix",
      "No chord movement — even simple 2-bar chord loops need some harmonic color",
      "Missing that 'dusty' high-frequency roll-off — use a warm EQ cut above 12kHz",
    ],
    mustHaveElements: [
      "Vinyl crackle or noise texture layer",
      "Drums with slight swing and velocity variation",
      "Jazz-influenced chords (7th, 9th, or sus chords)",
      "Warm EQ roll-off above 12kHz for that lo-fi texture",
      "A simple, memorable melody line",
    ],
    referenceTracks: [
      { artist: "Nujabes", title: "Feather", year: 2005, whyReference: "The defining reference for jazz-infused lo-fi hip hop — perfect chord selection and atmosphere." },
      { artist: "J Dilla", title: "Donuts (full album)", year: 2006, whyReference: "The gold standard for chopped jazz samples with intentionally off-grid drums." },
    ],
    dawTips: {
      "FL Studio": [
        "Use the FLEX plugin to load lo-fi drum kits, or browse for vintage/boom bap drum packs",
        "Add the Fruity Parametric EQ 2 and cut frequencies above 10–12kHz to simulate vinyl warmth",
        "Right-click your drum notes in the Piano Roll and adjust velocity and note length manually for humanization",
      ],
      "Ableton": [
        "Use Redux plugin (Bit Crusher) with light settings and Vinyl Distortion to add lo-fi texture",
        "Try the 'Groove Pool' presets — Swing 16ths 62% or Shuffle 16ths works well for lo-fi feels",
        "Use Drum Rack with individual pad samples — reduce 'Velocity Sensitivity' slightly and add micro-timing offsets",
      ],
      "Logic Pro": [
        "Use the Bitcrusher plugin with very subtle settings to add warmth and digital grit",
        "Retro Synth in 'Analog' mode makes good warm pad textures for the background layer",
        "Use Vintage Electric Piano (Logic instrument) for authentic Rhodes sounds",
      ],
    },
  },

  {
    slug: "trap",
    name: "Trap",
    parent: "hip-hop",
    category: "Hip Hop",
    bpmRange: [130, 170],
    keySignatures: ["Am", "Gm", "Dm", "F#m", "Cm"],
    description:
      "Southern hip-hop trap is built around hard-hitting 808 bass, triplet hi-hat patterns, heavy reverb snares, and dark or aggressive melodies. It's the dominant hip-hop production style.",
    coreInstruments: [
      "808 kick/bass",
      "Heavy reverb snare",
      "Triplet hi-hats",
      "Melodic synth or bells",
      "Dark piano or strings",
      "FX and riser elements",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 4, description: "Minimal — often just melody or a drum intro.", elements: ["dark melody", "minimal drum pattern"] },
      { name: "Verse Section", bars: 16, description: "Main beat for rap vocals. All elements present but not overwhelming.", elements: ["808", "snare on 2&4", "triplet hi-hats", "melody loops"] },
      { name: "Hook/Chorus", bars: 8, description: "Catchy, slightly different from verse. Melody more prominent.", elements: ["prominent melody", "808 variation", "same drum foundation"] },
      { name: "Bridge", bars: 8, description: "Often stripped back or a different melodic section.", elements: ["variation", "sparse drums"] },
      { name: "Outro", bars: 8, description: "Loop fades or hard cut.", elements: ["fade or hard stop"] },
    ],
    energyCurve: [4, 6, 7, 7, 7, 7, 7, 7, 8, 8, 8, 8, 6, 6, 7, 7, 8, 8, 8, 8, 6, 6, 5, 5, 7, 7, 7, 6, 5, 4],
    commonMistakes: [
      "808 not tuned to the key — always pitch your 808 samples to match the melody",
      "Snare sounds thin without reverb — trap snare needs long reverb tail",
      "Straight hi-hats instead of triplet patterns — this is the most recognizable element",
      "Mix is too loud and clipping — leave headroom for vocal layers",
      "No 808 slide between notes — glide/portamento on 808 is signature",
    ],
    mustHaveElements: [
      "Tuned 808 bass (pitched to track key)",
      "Snare on beats 2 and 4 with reverb",
      "Triplet hi-hat pattern (1/12 grid)",
      "Dark or atmospheric melody",
    ],
    referenceTracks: [
      { artist: "T.I.", title: "What You Know", year: 2006, whyReference: "Classic early trap arrangement showing the verse/hook structure." },
      { artist: "Future", title: "Mask Off", year: 2017, whyReference: "Defines the modern minimalist trap production aesthetic." },
      { artist: "Metro Boomin", title: "Bad and Boujee", year: 2016, whyReference: "Perfect example of 808 melodic arrangement and triplet hi-hat work." },
    ],
    dawTips: {
      "FL Studio": [
        "In the Piano Roll, set the grid to 1/12 for triplet hi-hat patterns. Enable 'snap to grid' and draw hits on every third division",
        "Load 808 samples into the Fruity Sampler and tune them using the 'Tune' knob in Channel Settings",
        "Use Gross Beat plugin for half-time effects and stutter/glitch variations on drops",
      ],
      "Ableton": [
        "Create a MIDI clip, set the grid to 1/12, and draw in hi-hat patterns at every third 1/12 note",
        "Use Sampler instrument for 808s — enable Glide in the Pitch section for 808 slides",
        "Try Beat Repeat plugin with light settings for subtle hi-hat variation",
      ],
    },
  },

  // ─── POP & R&B ──────────────────────────────────────────────────────────────
  {
    slug: "pop",
    name: "Pop",
    parent: null,
    category: "Pop & R&B",
    bpmRange: [100, 130],
    keySignatures: ["C Major", "G Major", "D Major", "A Major", "E Major"],
    description:
      "Modern pop music is built around strong melody-driven hooks, clear verse-chorus structure, and polished production. The priority is always the hook and vocal melody.",
    coreInstruments: [
      "Synth pad or piano",
      "Electronic or acoustic drum kit",
      "Bass synth or bass guitar",
      "Lead synth or guitar",
      "Vocal layers (lead + harmonies)",
      "Strings or brass accent",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 4, description: "Short hook teaser or instrumental intro. Gets to the first verse fast.", elements: ["sparse melody", "rhythm bed"] },
      { name: "Verse 1", bars: 16, description: "Understated production so vocals are clearly heard.", elements: ["minimal chord bed", "kick and snare", "bass"] },
      { name: "Pre-Chorus", bars: 8, description: "Builds energy and expectation toward the chorus.", elements: ["adding elements", "rhythm intensifies", "vocal build"] },
      { name: "Chorus 1", bars: 16, description: "Full arrangement, the hook lands here. Maximum singability.", elements: ["full production", "prominent melody", "harmonies", "big drums"] },
      { name: "Verse 2", bars: 16, description: "Similar to verse 1 but with small variations.", elements: ["slight variation on verse 1"] },
      { name: "Pre-Chorus 2", bars: 8, description: "Same or slightly more intense than pre-chorus 1.", elements: ["pre-chorus elements"] },
      { name: "Chorus 2", bars: 16, description: "Same as chorus 1 — sometimes with added layers.", elements: ["full chorus", "extra layer"] },
      { name: "Bridge", bars: 8, description: "Contrast section — different chord progression, strips back or changes feel.", elements: ["contrasting chords", "different texture"] },
      { name: "Outro Chorus", bars: 16, description: "Final chorus, sometimes with modulation up a half-step.", elements: ["full chorus", "possible key change", "harmonies"] },
    ],
    energyCurve: [3, 4, 5, 6, 5, 5, 5, 5, 6, 7, 8, 9, 9, 9, 8, 7, 5, 5, 5, 5, 6, 7, 9, 9, 9, 8, 5, 5, 6, 9, 9, 8, 7],
    commonMistakes: [
      "Intro too long — pop gets to the first verse within 8–16 bars maximum",
      "Chorus doesn't feel like a payoff — chorus needs more elements than the verse",
      "Missing a pre-chorus build — the tension before the chorus is crucial",
      "Mix is too busy behind vocals — vocals must always be the centerpiece",
      "No memorable hook or melodic earworm — the chorus melody must stick",
    ],
    mustHaveElements: [
      "A clear verse-chorus structure",
      "A memorable hook/melody in the chorus",
      "Pre-chorus to build anticipation",
      "Chorus production that's noticeably fuller than the verse",
      "Vocal harmonies in the chorus",
    ],
    referenceTracks: [
      { artist: "The Weeknd", title: "Blinding Lights", year: 2019, whyReference: "Modern pop arrangement master class — immediate hook, tight verse-chorus." },
      { artist: "Taylor Swift", title: "Anti-Hero", year: 2022, whyReference: "Perfect balance of minimal verse and powerful chorus dynamics." },
    ],
    dawTips: {
      "FL Studio": [
        "Use the Song view to lay out your full arrangement — color-code your sections (verse, chorus, bridge)",
        "Layer Sytrus or 3xOSC pads under everything to create that polished pop sheen",
        "Use Pitcher on your main vocal for subtle pitch correction, and add Harmor harmonies underneath",
      ],
      "Ableton": [
        "Use the Arrangement view for full-song structure — set locators at each section for easy navigation",
        "Reverb and delay sends keep the mix cohesive while keeping individual channels dry",
        "Vocoder or Harmony MIDI effect can stack harmonies quickly",
      ],
      "Logic Pro": [
        "Use Track Alternatives to quickly A/B different arrangements for each section",
        "Pitch correction with Flex Pitch — activate Flex in the Audio Editor and drag notes to correct pitch",
        "Alchemy synth for evolving pad textures underneath everything",
      ],
    },
  },

  // ─── DRUM & BASS ─────────────────────────────────────────────────────────────
  {
    slug: "drum-and-bass",
    name: "Drum & Bass",
    parent: null,
    category: "Electronic",
    bpmRange: [170, 180],
    keySignatures: ["Am", "Cm", "Dm", "Em", "Gm"],
    description:
      "Drum & bass is a high-energy genre defined by fast, complex breakbeat drumming, deep sub-bass, and a relentless forward momentum. The drums are the centerpiece, with bass lines and synths built around them.",
    coreInstruments: [
      "Breakbeat drum loop (Amen, Reese, Think)",
      "Deep reese bass",
      "Sub-bass",
      "Atmospheric pads",
      "Lead synth stabs",
      "Vocal samples",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 8, description: "Often just the breakbeat with minimal elements, or an atmospheric intro.", elements: ["breakbeat", "ambient pad", "bass building in"] },
      { name: "Build", bars: 8, description: "Tension builds before the full drop.", elements: ["intensifying drum pattern", "bass starting to emerge", "rising tension"] },
      { name: "Drop 1", bars: 32, description: "Full DnB energy — complex drums, heavy bass, full arrangement.", elements: ["full breakbeat", "reese bass", "sub bass", "synth stabs"] },
      { name: "Breakdown", bars: 8, description: "Brief rest. Often just pads or an atmospheric section.", elements: ["ambient pad", "no drums or minimal beat"] },
      { name: "Build 2", bars: 8, description: "Second build, often more intense.", elements: ["drum buildup", "bass rising", "tension element"] },
      { name: "Drop 2", bars: 32, description: "Second drop — often a variation on drop 1 or a new direction.", elements: ["full DnB elements", "variation"] },
      { name: "Outro", bars: 8, description: "Fade out or strip back.", elements: ["fade", "reverb"] },
    ],
    energyCurve: [4, 5, 6, 7, 8, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 4, 3, 3, 4, 6, 8, 9, 10, 10, 10, 10, 10, 8, 6],
    commonMistakes: [
      "Breakbeats are too quantized — DnB drums need to breathe and have subtle humanization",
      "Reese bass is too muddy — use sidechain compression with the kick element and add mid-range growl",
      "No sub-bass layer separate from the Reese — sub and mid bass should be separate for clarity",
      "Track isn't long enough — DnB tracks are typically 6–8 minutes for DJ use",
      "Missing the 'liquid' or 'dark' quality of the sub-genre — know your DnB flavor",
    ],
    mustHaveElements: [
      "Breakbeat pattern at ~174 BPM (or genre-specific tempo)",
      "Reese bass (detuned sawtooth bass)",
      "Deep sub-bass (under 80Hz)",
      "Complex drum work between kick and snare fills",
    ],
    referenceTracks: [
      { artist: "LTJ Bukem", title: "Music", year: 1993, whyReference: "The origin of atmospheric drum & bass — still a master class in texture and movement." },
      { artist: "Pendulum", title: "The Island", year: 2010, whyReference: "Shows how DnB can work with rock elements and pop song structure." },
      { artist: "Chase & Status", title: "No Problem", year: 2011, whyReference: "Heavy urban DnB — excellent example of bass and drum interplay." },
    ],
    dawTips: {
      "FL Studio": [
        "Slice your breakbeat in the Piano Roll — drag the audio to the playlist, right-click and 'Slice' to create individual hits",
        "Use the Fruity Peak Controller linked to your kick to sidechain your Reese bass automatically",
        "GROSS Beat plugin for drum roll effects and half-time variations during transitions",
      ],
      "Ableton": [
        "Slice to new MIDI track (right-click audio clip) for instant breakbeat manipulation",
        "Use Glue Compressor on a drum bus with fast attack and slow release for DnB drum punch",
        "Wavetable for Reese bass — set a sawtooth with LFO routed to pitch slightly for that classic growl",
      ],
    },
  },

  // ─── TECHNO ─────────────────────────────────────────────────────────────────
  {
    slug: "techno",
    name: "Techno",
    parent: null,
    category: "Electronic",
    bpmRange: [130, 145],
    keySignatures: ["Am", "Dm", "Em", "Gm", "no-key"],
    description:
      "Techno is a hypnotic, industrial-influenced genre built on a relentless four-on-the-floor kick, dark synthesizers, and repetitive loop-based structure. The goal is a trance-like state through rhythmic repetition and gradual evolution.",
    coreInstruments: [
      "Hard four-on-the-floor kick",
      "Industrial percussion (metallic hats, rim shots)",
      "Dark pad or acid bassline",
      "Modular-style FX and noise",
      "TR-909 or TR-808 style patterns",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 16, description: "Gradual layer introduction — often just the kick for 4–8 bars, then bass.", elements: ["kick only", "bass emerging"] },
      { name: "Build", bars: 16, description: "More elements appear every 4–8 bars, tension builds.", elements: ["adding percussion", "dark synth", "hi-hats"] },
      { name: "Main Section", bars: 32, description: "Full arrangement in constant evolution — subtle filter movements and automation.", elements: ["full groove", "all elements evolving"] },
      { name: "Breakdown", bars: 16, description: "Kick drops out or most elements stripped. Dark atmospheric moment.", elements: ["no kick", "pad wash", "dark FX"] },
      { name: "Re-Build", bars: 16, description: "Elements return one by one back to full energy.", elements: ["elements returning"] },
      { name: "Peak", bars: 32, description: "Maximum energy — all elements at full intensity.", elements: ["full groove", "maximum intensity"] },
      { name: "Outro", bars: 16, description: "Elements strip out gradually, reversal of intro.", elements: ["elements leaving", "just kick", "fade"] },
    ],
    energyCurve: [4, 5, 5, 6, 6, 7, 7, 8, 8, 8, 8, 8, 8, 8, 8, 9, 5, 4, 3, 4, 5, 6, 7, 8, 9, 9, 9, 9, 8, 7],
    commonMistakes: [
      "Kick is too soft or lacks punch — techno kick needs to drive the track forward",
      "Arrangement moves too fast — techno is long-form music, let elements breathe",
      "Over-producing with too many melodic elements — techno is about rhythm and texture, not melody",
      "No automation or movement — every element should subtly evolve throughout",
      "Not long enough — club techno tracks need to be 8–10 minutes minimum",
    ],
    mustHaveElements: [
      "Hard four-on-the-floor kick (with clicky transient)",
      "Closed hi-hat pattern (often 8th or 16th notes)",
      "At least one bass element (often acid or filtered)",
      "Constant automation and subtle evolution of all elements",
    ],
    referenceTracks: [
      { artist: "Derrick May", title: "Strings of Life", year: 1987, whyReference: "The track that defined Detroit techno — pure emotion through mechanical music." },
      { artist: "Surgeon", title: "Force + Form", year: 1999, whyReference: "Hard industrial UK techno, perfect example of kick and percussion interplay." },
    ],
    dawTips: {
      "FL Studio": [
        "Use the Step Sequencer for drum programming — it mimics the TR-909 workflow naturally",
        "Layer 2–3 kick samples (click, body, sub) for a full techno kick sound",
        "Use the Envelope Follower to automate filter cutoffs from your kick for automatic pumping",
      ],
      "Ableton": [
        "Drum Rack is ideal for building techno kits — pitch each drum hit separately",
        "Auto Filter with an LFO and the LFO synced to bars creates perfect slow filter movements",
        "Delay plugin in 'Ping Pong' mode creates great industrial delay FX on percussion",
      ],
    },
  },

  // ─── HOUSE ───────────────────────────────────────────────────────────────────
  {
    slug: "house",
    name: "House",
    parent: null,
    category: "Electronic",
    bpmRange: [120, 130],
    keySignatures: ["Dm", "Am", "Gm", "Cm", "Fm"],
    description:
      "House music originated in Chicago with a four-on-the-floor kick, off-beat hi-hats, basslines, soulful samples, and an uplifting dancefloor energy. It's the foundation of most modern electronic music.",
    coreInstruments: [
      "Four-on-the-floor kick",
      "Off-beat hi-hats",
      "Snare or clap on 2 and 4",
      "Bassline (synth or electric bass)",
      "Piano or organ stab",
      "Vocal sample or hook",
      "Sub-bass",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 16, description: "Kick and hi-hats with filtered music. DJ-friendly intro.", elements: ["kick", "hi-hats", "filtered bass/chords"] },
      { name: "Build", bars: 8, description: "Filter opens, more elements enter. Snare roll at the end.", elements: ["filter opening", "more layers", "snare roll"] },
      { name: "Main Section", bars: 32, description: "Full house groove with all elements.", elements: ["full drums", "bassline", "piano stabs", "vocal", "pad"] },
      { name: "Breakdown", bars: 16, description: "Kick drops, just bass and harmonic elements. The 'emotional' section.", elements: ["no kick", "piano", "vocal", "pad"] },
      { name: "Build 2", bars: 8, description: "Tension builds back to full groove.", elements: ["snare roll", "filter opening", "returning kick"] },
      { name: "Main Section 2", bars: 32, description: "Full groove returns.", elements: ["full groove"] },
      { name: "Outro", bars: 16, description: "Filter closes, elements leave one by one.", elements: ["filtering out", "elements leaving"] },
    ],
    energyCurve: [4, 5, 6, 7, 7, 8, 8, 8, 8, 8, 8, 8, 8, 8, 5, 4, 3, 4, 6, 8, 8, 8, 8, 8, 8, 8, 8, 7, 5, 4],
    commonMistakes: [
      "Kick too clicky — house kick needs weight and a bit of sub",
      "Not enough swing on the hi-hats — add 10–15% swing",
      "Piano stabs are too staccato — house piano stabs should have a slight tail",
      "Bassline not locking with the kick — they should groove together perfectly",
      "Breakdown is too long — keep it under 16 bars or tension is lost",
    ],
    mustHaveElements: [
      "Four-on-the-floor kick (with some warmth in the low-mid)",
      "Off-beat open hi-hat or shaker",
      "Clap or snare on beats 2 and 4",
      "A bassline that breathes and has character",
      "A soulful element (vocal, piano, or organ)",
    ],
    referenceTracks: [
      { artist: "Daft Punk", title: "One More Time", year: 2000, whyReference: "Perfect house structure with memorable vocal hook and irresistible groove." },
      { artist: "Marshall Jefferson", title: "Move Your Body", year: 1986, whyReference: "The first house track with a piano — established house's soulful direction." },
    ],
    dawTips: {
      "FL Studio": [
        "Fruity Parametric EQ 2 — add a high-shelf boost around 10kHz on your master for house 'air'",
        "Set your FLEX or FPC kick to hit on every quarter note — this is the fundamental house pattern",
        "Try the Sytrus preset 'Pluck' for piano stabs — add slight reverb for depth",
      ],
      "Ableton": [
        "Use the Chord MIDI effect + Arpeggiator for quick piano stab variations",
        "Try the 'Compressor' in Glue mode on your drum bus for that punchy house drum sound",
        "Create a sidechain from the kick to your bass using the Compressor — this gives the signature house 'pump'",
      ],
    },
  },

  // ─── AMBIENT ─────────────────────────────────────────────────────────────────
  {
    slug: "ambient",
    name: "Ambient",
    parent: null,
    category: "Electronic",
    bpmRange: [60, 100],
    keySignatures: ["C Major", "G Major", "D Major", "A Minor", "E Minor"],
    description:
      "Ambient music prioritizes atmosphere, texture, and sonic environment over rhythm and melody. It creates immersive spaces meant for background listening, meditation, or emotional transport.",
    coreInstruments: [
      "Long sustained pads",
      "Field recordings",
      "Heavily reverbed melody",
      "Granular textures",
      "Detuned synth drones",
      "Subtle percussion (if any)",
    ],
    arrangementTemplate: [
      { name: "Opening", bars: 16, description: "Introduce the sonic world slowly. Single drone or pad.", elements: ["single drone", "reverb wash"] },
      { name: "Development", bars: 32, description: "Gradually add textures and melodic elements over time.", elements: ["pad layers", "distant melody", "field recording texture"] },
      { name: "Peak", bars: 32, description: "Maximum richness and texture — all elements together.", elements: ["full texture", "multiple layers", "melodic peak"] },
      { name: "Recession", bars: 32, description: "Textures slowly pull back.", elements: ["elements fading", "reverb tails"] },
      { name: "Ending", bars: 16, description: "Return to near-silence — just a drone or reverb tail.", elements: ["single drone", "silence"] },
    ],
    energyCurve: [1, 2, 2, 3, 3, 4, 4, 4, 5, 5, 5, 5, 5, 4, 4, 4, 4, 4, 3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 1, 1],
    commonMistakes: [
      "Moving between sections too quickly — ambient needs time to breathe and evolve",
      "Too many rhythmic elements — ambient should be free from rigid beat structures",
      "Reverb not long enough — a key ambient technique is using long reverb trails (4–8 seconds)",
      "Pads change too abruptly — crossfade between elements over many bars",
      "Mix is too busy — ambient works through subtraction and space",
    ],
    mustHaveElements: [
      "Long reverb (pre-delay 100ms+, decay 4–8 seconds)",
      "Textural layers that evolve slowly",
      "No harsh transients unless intentional",
      "Plenty of space and silence between elements",
    ],
    referenceTracks: [
      { artist: "Brian Eno", title: "Music for Airports", year: 1978, whyReference: "The genre-defining album — pure texture and atmosphere." },
      { artist: "Stars of the Lid", title: "Dungtitled", year: 2001, whyReference: "Orchestral ambient that shows how building and receding creates emotional impact." },
    ],
    dawTips: {
      "FL Studio": [
        "Use the Effector plugin for complex reverb and granular effects on your pads",
        "Layer 3–4 instances of Sytrus with different slow LFO settings for evolving pad textures",
        "Use the Playlist at very slow tempos — 60 BPM with long block lengths works well for ambient",
      ],
      "Ableton": [
        "Convolution Reverb with 'Space' impulse responses creates authentic room textures",
        "Max for Live Granulator works excellently for ambient texture creation",
        "Use 'Follow Actions' in clips for evolving, self-generating ambient textures",
      ],
    },
  },

  // ─── TECH HOUSE ──────────────────────────────────────────────────────────────
  {
    slug: "tech-house",
    name: "Tech House",
    parent: "house",
    category: "Electronic",
    bpmRange: [124, 132],
    keySignatures: ["Am", "Dm", "Gm", "Cm", "no-key"],
    description:
      "Tech house bridges the groove of house music with the minimalism and dark edge of techno. It features punchy, percussive kicks, clicky hi-hat patterns, shuffling basslines, and repetitive but constantly evolving arrangements built for long DJ sets.",
    coreInstruments: [
      "Punchy four-on-the-floor kick",
      "Clicky, shuffled hi-hats",
      "Acid or wobble bassline",
      "Percussive elements (congas, toms, metallic hits)",
      "Short stabs or chord snippets",
      "Vocal sample chops",
      "Sub-bass",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 16, description: "Kick and filtered percussion. DJ-friendly entry with just the groove.", elements: ["kick", "filtered hi-hats", "minimal perc"] },
      { name: "Build", bars: 8, description: "Additional percussion layers enter. Tension builds toward the main groove.", elements: ["clap or rim", "extra perc", "bassline hinting"] },
      { name: "Main Groove", bars: 32, description: "Full tech house groove — bass, all percussion, vocals and stabs layered.", elements: ["full drums", "acid bass", "vocal chop", "stab"] },
      { name: "Breakdown", bars: 8, description: "Kick drops out. Atmospheric moment with bass and hi-hats only.", elements: ["no kick", "bass melody", "filtered hi-hats"] },
      { name: "Re-Entry", bars: 8, description: "Kick returns, percussion builds, tension climbs back to full groove.", elements: ["kick returns", "perc building", "snare roll"] },
      { name: "Main Groove 2", bars: 32, description: "Second full-energy section, often with a new element or vocal variation.", elements: ["full groove", "variation", "added element"] },
      { name: "Outro", bars: 16, description: "Elements strip away, filter closes, DJ-friendly exit.", elements: ["filtering out", "elements leaving"] },
    ],
    energyCurve: [4, 5, 6, 7, 7, 8, 8, 8, 8, 8, 8, 9, 9, 8, 8, 8, 5, 4, 3, 5, 7, 8, 9, 9, 9, 9, 8, 8, 7, 5],
    commonMistakes: [
      "Kick lacks presence — tech house kick needs a sharp click transient plus weight",
      "Hi-hats too straight — add shuffle or swing for groove character",
      "Bassline monotonous — even a simple acid line needs subtle pitch movement",
      "Arrangement too short — tech house tracks should be 6–8 minutes for DJ use",
      "Too many melodic elements — tech house is about groove and texture, not melody",
    ],
    mustHaveElements: [
      "Four-on-the-floor kick with a sharp transient",
      "Shuffled hi-hat pattern (16ths with swing)",
      "A groove-focused bassline (acid, wobble, or rhythmic)",
      "Constant automation on at least one element throughout",
      "DJ-friendly 16-bar intro and outro",
    ],
    referenceTracks: [
      { artist: "Fisher", title: "Losing It", year: 2018, whyReference: "The defining modern tech house track — irresistible groove with a vocal hook." },
      { artist: "Chris Lake", title: "Operator", year: 2016, whyReference: "Perfect example of tech house's tension and groove balance." },
      { artist: "Green Velvet", title: "La La Land", year: 2012, whyReference: "Classic tech house — dark, groovy, and perfectly repetitive." },
    ],
    dawTips: {
      "FL Studio": [
        "In the step sequencer, set the Swing knob to around 12–18 for hi-hat groove — dial it up while listening to find the sweet spot",
        "Layer two kick samples: a short click sample and a punchy body sample. Route them to the same mixer channel",
        "Use the Fruity Peak Controller on your bass filter cutoff linked to the kick for a subtle rhythmic pump",
      ],
      "Ableton": [
        "Groove Pool: try the MPC 60 or Swing 16ths 62% preset on your hi-hats for that shuffled feel",
        "Use the Auto Filter with LFO synced to 1 bar for a slow bassline movement without automating manually",
        "Sidechain your bass to the kick using a Compressor in sidechain mode — set attack around 3ms, release 80ms",
      ],
      "Logic Pro": [
        "Use the Step Sequencer (from Logic 10.5+) for drum programming in a 909-style workflow",
        "ES2 synth in Analog mode can create authentic acid basslines — enable Glide and keep the filter moving",
        "Smart Quantize with light swing (58–62%) keeps drums tight but groovy",
      ],
    },
  },

  // ─── PROGRESSIVE HOUSE ────────────────────────────────────────────────────
  {
    slug: "progressive-house",
    name: "Progressive House",
    parent: "house",
    category: "Electronic",
    bpmRange: [126, 134],
    keySignatures: ["Am", "Dm", "Em", "Gm", "Bm"],
    description:
      "Progressive house builds emotion through long, gradual transitions and evolving layers. It blends the driving four-on-the-floor kick of house with melodic synth work, filtered builds, and euphoric breakdowns — creating a journey-like listening experience.",
    coreInstruments: [
      "Four-on-the-floor kick",
      "Melodic lead synth",
      "Sustained pad or string",
      "Bassline (thick, often filtered)",
      "Pluck or arpeggiated synth",
      "Off-beat open hi-hat",
      "Clap on beats 2 and 4",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 16, description: "Gradual layer introduction, just kick and filtered elements. Sets a long journey ahead.", elements: ["kick", "filtered pad", "subtle hi-hats"] },
      { name: "Build 1", bars: 16, description: "Layers arrive one at a time — bass, then melody, then percussion elements.", elements: ["bass entering", "melody hinting", "percussion building"] },
      { name: "Main Section", bars: 32, description: "Full arrangement in motion, all elements interweaving with constant filter and volume automation.", elements: ["full groove", "lead melody", "bass", "pad", "percussion"] },
      { name: "Breakdown", bars: 16, description: "Kick drops, emotional moment — just pad, melody, and perhaps strings. The 'sky opens' moment.", elements: ["pad", "lead melody", "strings", "no kick"] },
      { name: "Build 2", bars: 16, description: "Longer, more intense rebuild. Filter sweeps, snare rolls, and risers.", elements: ["snare roll", "filter sweep", "riser", "returning kick"] },
      { name: "Climax", bars: 32, description: "Maximum energy with all elements at full intensity and slight variations.", elements: ["full arrangement", "extra layer", "louder pad"] },
      { name: "Outro", bars: 16, description: "Gradual strip-back mirroring the intro for smooth DJ transitions.", elements: ["elements leaving", "filter closing", "kick only"] },
    ],
    energyCurve: [3, 4, 5, 6, 6, 7, 7, 8, 8, 8, 8, 8, 7, 5, 3, 2, 3, 5, 7, 9, 10, 10, 10, 10, 10, 9, 8, 6, 4, 3],
    commonMistakes: [
      "Transitions happen too fast — progressive house is about slow, cinematic builds over 16–32 bars",
      "Breakdown is too short — the emotional payoff needs at least 16 bars of stripped back silence",
      "Melody doesn't develop — the lead melody should evolve and vary through the track",
      "Too many elements at once in the intro — start minimal and layer in slowly",
      "No automation — every element should breathe and evolve throughout",
    ],
    mustHaveElements: [
      "Long, cinematic breakdown (16+ bars) before the climax",
      "Gradual filter automation on at least the pad and bass",
      "A memorable, emotional lead melody",
      "Snare roll and riser before the climax for maximum anticipation",
      "DJ-friendly intro and outro of at least 16 bars each",
    ],
    referenceTracks: [
      { artist: "Eric Prydz", title: "Pjanoo", year: 2008, whyReference: "The definitive progressive house track — minimal, emotional, perfectly built." },
      { artist: "deadmau5", title: "I Remember", year: 2008, whyReference: "Shows how progressive house builds enormous emotional impact through restraint." },
      { artist: "Sasha", title: "Xpander", year: 1999, whyReference: "Classic progressive house — a lesson in gradual tension and melodic development." },
    ],
    dawTips: {
      "FL Studio": [
        "Use automation clips on your pad filter cutoff — draw a slow rise from bar 1 to bar 32 for a long gradual build",
        "Layer Sytrus with slow LFO (rate 0.1–0.2 Hz) on filter for continuously evolving pads",
        "Use the Song View track colours to visualise your arrangement at a glance — colour each section differently",
      ],
      "Ableton": [
        "Set automation points far apart for gentle parameter movements — progressive house hates sudden jumps",
        "Use Reverb's 'Freeze' parameter automation for that instant sky-opening breakdown sound",
        "Arrangement View locators — name each section and use Ctrl+click to jump between them while producing",
      ],
      "Logic Pro": [
        "Use Track Stacks to group your sections — collapse or expand to see the arrangement at macro level",
        "Alchemy synth makes excellent progressive house pads — use the macro knobs for real-time filter automation",
        "Press A to enable automation and draw a long, gentle filter sweep over 32 bars on your main pad",
      ],
    },
  },

  // ─── HARDSTYLE ───────────────────────────────────────────────────────────────
  {
    slug: "hardstyle",
    name: "Hardstyle",
    parent: "electronic",
    category: "Electronic",
    bpmRange: [150, 160],
    keySignatures: ["Am", "Dm", "Em", "Gm", "no-key"],
    description:
      "Hardstyle is a high-energy Dutch electronic genre defined by its distorted, hard-hitting reverse-bass kick, aggressive synth leads, powerful melodies, and anthemic buildups. It blends the intensity of hard trance with the aggression of hardcore.",
    coreInstruments: [
      "Distorted reverse-bass kick",
      "Aggressive lead synth",
      "Euphoric melody or pluck",
      "Snare (often distorted)",
      "Pitch-shifted reverse bass",
      "Riser and impact effects",
      "Vocal sample or hook",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 16, description: "Atmospheric or melodic intro — sets the emotional tone before the kick drops.", elements: ["atmospheric pad", "melody preview", "no kick"] },
      { name: "Kick Introduction", bars: 8, description: "The signature reverse-bass kick drops — crowd goes wild. Just drums and bass.", elements: ["hardstyle kick", "bass hit", "minimal melody"] },
      { name: "Build", bars: 16, description: "Melody builds, synths layer up, tension intensifies toward the drop.", elements: ["building melody", "lead synth", "riser", "kick continues"] },
      { name: "Drop", bars: 32, description: "Full hardstyle energy — kick, lead, melody, and euphoric elements all together.", elements: ["full kick", "lead synth", "melody", "bass hits", "vocal"] },
      { name: "Breakdown", bars: 16, description: "Emotional breakdown — often just melody and pad, no kick.", elements: ["pad", "melodic lead", "no kick", "emotional moment"] },
      { name: "Build 2", bars: 16, description: "Second, often more intense build — crowd anticipation peak.", elements: ["intensifying elements", "layered risers", "snare roll"] },
      { name: "Drop 2", bars: 32, description: "Second drop, often louder or with variation.", elements: ["full drop elements", "variation", "extra layer"] },
      { name: "Outro", bars: 8, description: "Ends with impact or a melodic resolution.", elements: ["ending elements", "impact or fade"] },
    ],
    energyCurve: [2, 3, 5, 6, 7, 8, 9, 10, 10, 10, 10, 10, 10, 10, 10, 9, 4, 3, 2, 3, 5, 7, 9, 10, 10, 10, 10, 10, 9, 8],
    commonMistakes: [
      "Kick lacks the reverse bass — the pitch-shifted reverse bass body is the defining sound of the genre",
      "Melody is too complex — hardstyle melodies are powerful but simple and singable",
      "Drop has no contrast from the build — the drop must feel like a release of tension",
      "Insufficient distortion on the kick — hardstyle kick needs clipping and saturation",
      "Missing the scream synth or aggressor in the drop — it needs raw aggression",
    ],
    mustHaveElements: [
      "Distorted kick with reverse bass pitch-sweep",
      "A powerful, euphoric melody (often anthemic and singable)",
      "Hard-hitting, distorted drop with full synth energy",
      "Clear, impactful breakdown to reset energy before drop 2",
      "A 'scream' or aggressor synth element in the drop",
    ],
    referenceTracks: [
      { artist: "Headhunterz", title: "Jackhammer", year: 2009, whyReference: "Classic hardstyle kick and melodic structure." },
      { artist: "Brennan Heart", title: "Imaginary", year: 2012, whyReference: "Perfect example of euphoric hardstyle melody and drop construction." },
      { artist: "Da Tweekaz", title: "The Final Call", year: 2016, whyReference: "Modern hardstyle with polished production and effective emotional builds." },
    ],
    dawTips: {
      "FL Studio": [
        "To make the classic reverse bass kick: create a sine wave in 3xOSC, automate the pitch from high to low, then reverse the sample in a Sampler and layer it with a click sample",
        "Use Maximus for multi-band distortion on your kick — distort only the low-mids for aggression without muddiness",
        "Layer a 'scream' synth in Sytrus: use FM synthesis with high feedback and distortion for the aggressive lead sound",
      ],
      "Ableton": [
        "Create the reverse bass: draw a short sine wave MIDI note in Wavetable, automate the pitch, bounce to audio, then reverse the clip",
        "Use Saturator with 'Hard Clip' setting on the kick for characteristic hardstyle distortion",
        "Rack multiple Operator synths in parallel for your lead — each with different FM ratios for a layered, aggressive texture",
      ],
      "Logic Pro": [
        "ES2 with FM synthesis is effective for hardstyle lead sounds — push the FM amount high and filter aggressively",
        "Use the Bitcrusher plugin creatively on melodic elements for aggressive texture",
        "Retro Synth can produce good hardstyle pluck sounds — use a short attack and fast decay with high resonance",
      ],
    },
  },

  // ─── DUBSTEP ─────────────────────────────────────────────────────────────────
  {
    slug: "dubstep",
    name: "Dubstep",
    parent: "electronic",
    category: "Electronic",
    bpmRange: [138, 145],
    keySignatures: ["Cm", "Am", "Dm", "Gm", "F#m"],
    description:
      "Dubstep is characterised by its half-time feel, heavy bass wobbles, dark atmospheres, and the explosive energy of its drops. The core tension comes from the space between the kick and snare — and the bass that fills that space.",
    coreInstruments: [
      "Half-time kick (on beats 1 and 3)",
      "Snare on beat 3 (half-time feel)",
      "Wobble bass (LFO-filtered synth)",
      "Lead synth or horn",
      "Sub-bass layer",
      "Rise and impact FX",
      "Metallic percussion",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 8, description: "Dark atmosphere building — often just pads and FX. No beat yet.", elements: ["dark pad", "atmospheric FX", "no drums"] },
      { name: "Verse / Pre-Drop", bars: 16, description: "Half-time beat enters with the bass groove hinting. Tension builds.", elements: ["half-time drums", "bass preview", "dark melody"] },
      { name: "Buildup", bars: 8, description: "White noise sweep, snare roll, bass filter opening — drop incoming.", elements: ["white noise", "snare roll", "filter opening", "riser"] },
      { name: "Drop 1", bars: 16, description: "Full wobble bass hits — maximum energy with complex LFO patterns.", elements: ["wobble bass", "full drum pattern", "sub bass", "synth hits"] },
      { name: "Breakdown", bars: 8, description: "Energy resets — often stripped to a melodic or atmospheric element.", elements: ["pad", "melody", "no bass wobble"] },
      { name: "Build 2", bars: 8, description: "Second, often more intense build — crowd anticipation peaks again.", elements: ["riser", "snare intensifying", "filter sweep"] },
      { name: "Drop 2", bars: 16, description: "Second drop — variation on drop 1, sometimes heavier or with a different bass pattern.", elements: ["wobble bass variation", "harder hits", "extra elements"] },
      { name: "Outro", bars: 8, description: "Elements fade out or cut hard.", elements: ["fade or cut"] },
    ],
    energyCurve: [2, 3, 4, 6, 7, 8, 9, 10, 10, 10, 10, 10, 9, 8, 4, 2, 3, 5, 8, 10, 10, 10, 10, 10, 9, 8, 5, 3, 2, 1],
    commonMistakes: [
      "Kick and snare in 4/4 instead of half-time — the half-time feel is the genre's signature",
      "Wobble bass with no modulation variety — vary the LFO rate within the pattern for interest",
      "Sub-bass and wobble bass in the same frequency — keep sub below 80Hz and wobble in the mids",
      "Drop has no dynamic contrast from the build — the drop should feel like a wall hitting",
      "Missing the 'yoi' or 'wub' sound — the wobble must be aggressive and prominent",
    ],
    mustHaveElements: [
      "Half-time drum pattern (kick on 1 and 3, snare on 3)",
      "Wobble bass with LFO rate automation",
      "Sub-bass layer separate from the wobble",
      "A tension-building pre-drop (white noise + snare roll)",
      "Strong dynamic contrast between verse and drop sections",
    ],
    referenceTracks: [
      { artist: "Skream", title: "Where You Should Be", year: 2007, whyReference: "Original UK dubstep — the blueprint for dark bass and half-time feel." },
      { artist: "Skrillex", title: "Scary Monsters and Nice Sprites", year: 2010, whyReference: "Defined brostep and showed the drop-focused arrangement for mainstream dubstep." },
      { artist: "Excision", title: "X Rated", year: 2013, whyReference: "Heavy dubstep production master class — layered bass and relentless energy." },
    ],
    dawTips: {
      "FL Studio": [
        "Create wobble bass in Sytrus or Harmor: assign an LFO to the filter cutoff. Right-click the LFO rate in the instrument and draw automation to change the wobble speed",
        "Use the Fruity Fast Dist after your bass for that gritty, aggressive dubstep texture",
        "Set your tempo to ~140 BPM but draw your kicks on every 4th beat and snare on the 3rd beat of every 2 bars (half-time feel)",
      ],
      "Ableton": [
        "Create wobble in Wavetable: assign LFO to filter cutoff, automate the LFO rate to change from slow to fast mid-pattern",
        "Use Amp plugin with the 'Warm Tube' setting on bass for added harmonics and grit",
        "Draw MIDI automation for the LFO Rate control inside Wavetable to get the classic dubstep 'yoi' sound",
      ],
      "Logic Pro": [
        "ES2 with a routed LFO to the filter cutoff works well for wobble bass — use the Mod Matrix for this routing",
        "Bitcrusher plugin with medium Bit Depth reduction adds the characteristic digital distortion",
        "Use the Step Editor in Logic MIDI for quick half-time drum pattern programming",
      ],
    },
  },

  // ─── UK GARAGE ───────────────────────────────────────────────────────────────
  {
    slug: "uk-garage",
    name: "UK Garage",
    parent: "electronic",
    category: "Electronic",
    bpmRange: [130, 138],
    keySignatures: ["Dm", "Am", "Cm", "Gm", "Fm"],
    description:
      "UK Garage emerged from London in the late 1990s, combining 2-step drum patterns, pitched vocal samples, soulful bass, and a skippy groove. It laid the foundation for grime, dubstep, and UK bass music.",
    coreInstruments: [
      "2-step drum pattern (off-beat kick and skipping snare)",
      "Pitched vocal chops",
      "Synth bass",
      "Piano or chord stabs",
      "Hi-hats (open and closed)",
      "Sub-bass",
      "Female vocal hook",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 8, description: "Minimal 2-step groove — just drums and bass filtering in.", elements: ["2-step drums", "filtered bass", "minimal hi-hats"] },
      { name: "Verse", bars: 16, description: "Full groove with vocal hook and chord stabs. The UKG feel is established.", elements: ["full 2-step", "bass", "vocal chop", "piano stab"] },
      { name: "Pre-Chorus", bars: 8, description: "Energy builds, more harmonic layers enter.", elements: ["extra stabs", "energy building", "hi-hats intensify"] },
      { name: "Chorus", bars: 16, description: "Maximum energy — full arrangement with main vocal hook prominent.", elements: ["full production", "main vocal", "piano stabs", "bass"] },
      { name: "Verse 2", bars: 16, description: "Return to verse, sometimes with a new element added.", elements: ["verse groove", "variation"] },
      { name: "Chorus 2", bars: 16, description: "Second chorus, often with added harmony or extra layer.", elements: ["full chorus", "extra element"] },
      { name: "Outro", bars: 8, description: "Elements filter out, groove fades.", elements: ["filtering out", "fade"] },
    ],
    energyCurve: [3, 4, 6, 7, 7, 8, 8, 8, 6, 7, 8, 8, 8, 8, 7, 6, 5, 6, 7, 8, 8, 8, 8, 7, 5, 4, 3, 2, 2, 1],
    commonMistakes: [
      "Using a straight 4/4 kick instead of the 2-step pattern — the off-beat kick is everything in UKG",
      "Pitched vocal chops not locked to the track's key — always quantize vocal chop pitches",
      "Groove feels too stiff — UKG needs a slight swing on the hi-hats",
      "Bass lacks the soulful sliding quality — add slight portamento or glide between notes",
      "Missing the piano or chord stab element — it's as iconic as the 2-step beat",
    ],
    mustHaveElements: [
      "2-step drum pattern (kick NOT on every beat — it skips and shuffles)",
      "Pitched vocal chop (single-syllable pitched to the key)",
      "Piano or synth chord stab on the off-beats",
      "Sub-bass with a soulful, sliding quality",
      "Open hi-hat on the off-beat for that characteristic bounce",
    ],
    referenceTracks: [
      { artist: "Craig David", title: "Fill Me In", year: 2000, whyReference: "The crossover UKG anthem — perfect example of 2-step groove and vocal structure." },
      { artist: "MJ Cole", title: "Sincere", year: 2000, whyReference: "Classic UKG production — piano stabs, 2-step drums, and soulful bass." },
      { artist: "Artful Dodger", title: "Re-Rewind", year: 1999, whyReference: "Defines the UKG vocal chop and pitched element approach." },
    ],
    dawTips: {
      "FL Studio": [
        "In the FPC drum machine, place the kick on step 1 and step 9 (off the typical 1 and 3), and the snare on step 5 and step 13 for a basic 2-step pattern",
        "For vocal chops, use Edison to record or import the vocal, slice it, and then pitch each slice in the Piano Roll using the note pitch",
        "Add Fruity Swing to your drum pattern — set it to around 8–12 for the characteristic UKG bounce",
      ],
      "Ableton": [
        "Draw a 2-step kick pattern manually: kick on beats 1 and the 'and' of 2 (not on 3), snare on beat 2 and 4",
        "Use Simpler with a vocal sample — chop transients and pitch individual notes in the MIDI clip for vocal chop effects",
        "Groove Pool: apply 'Swing 16ths 62%' to add that soulful, skippy groove feel",
      ],
      "Logic Pro": [
        "Programme the 2-step pattern in the Step Sequencer — skip the kick from the traditional downbeats",
        "Quick Sampler is ideal for vocal chops — slice at transients and map to keys for easy MIDI programming",
        "Use the Groove Quantize feature in the Piano Roll to add swing to drum patterns",
      ],
    },
  },

  // ─── BOOM BAP ─────────────────────────────────────────────────────────────────
  {
    slug: "boom-bap",
    name: "Boom Bap",
    parent: "hip-hop",
    category: "Hip Hop",
    bpmRange: [85, 100],
    keySignatures: ["Am", "Dm", "Cm", "Gm", "Bm"],
    description:
      "Boom bap is the classic 90s New York hip-hop production style built around hard-hitting sampled drums, jazz and soul sample chops, vinyl texture, and space for rap vocals. The name comes from the onomatopoeia of the kick ('boom') and snare ('bap').",
    coreInstruments: [
      "Sampled boom bap drum break (kick and snare)",
      "Chopped jazz or soul record sample",
      "Bass (often sampled from the same record)",
      "Vinyl crackle/noise",
      "Piano or Rhodes counter-melody",
      "Hi-hats (sampled, often with swing)",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 8, description: "Drum break alone or with a few bars of the sample looping. Sets the vibe.", elements: ["drum break", "vinyl crackle", "sample loop"] },
      { name: "Main Loop", bars: 16, description: "Full beat — drums, sample chop, bass all locked together.", elements: ["full drums", "sample chop", "bass", "hi-hats"] },
      { name: "Hook Section", bars: 8, description: "Slightly different loop for the hook — more space or a different sample element.", elements: ["hook loop", "variation on sample"] },
      { name: "Verse Section", bars: 16, description: "Main beat for rap vocals. Often the same as or similar to the main loop.", elements: ["full beat", "space for vocals"] },
      { name: "Bridge", bars: 8, description: "Strip back or a different sample segment — provides contrast.", elements: ["minimal drums", "different sample", "atmospheric"] },
      { name: "Outro", bars: 8, description: "Loop fades or drums continue under sample fade.", elements: ["fading sample", "drum continuation"] },
    ],
    energyCurve: [4, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 7, 7, 7, 6, 6, 6, 6, 5, 5, 4, 4, 3, 2],
    commonMistakes: [
      "Drums are too quantized — boom bap relies on the human feel of the original break recording",
      "Sample is not chopped — a straight loop without chops sounds lazy; chop and rearrange",
      "Bass doesn't follow the sample's root notes — tune the bass to match the sample's chord changes",
      "Mix is too clean and modern — boom bap needs warmth, vinyl texture, and frequency cuts",
      "Hi-hats have no swing — the off-grid swing of sampled hi-hats is crucial",
    ],
    mustHaveElements: [
      "A sampled or sample-like drum break with natural feel",
      "Chopped and rearranged sample (not a straight loop)",
      "Vinyl crackle or noise texture layer",
      "A bass element locked to the sample's root chord",
      "Swing on drums (not straight quantization)",
    ],
    referenceTracks: [
      { artist: "Notorious B.I.G.", title: "Juicy", year: 1994, whyReference: "The gold standard of boom bap production — sample chopping, groove, and space." },
      { artist: "Gang Starr", title: "Mass Appeal", year: 1994, whyReference: "DJ Premier's boom bap blueprint — chopped horns, hard drums, raw energy." },
      { artist: "Jay-Z", title: "Dead Presidents II", year: 1996, whyReference: "Jazzy Jeff + RZA-influenced boom bap with perfectly chopped sample." },
    ],
    dawTips: {
      "FL Studio": [
        "Import your drum break into Edison, select all, then use 'Detect tempo' for BPM matching, then slice manually",
        "Use the Fruity Sampler to chop your jazz record sample — assign slices to different notes in the Piano Roll",
        "Right-click notes in the Piano Roll to adjust velocity manually on each hit — avoid uniform velocities for a human feel",
      ],
      "Ableton": [
        "Drag your drum break audio into the Arrangement view, Warp it, then 'Slice to new MIDI track' to get each hit on its own pad",
        "Groove Pool: use 'MPC 60 Hihat 62%' or similar vintage swing presets for authentic boom bap feel",
        "Use Redux (Bit Crusher) at very low settings plus EQ Eight with a high-frequency roll-off for vinyl warmth",
      ],
      "Logic Pro": [
        "Use Quick Sampler in Slice mode — import your break, slice at transients, and rearrange in a MIDI region",
        "Apply a warm EQ to your sample with a gentle high-shelf cut above 12kHz to emulate vinyl frequency response",
        "Vintage Electric Piano or Rhodes from Logic's instrument library adds authentic 90s soul flavor",
      ],
    },
  },

  // ─── DRILL ────────────────────────────────────────────────────────────────────
  {
    slug: "drill",
    name: "Drill",
    parent: "hip-hop",
    category: "Hip Hop",
    bpmRange: [138, 146],
    keySignatures: ["Gm", "Am", "Dm", "Cm", "F#m"],
    description:
      "Drill originated in Chicago's South Side and was later evolved into UK Drill. It features sinister, sliding 808 bass lines, dark minor-key melodies, minimal percussion with specific hi-hat patterns, and an overall cold, aggressive atmosphere.",
    coreInstruments: [
      "Sliding 808 bass",
      "Dark piano or bells melody",
      "Kick on the downbeat",
      "Snare with reverb",
      "Hi-hats with specific roll patterns",
      "String stabs or dark chords",
      "FX and impacts",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 4, description: "Dark melody or strings alone. Establishes the menacing mood.", elements: ["dark melody", "strings", "no drums"] },
      { name: "Verse Beat", bars: 16, description: "Full drill beat — 808 slides, melody, and hi-hat patterns for rap vocals.", elements: ["808 slides", "full drums", "dark melody", "hi-hat rolls"] },
      { name: "Hook Beat", bars: 8, description: "Slightly different loop for the hook — often more melodic or with a new element.", elements: ["hook melody variation", "same drums"] },
      { name: "Verse 2 Beat", bars: 16, description: "Same beat as verse 1 or with a subtle variation.", elements: ["verse beat", "variation"] },
      { name: "Bridge/Outro", bars: 8, description: "Beat strips back or melody alone returns. Hard cut or fade.", elements: ["minimal drums", "melody", "fade or cut"] },
    ],
    energyCurve: [3, 5, 7, 7, 7, 7, 7, 7, 8, 8, 8, 8, 7, 7, 7, 7, 8, 8, 8, 8, 7, 7, 6, 5, 4, 4, 3, 3, 2, 1],
    commonMistakes: [
      "808 has no pitch slides — the gliding 808 is the most distinctive element of drill",
      "Melody is too major or happy — drill requires minor key, dark, cold melodies",
      "Hi-hats are too basic — drill has specific roll patterns with velocity variation",
      "Beat is too busy — drill has a cold, sparse quality that gives space for vocals",
      "Not leaving enough headroom for rap vocals — the beat must sit under the voice",
    ],
    mustHaveElements: [
      "Sliding 808 bass (tuned to key, with pitch glide between notes)",
      "Dark, minor-key melody (piano, bells, or strings)",
      "Kick on beat 1 and beat 3 (or slight variations)",
      "Hi-hat roll pattern with velocity drops",
      "Snare on beat 2 and beat 4 with reverb tail",
    ],
    referenceTracks: [
      { artist: "Chief Keef", title: "Love Sosa", year: 2012, whyReference: "The original Chicago drill blueprint — cold atmosphere, minimal beat, 808 slides." },
      { artist: "Unknown T", title: "Homerton B", year: 2019, whyReference: "UK Drill production at its peak — darker melodies and evolved 808 work." },
      { artist: "Pop Smoke", title: "Welcome to the Party", year: 2019, whyReference: "NY Drill — shows the genre's evolution with street anthem energy." },
    ],
    dawTips: {
      "FL Studio": [
        "Load an 808 sample into the Fruity Sampler, enable portamento/glide, then in the Piano Roll enable the 'Porta' (portamento) option on notes — draw slides between notes",
        "Set Piano Roll grid to 1/12 for hi-hat rolls with triplet subdivisions, then draw velocity drops manually on each hit",
        "Use Mixer FX: add a touch of transient shaper on your kick to make it pop through the 808 without distortion",
      ],
      "Ableton": [
        "Use Simpler for your 808 — enable 'Glide' in the instrument and set glide time to 100–200ms for smooth slides",
        "Programme hi-hat rolls by drawing 16th or 32nd note patterns with velocity automation drawn in the automation lane",
        "Use Frequency Shifter plugin on the melody to give it that eerie, slightly detuned drill sound",
      ],
      "Logic Pro": [
        "Use Quick Sampler in Classic mode for your 808 — enable Glide in the Pitch section for smooth slides",
        "Programme the beat in the Step Sequencer, then switch to Piano Roll to fine-tune the hi-hat velocities manually",
        "Space Designer reverb with a short room preset on the snare gives authentic drill snare depth",
      ],
    },
  },

  // ─── PHONK ────────────────────────────────────────────────────────────────────
  {
    slug: "phonk",
    name: "Phonk",
    parent: "hip-hop",
    category: "Hip Hop",
    bpmRange: [130, 160],
    keySignatures: ["Dm", "Am", "Gm", "Cm", "Em"],
    description:
      "Phonk blends 90s Memphis rap's dark, lo-fi aesthetic with modern trap production. It features aggressive 808 slides, chopped vocal samples from vintage Memphis tapes, cowbells, distorted hi-hats, and a raw, underground sound.",
    coreInstruments: [
      "Distorted 808 bass with long slides",
      "Chopped Memphis vocal sample",
      "Cowbell (iconic phonk element)",
      "Dark piano or synth melody",
      "Trap-style drums (triplet hi-hats)",
      "Heavy distortion/saturation",
      "Vinyl crackle or tape noise",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 4, description: "Raw dark melody or sample with no drums. Sets the menacing atmosphere.", elements: ["dark melody", "tape noise", "no drums"] },
      { name: "Main Beat", bars: 16, description: "Full phonk groove — cowbell, 808 slides, distorted drums, chopped vocal.", elements: ["cowbell", "808 slides", "trap drums", "vocal chop", "dark melody"] },
      { name: "Drop / Peak", bars: 16, description: "Maximum energy — 808 more aggressive, distortion cranked.", elements: ["heavier 808", "more distortion", "full energy"] },
      { name: "Breakdown", bars: 8, description: "Brief break with just melody or sample. Resets before the next section.", elements: ["melody only", "minimal drums", "sample"] },
      { name: "Main Beat Return", bars: 16, description: "Full groove returns, sometimes with variation or new element.", elements: ["full beat", "variation"] },
      { name: "Outro", bars: 4, description: "Hard cut or tape-stop effect.", elements: ["cut or fade", "tape effect"] },
    ],
    energyCurve: [3, 5, 7, 8, 8, 8, 9, 9, 9, 9, 10, 10, 8, 5, 3, 4, 7, 8, 9, 9, 9, 8, 7, 6, 5, 4, 3, 2, 1, 1],
    commonMistakes: [
      "Missing the cowbell — it is the single most iconic element that defines phonk",
      "Production too clean — phonk needs tape saturation, vinyl noise, and lo-fi character",
      "808 slides not long enough — the long gliding 808 is central to phonk's aggressive feel",
      "Vocal sample from the wrong era — use Memphis rap samples (DJ Screw era) for authenticity",
      "Not distorted enough — phonk lives in the red; heavy saturation on the mix bus is normal",
    ],
    mustHaveElements: [
      "A cowbell (or similar metallic hit) in the pattern",
      "Aggressive, sliding 808 bass tuned to key",
      "Heavy saturation/distortion on the drums or mix bus",
      "A dark, minor-key melody",
      "Lo-fi tape or vinyl noise texture",
    ],
    referenceTracks: [
      { artist: "DJ Yung Vamp", title: "Evil 1", year: 2019, whyReference: "Modern phonk blueprint — Memphis chops, cowbell, distorted 808." },
      { artist: "Soudiere", title: "Run", year: 2022, whyReference: "Drift phonk subgenre — aggressive 808, high BPM, cowbell-driven energy." },
      { artist: "Three 6 Mafia", title: "Tear Da Club Up", year: 1997, whyReference: "Original Memphis source material that modern phonk samples and draws from." },
    ],
    dawTips: {
      "FL Studio": [
        "Load a cowbell sample into FPC and place it on every quarter note or every 2 beats — this is the phonk rhythm engine",
        "Use Gross Beat plugin's 'Time' section for tape-stop and glitch effects at the end of sections",
        "Apply Maximus on your mix bus with the Low band heavily saturated for that distorted phonk low end",
      ],
      "Ableton": [
        "Place the cowbell using a Drum Rack pad — run it through Saturator with a high Drive amount for that gritty, aggressive tone",
        "Use Looper or Simpler with tape-warp artifacts on vocal samples for the classic Memphis chopped sound",
        "Overdrive plugin on the mix bus or drum bus at 20–40% drive gives the rough phonk character",
      ],
      "Logic Pro": [
        "Use the Drum Machine Designer for your phonk kit — assign the cowbell to a pad and run it through the Bitcrusher",
        "Quick Sampler with a vintage vocal sample in Slice mode, then apply Tape Delay for the Memphis atmosphere",
        "Studio FET Compressor with heavy compression settings adds analogue distortion that phonk thrives on",
      ],
    },
  },

  // ─── INDIE POP ────────────────────────────────────────────────────────────────
  {
    slug: "indie-pop",
    name: "Indie Pop",
    parent: "pop",
    category: "Pop & R&B",
    bpmRange: [100, 130],
    keySignatures: ["G Major", "C Major", "D Major", "A Major", "E Major"],
    description:
      "Indie pop blends the accessibility of pop songwriting with the raw, DIY aesthetic of independent music. It prioritises authentic, guitar-driven or synth-driven arrangements, catchy melodies, and emotional lyrical content over polished commercial production.",
    coreInstruments: [
      "Acoustic or indie electric guitar (jangly or strummed)",
      "Piano or synth pad",
      "Bass guitar",
      "Indie drum kit (often with room reverb)",
      "Lead and harmony vocals",
      "Optional: strings, glockenspiel, or synth lead",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 4, description: "Guitar or piano opens the song — immediate emotional tone.", elements: ["guitar", "minimal drums or no drums", "ambient feel"] },
      { name: "Verse 1", bars: 16, description: "Understated — guitar and light drums support the storytelling vocal.", elements: ["guitar", "light drums", "bass", "vocal"] },
      { name: "Pre-Chorus", bars: 8, description: "Energy lifts slightly, harmonic tension builds toward the chorus.", elements: ["more energy", "harmony vocals building", "fuller drums"] },
      { name: "Chorus 1", bars: 16, description: "Full band sound, hook melody lands — catchy and emotional.", elements: ["full drums", "guitar layers", "harmonies", "bass prominent"] },
      { name: "Verse 2", bars: 16, description: "Similar to verse 1 but with variation in production.", elements: ["verse groove with variation"] },
      { name: "Chorus 2", bars: 16, description: "Same chorus, perhaps with an added guitar or vocal layer.", elements: ["fuller chorus", "extra element"] },
      { name: "Bridge", bars: 8, description: "Different chord progression or texture — emotional contrast.", elements: ["contrasting chords", "stripped or different texture"] },
      { name: "Final Chorus", bars: 16, description: "Biggest, most impactful chorus — often with key change or extra harmonies.", elements: ["full production", "harmonies", "all instruments"] },
      { name: "Outro", bars: 8, description: "Fade out or stripped ending.", elements: ["fading or stripped ending"] },
    ],
    energyCurve: [2, 3, 4, 5, 5, 5, 5, 5, 6, 7, 8, 9, 9, 8, 7, 6, 5, 5, 5, 5, 6, 7, 9, 9, 5, 6, 7, 9, 9, 8],
    commonMistakes: [
      "Production too polished — indie pop benefits from organic, slightly imperfect textures",
      "Verse has the same energy as the chorus — the chorus must feel like a clear lift",
      "Missing the jangly guitar quality — choose single-coil pickups or simulate with EQ (boost upper mids)",
      "Drums sound too electronic — room reverb and natural drum sounds suit the genre better",
      "Forgetting the bridge — indie pop bridges create essential contrast and emotional peak",
    ],
    mustHaveElements: [
      "A guitar or piano-driven verse with space for the vocal",
      "A fuller, more energetic chorus that feels like a satisfying payoff",
      "Harmony vocals in the chorus",
      "A contrasting bridge section",
      "An organic, slightly imperfect texture (light room ambience on drums helps)",
    ],
    referenceTracks: [
      { artist: "Vampire Weekend", title: "A-Punk", year: 2008, whyReference: "Perfect indie pop energy — jangly guitar, propulsive drums, immediate hook." },
      { artist: "Florence + The Machine", title: "Dog Days Are Over", year: 2008, whyReference: "Shows how indie pop can be grand and emotional while staying DIY." },
      { artist: "Alvvays", title: "Archie, Marry Me", year: 2014, whyReference: "Dreamy indie pop with reverb-soaked guitars and irresistible melody." },
    ],
    dawTips: {
      "FL Studio": [
        "Use DirectWave or FLEX acoustic guitar samples — look for 'strummed acoustic' or 'jangly guitar' presets",
        "Add a room reverb on the drum bus (use Fruity Convolver with a small room IR) for an organic live-recording feel",
        "Layer the chorus vocals with two additional takes panned left and right at -30% for natural vocal width",
      ],
      "Ableton": [
        "Use Chorus-Ensemble plugin on clean guitar tones for that shimmery indie pop jangle",
        "Drum bus: add a touch of room reverb (medium room, 1–2s decay) and a Glue Compressor at 4:1 ratio",
        "Manually move some drum hits slightly off-grid (a few ms) in the MIDI clip for a human, live feel",
      ],
      "Logic Pro": [
        "Use the Space Designer reverb with a 'small room' preset on your drum bus for that intimate indie feel",
        "Retro Synth in the 'String' mode makes great indie pop string pad layers for the chorus",
        "Use Vintage Electric Piano for Rhodes-style indie pop chord textures — very common in the genre",
      ],
    },
  },

  // ─── NEO SOUL ─────────────────────────────────────────────────────────────────
  {
    slug: "neo-soul",
    name: "Neo Soul",
    parent: "rnb",
    category: "Pop & R&B",
    bpmRange: [72, 95],
    keySignatures: ["Cm", "Bbm", "Am", "Dm", "Gm"],
    description:
      "Neo soul fuses classic soul and R&B with contemporary hip-hop production, jazz harmonics, and live instrumentation. It values complex chord voicings, organic textures, improvisation-inspired vocal delivery, and a warm, analogue-influenced sound.",
    coreInstruments: [
      "Rhodes electric piano",
      "Live or acoustic drums (with brushes or rim shots)",
      "Bass guitar (fingerstyle or slap)",
      "Lead and harmony vocals",
      "Acoustic or electric guitar",
      "Strings or brass accent",
      "Wurlitzer or organ",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 8, description: "Rhodes or piano chord introduction — establishes the harmonic richness immediately.", elements: ["Rhodes chords", "bass entering", "no drums or brushed drums"] },
      { name: "Verse", bars: 16, description: "Intimate groove — the vocal delivery is conversational and expressive.", elements: ["groove drums", "Rhodes", "bass", "vocal space"] },
      { name: "Pre-Chorus", bars: 8, description: "Harmonic tension builds with chord substitutions.", elements: ["building harmony", "more instruments entering"] },
      { name: "Chorus", bars: 16, description: "Emotional peak — full instrumentation with harmonies and soul phrasing.", elements: ["full band", "harmony vocals", "soaring lead vocal"] },
      { name: "Verse 2", bars: 16, description: "Variation — new melodic counter-line or guitar fill.", elements: ["verse groove", "new counter-line", "guitar fills"] },
      { name: "Chorus 2", bars: 16, description: "Fuller chorus with additional harmonic layers.", elements: ["fuller chorus", "ad-libs beginning"] },
      { name: "Bridge", bars: 8, description: "Key change or rhythmic shift — often the most harmonically interesting section.", elements: ["key change or chord shift", "stripped drums", "vocal improvisation"] },
      { name: "Outro/Vamp", bars: 16, description: "Vocal ad-libs over repeated chord progression — the neo soul 'feel it out' section.", elements: ["chord vamp", "vocal ad-libs", "band improvisation"] },
    ],
    energyCurve: [2, 3, 4, 5, 5, 5, 5, 5, 6, 7, 8, 8, 8, 7, 6, 5, 5, 5, 5, 6, 6, 7, 8, 8, 5, 6, 7, 8, 8, 7],
    commonMistakes: [
      "Chords too simple — neo soul lives in 7ths, 9ths, 11ths, and extended voicings",
      "Production too clean and compressed — some analogue warmth and natural dynamics are essential",
      "Drums too quantized — neo soul needs humanized, swinging groove (either live or programmed loosely)",
      "Missing the harmonic counter-lines — the guitar or keys should have small fills between vocal phrases",
      "Forgetting the vamp section — the end groove/vamp where everything loosens up is central to the genre",
    ],
    mustHaveElements: [
      "Extended chord voicings (7th, 9th, 11th or sus chords)",
      "A warm Rhodes or piano as the harmonic foundation",
      "Organic, swinging drums (not mechanically quantized)",
      "Melodic fills and counter-lines between vocal phrases",
      "A vamp or outro section where the band loosens and plays freely",
    ],
    referenceTracks: [
      { artist: "Erykah Badu", title: "On & On", year: 1997, whyReference: "Neo soul's birth announcement — raw, jazzy, organic and emotionally profound." },
      { artist: "D'Angelo", title: "Untitled (How Does It Feel)", year: 2000, whyReference: "Defines neo soul groove — hypnotic pocket, extended harmony, soulful vocal." },
      { artist: "Lauryn Hill", title: "Ex-Factor", year: 1998, whyReference: "Perfect neo soul songwriting — emotional depth with live-feeling production." },
    ],
    dawTips: {
      "FL Studio": [
        "Use the Vintage Groove pack in FLEX for authentic neo soul drum sounds — set swing to 14–18 for that natural push-pull feel",
        "Layer multiple instances of the Rhodes preset in FLEX — pan one slightly left and one right for stereo width",
        "In the Piano Roll, select your drum notes and press 'Humanize' — this adds subtle velocity and timing variation for a live feel",
      ],
      "Ableton": [
        "Electric (Max for Live instrument) creates authentic Rhodes textures — layer it with a soft pad for warmth",
        "Groove Pool: MPC 60 presets add the vintage swing that neo soul needs on drums and bass",
        "Move bass notes 10–20ms early (before the beat) in the MIDI clip for that 'behind the beat' neo soul feel",
      ],
      "Logic Pro": [
        "Vintage Electric Piano is Logic's built-in Rhodes — it sounds excellent and doesn't need much processing",
        "Use the B3 Organ with draw bars set to a jazz registration for Hammond-style organ pads in the chorus",
        "Drummer track with the 'Brooklyn' kit and Brushes style gives a very authentic neo soul live drum performance",
      ],
    },
  },

  // ─── ROCK ─────────────────────────────────────────────────────────────────────
  {
    slug: "rock",
    name: "Rock",
    parent: null,
    category: "Rock & Alt",
    bpmRange: [100, 140],
    keySignatures: ["E Major", "A Major", "G Major", "D Major", "Em"],
    description:
      "Rock music is defined by its guitar-driven sound, powerful rhythm section, and verse-chorus song structure. From classic rock to modern alternative, the guitar riff is the foundation and the arrangement is built to serve the song and the energy arc.",
    coreInstruments: [
      "Electric guitar (rhythm and lead)",
      "Bass guitar",
      "Drum kit (kick, snare, hi-hat, crash)",
      "Lead vocals",
      "Harmony vocals",
      "Optional: piano, organ, or synth layer",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 4, description: "Guitar riff or drum intro. Establishes energy and feel immediately.", elements: ["guitar riff", "drums entering"] },
      { name: "Verse 1", bars: 16, description: "Rhythm guitar and bass groove with the lead vocal delivering the story.", elements: ["rhythm guitar", "bass", "drums", "vocal"] },
      { name: "Pre-Chorus", bars: 8, description: "Energy builds — often a chord change or rhythmic push toward the chorus.", elements: ["energy building", "chord change", "drums intensify"] },
      { name: "Chorus 1", bars: 16, description: "Full band — loudest, most energetic section. The hook lives here.", elements: ["full band", "crash cymbal hits", "lead guitar layer", "harmonies"] },
      { name: "Verse 2", bars: 16, description: "Back down slightly in energy, new lyrical content.", elements: ["verse groove", "variation"] },
      { name: "Chorus 2", bars: 16, description: "Same chorus, possibly with a new guitar layer.", elements: ["full chorus", "extra guitar"] },
      { name: "Guitar Solo / Bridge", bars: 16, description: "Lead guitar solo or a contrasting bridge section with different chord movement.", elements: ["lead guitar solo", "backing band", "different chords"] },
      { name: "Final Chorus", bars: 16, description: "Big final chorus — often repeated twice or with a key change for maximum impact.", elements: ["biggest chorus", "key change option", "wall of guitars"] },
      { name: "Outro", bars: 8, description: "Riff-based outro or fade.", elements: ["riff", "fade or hard stop"] },
    ],
    energyCurve: [5, 6, 5, 5, 5, 5, 6, 7, 9, 9, 9, 9, 5, 5, 5, 5, 5, 5, 6, 7, 9, 9, 9, 8, 7, 8, 9, 9, 9, 7],
    commonMistakes: [
      "Guitar tone too thin — rock needs a full, slightly overdriven tone with body and presence",
      "Chorus not loud enough — the dynamic jump from verse to chorus is everything in rock",
      "Bass buried in the mix — the bass should lock with the kick and be clearly audible",
      "Drums sound artificial — rock drums need punch, room sound, and natural dynamics",
      "Solo doesn't serve the song — a guitar solo should build the emotional arc, not just show off",
    ],
    mustHaveElements: [
      "A guitar riff that anchors the song identity",
      "A powerful, energetic chorus with noticeably more energy than the verse",
      "A bass line locked to the kick drum",
      "Crash cymbal accents at key moments (chorus entry, beat drops)",
      "A bridge or solo section that contrasts the chorus",
    ],
    referenceTracks: [
      { artist: "AC/DC", title: "Back in Black", year: 1980, whyReference: "The perfect rock arrangement — riff-led, powerful verse-chorus-solo structure." },
      { artist: "Foo Fighters", title: "Everlong", year: 1997, whyReference: "Dynamic verse-chorus contrast with emotional build — a masterclass in rock arrangement." },
      { artist: "The Killers", title: "Mr. Brightside", year: 2003, whyReference: "Shows how indie rock can build relentlessly from intro to climax." },
    ],
    dawTips: {
      "FL Studio": [
        "Record or load guitar DI (direct input) tracks and then apply the Fruity Parametric EQ 2 plus a guitar amp simulation plugin (like LePou or BIAS Amp) for rock tones",
        "Layer two rhythm guitar tracks — one panned hard left, one hard right — this creates the wide rock guitar wall",
        "Use the Transient Processor on your drum bus to tighten the attack of the snare and kick",
      ],
      "Ableton": [
        "Use Amp and Cabinet effect on guitar tracks — start with the 'Rock' preset and adjust the Bass/Mid/Treble",
        "Layer two identical guitar audio clips, pitch one by +5 cents and the other by -5 cents for a wide, thick tone",
        "Drum bus: Glue Compressor at 4:1 with 3ms attack and Drum Bus plugin to add analogue character",
      ],
      "Logic Pro": [
        "Guitar Amp Designer with 'British Invasion' or 'Stadium Builder' preset as a starting point for rock guitar tones",
        "Drummer track with the 'Kyle' rock drummer — switch to 'Kick and Snare Focus' pattern for a powerful rock feel",
        "Use the Stereo Delay in 'Ping Pong' mode on lead guitar for that classic rock solo sound",
      ],
    },
  },

  // ─── AFROBEATS ────────────────────────────────────────────────────────────────
  {
    slug: "afrobeats",
    name: "Afrobeats",
    parent: null,
    category: "World",
    bpmRange: [95, 112],
    keySignatures: ["C Major", "G Major", "F Major", "D Major", "Bb Major"],
    description:
      "Afrobeats (not to be confused with Afrobeat) is a West African popular music genre that blends African rhythms and percussion with contemporary hip-hop, R&B, and electronic production. It's known for its infectious rhythmic feel, melodic hooks, and global crossover appeal.",
    coreInstruments: [
      "African percussion (talking drum, shekere, congas)",
      "Guitar (rhythmic, often palm-muted or picking pattern)",
      "Bass guitar or synth bass",
      "Afro drum pattern (hi-lift and cross-stick combination)",
      "Piano or synth chords",
      "Lead vocals with African melodic phrasing",
      "Brass accents or horn stabs",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 8, description: "Rhythmic percussion and bass establish the groove. Often just the rhythm section.", elements: ["percussion pattern", "bass", "sparse guitar"] },
      { name: "Verse", bars: 16, description: "Full groove with melodic vocal and all instruments in the pocket.", elements: ["full drums", "guitar pattern", "bass groove", "vocal", "keyboard"] },
      { name: "Pre-Chorus", bars: 8, description: "Energy increases, vocal phrase builds toward the hook.", elements: ["building elements", "backing vocals entering"] },
      { name: "Chorus", bars: 16, description: "Main hook — the melody that gets into your head immediately. Call and response vocals.", elements: ["full production", "main hook", "call and response", "horn stabs"] },
      { name: "Verse 2", bars: 16, description: "Continuation of the groove with new lyrical content.", elements: ["verse groove", "variation"] },
      { name: "Chorus 2", bars: 16, description: "Same chorus with potential added harmony or percussion.", elements: ["full chorus", "extra backing"] },
      { name: "Outro / Fade", bars: 16, description: "Groove continues, vocal ad-libs and call-response, gentle fade.", elements: ["groove vamp", "ad-libs", "fade"] },
    ],
    energyCurve: [4, 5, 6, 7, 7, 7, 7, 7, 6, 7, 8, 8, 8, 8, 7, 7, 6, 7, 7, 7, 7, 7, 8, 8, 8, 7, 7, 7, 6, 5],
    commonMistakes: [
      "Groove is too Western — Afrobeats has a specific rhythmic emphasis that sits differently from 4/4 Western pop",
      "Missing the guitar picking pattern — the rhythmic guitar is as important as the drums",
      "Percussion not loud enough in the mix — African percussion should be present and driving",
      "Melody too predictable — Afrobeats melodies often have unexpected phrasing and microtonal inflections",
      "Production too heavy or electronic — Afrobeats benefits from organic, warm sounds even when electronic",
    ],
    mustHaveElements: [
      "A distinctive rhythmic percussion element (talking drum, shekere, or conga-style pattern)",
      "A melodic hook that's impossible to get out of your head",
      "Guitar playing a rhythmic picking or strumming pattern (not just chords)",
      "A bass line that locks with the drums and has melodic movement",
      "Call and response vocal structure in the chorus or hook",
    ],
    referenceTracks: [
      { artist: "Burna Boy", title: "On the Low", year: 2018, whyReference: "Modern Afrobeats arrangement with infectious groove and global appeal." },
      { artist: "Wizkid", title: "Essence", year: 2020, whyReference: "Defines contemporary Afrobeats — minimal, hypnotic, and irresistibly groovy." },
      { artist: "Davido", title: "Fall", year: 2017, whyReference: "Crossover Afrobeats hit — shows how the genre structure works for international audiences." },
    ],
    dawTips: {
      "FL Studio": [
        "Start your drum pattern by emphasising the 'and' of beat 2 with a cross-stick or rim — this off-beat emphasis is characteristic of Afrobeats",
        "Use FLEX to find African percussion presets, or load conga and shekere samples into FPC for authentic rhythmic texture",
        "Programme your guitar part in the Piano Roll using a nylon guitar or clean electric guitar preset with a staccato playing style",
      ],
      "Ableton": [
        "Use a percussion Drum Rack with authentic African percussion samples — search for 'congas', 'shekere', or 'talking drum'",
        "Apply the Groove Pool's 'Push Shuffle' preset lightly to your percussion for natural timing variation",
        "Use Echo plugin set to dotted 8th note for guitar parts — it adds rhythmic depth typical of Afrobeats production",
      ],
      "Logic Pro": [
        "World Pack instruments in Logic include authentic African percussion — use the 'World Percussion' patch for variety",
        "Drummer track: choose a percussion-based groove and customise to emphasise off-beat accents",
        "Use the Arpeggiator MIDI effect on your keyboard to create the rapid picking feel of Afrobeats guitar",
      ],
    },
  },

  // ─── REGGAETON ───────────────────────────────────────────────────────────────
  {
    slug: "reggaeton",
    name: "Reggaeton",
    parent: null,
    category: "World",
    bpmRange: [88, 100],
    keySignatures: ["Dm", "Am", "Gm", "Cm", "Fm"],
    description:
      "Reggaeton originated in Puerto Rico, blending Jamaican dancehall rhythms with Latin American and hip-hop influences. Its defining element is the Dembow rhythm — a pattern that drives the genre's infectious, dance-focused energy.",
    coreInstruments: [
      "Dembow drum pattern (kick and syncopated snare/rim)",
      "Sub-bass or bass synth",
      "Synth pad or chord stabs",
      "Lead vocals (Spanish lyrics typical)",
      "Perreo percussion (shakers, congas)",
      "808-style bass hits",
      "Reggae-influenced guitar or synth chops",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 8, description: "Dembow pattern establishes the groove immediately — minimal elements over the beat.", elements: ["dembow kick", "bass", "minimal percussion"] },
      { name: "Verse", bars: 16, description: "Full reggaeton groove with vocal riding the dembow rhythm.", elements: ["full dembow", "bass", "synth chords", "vocal"] },
      { name: "Pre-Hook", bars: 8, description: "Energy builds toward the hook — chord change or production lift.", elements: ["building energy", "more percussion", "vocal energy rising"] },
      { name: "Hook / Chorus", bars: 16, description: "Catchy hook — maximum energy and the most memorable section.", elements: ["full production", "main hook vocal", "maximum groove"] },
      { name: "Verse 2", bars: 16, description: "New verse content with same or slightly varied beat.", elements: ["verse groove", "new vocal content"] },
      { name: "Hook 2", bars: 16, description: "Same hook with potential extra layer or variation.", elements: ["full hook", "extra element"] },
      { name: "Bridge / Breakdown", bars: 8, description: "Brief contrast — sometimes just dembow drums or a spoken section.", elements: ["minimal elements", "dembow only", "build"] },
      { name: "Final Hook", bars: 16, description: "Full energy final hook with ad-libs.", elements: ["maximum energy", "ad-libs", "full groove"] },
      { name: "Outro", bars: 8, description: "Groove continues then fades.", elements: ["groove", "fade"] },
    ],
    energyCurve: [5, 6, 7, 8, 8, 8, 8, 8, 7, 8, 9, 9, 9, 9, 8, 7, 7, 8, 8, 8, 8, 9, 9, 9, 6, 5, 7, 9, 9, 8],
    commonMistakes: [
      "Dembow pattern is off — the syncopated rim/snare hit on the 'and' of beat 2 is non-negotiable",
      "BPM too fast or too slow — reggaeton sits firmly at 88–100 BPM; deviating changes the feel entirely",
      "Missing the sub-bass — reggaeton needs deep sub frequencies under the dembow kick",
      "Production too minimal — modern reggaeton is full and polished, not sparse",
      "No hook catchiness — the hook must be immediate and singable, even without understanding Spanish",
    ],
    mustHaveElements: [
      "The Dembow rhythm pattern (kick on 1, snare/rim on the 'and' of 2 and beat 3)",
      "A driving sub-bass or 808 bass",
      "A melodic, catchy hook vocal",
      "Synth pads or chord stabs providing harmonic foundation",
      "Perreo-style shakers or percussion sitting behind the dembow",
    ],
    referenceTracks: [
      { artist: "Daddy Yankee", title: "Gasolina", year: 2004, whyReference: "The track that put reggaeton on the global map — pure dembow energy." },
      { artist: "Bad Bunny", title: "Sí Veo a Tu Mamá", year: 2020, whyReference: "Modern reggaeton production — shows the evolution from classic to contemporary." },
      { artist: "J Balvin", title: "Mi Gente", year: 2017, whyReference: "Crossover reggaeton with global appeal and clean, modern production." },
    ],
    dawTips: {
      "FL Studio": [
        "Programme the Dembow: in the step sequencer, place the kick on beat 1. Add the snare/clap on step 5 (the 'and' of beat 2) and step 7 (beat 3). This creates the dembow syncopation",
        "Use 3xOSC or a sub-bass preset in the Fruity Sampler to create the rolling sub bass line",
        "Layer two instances of the same clap sample in the dembow pattern — slightly detuned and delayed by 10ms for thickness",
      ],
      "Ableton": [
        "Draw the dembow in the MIDI clip: kick on beats 1 and 2 (light), snare on the 'and' of 2 and beat 3 — the pattern is what makes it reggaeton",
        "Use Operator with a sine wave oscillator for the sub bass — keep it below 80Hz and sidechain it lightly to the kick",
        "Compressor in sidechain mode on the full mix with the kick as source adds the signature reggaeton pump",
      ],
      "Logic Pro": [
        "Use the Step Sequencer to programme the dembow — watch tutorials on 'dembow rhythm' for the exact pattern placement",
        "Retro Synth in Analog mode with a pure sine wave creates an effective sub bass for reggaeton",
        "Use Space Designer with a short plate reverb on your snare/clap for that characteristic reggaeton snare shimmer",
      ],
    },
  },

  // ─── R&B ────────────────────────────────────────────────────────────────────
  {
    slug: "rnb",
    name: "R&B",
    parent: null,
    category: "Pop & R&B",
    bpmRange: [80, 105],
    keySignatures: ["Dm", "Am", "Gm", "Cm", "Bbm"],
    description:
      "R&B (Rhythm and Blues) is a groove-centered genre with soulful harmonies, lush production, and vocal-focused arrangements. Modern R&B blends electronic and organic sounds with emotional lyrical delivery.",
    coreInstruments: [
      "Soul-influenced drums (often with brushed snare feel)",
      "Rhodes electric piano",
      "Bass guitar or synth bass",
      "Pad/string harmony",
      "Lead and harmony vocals",
      "Guitar (rhythm or melodic)",
    ],
    arrangementTemplate: [
      { name: "Intro", bars: 8, description: "Set the mood — often just chords and bass, or a piano lick.", elements: ["Rhodes", "bass", "minimal drums"] },
      { name: "Verse", bars: 16, description: "Understated groove supporting vocals. Not too busy.", elements: ["full groove", "bass groove", "Rhodes chords", "vocal space"] },
      { name: "Pre-Chorus", bars: 8, description: "Tension builds toward the chorus.", elements: ["building energy", "more harmonic layers"] },
      { name: "Chorus", bars: 16, description: "Soulful hook with full harmonies and groove.", elements: ["full production", "vocal harmonies", "full drums"] },
      { name: "Verse 2", bars: 16, description: "Variation on verse 1.", elements: ["groove variation"] },
      { name: "Chorus 2", bars: 16, description: "Repeat chorus with added layers.", elements: ["extra harmonies", "instrumental counterpoint"] },
      { name: "Bridge", bars: 8, description: "Emotional peak or musical contrast.", elements: ["stripped back or key change"] },
      { name: "Outro/Vamp", bars: 16, description: "Repeated chorus with ad-libs or fade.", elements: ["chorus loop", "vocal ad-libs", "fade"] },
    ],
    energyCurve: [3, 4, 5, 5, 5, 5, 5, 5, 6, 7, 8, 8, 8, 8, 7, 6, 5, 5, 5, 5, 6, 7, 8, 8, 8, 7, 6, 7, 8, 7, 7, 6],
    commonMistakes: [
      "Production too busy — R&B vocals need space; don't fill every frequency",
      "Groove too rigid — R&B needs swing and soul, not mechanical quantization",
      "Lacking harmonic complexity — use 7th and 9th chords for that soulful sound",
      "Bass and drums not locking — the pocket (groove relationship) is everything in R&B",
      "Forgetting the melodic counter-lines — small guitar riffs or piano fills between vocal phrases",
    ],
    mustHaveElements: [
      "A soulful chord progression (7ths, 9ths, and sus chords)",
      "Groove and pocket between bass and drums",
      "Vocal harmonies on the chorus",
      "A warm, soulful tone (Rhodes, warm pads)",
    ],
    referenceTracks: [
      { artist: "Frank Ocean", title: "Thinking Bout You", year: 2012, whyReference: "Modern R&B master class — minimal, emotional, vocal-centered production." },
      { artist: "SZA", title: "Good Days", year: 2020, whyReference: "Complex layered R&B with interesting production choices and vocal layering." },
    ],
    dawTips: {
      "FL Studio": [
        "Use Vintage Groove from FLEX for vintage R&B feel or load Rhodes samples into FPC",
        "Add slight swing (around 12%) to your drum pattern using the 'Swing' knob in the Piano Roll",
        "Layer 3–4 vocal harmony takes using FL Studio's mixer and pan them across the stereo field",
      ],
      "Ableton": [
        "Groove Pool with 'MPC 60 16 Pad 90% Swing' for that soulful R&B groove feel",
        "Use the Chord MIDI effect to add harmonies to your Rhodes or piano in real time",
        "Electric plugin (from Max for Live) can create authentic Rhodes textures",
      ],
    },
  },
];

// Helper to group genres by category
export function getGenresByCategory(): Record<string, Genre[]> {
  const grouped: Record<string, Genre[]> = {};
  GENRES.forEach((genre) => {
    if (!grouped[genre.category]) grouped[genre.category] = [];
    grouped[genre.category].push(genre);
  });
  return grouped;
}

// Helper to find a genre by slug
export function getGenreBySlug(slug: string): Genre | undefined {
  return GENRES.find((g) => g.slug === slug);
}

// Free tier accessible slugs — 5 genres for free users
export const FREE_ACCESSIBLE_GENRES = [
  "house",
  "trap",
  "pop",
  "lofi-hip-hop",
  "ambient",
];
