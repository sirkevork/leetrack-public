export type BlogCategory =
  | "Production Tips"
  | "Genre Guides"
  | "Finishing Strategies"
  | "Workflow";

export type ContentBlock =
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "callout"; text: string }
  | { type: "cta"; text: string; link: string; linkText: string };

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  category: BlogCategory;
  tags: string[];
  content: ContentBlock[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "why-you-have-100-unfinished-tracks",
    title: "Why You Have 100+ Unfinished Tracks (And What to Do About It)",
    excerpt:
      "It's not a talent problem. It's not a gear problem. Here's the real reason most producers never finish their tracks — and the mindset shift that changes everything.",
    date: "2026-02-28",
    readTime: "6 min read",
    category: "Finishing Strategies",
    tags: ["mindset", "productivity", "finishing"],
    content: [
      {
        type: "p",
        text: "Open your project folder. Count how many tracks are in there. If you're like most bedroom producers, it's somewhere between 40 and 200. And most of them stop somewhere around the 8-bar mark.",
      },
      {
        type: "p",
        text: "You're not lazy. You're not talentless. You might even be a genuinely great producer. But something keeps happening between 'this sounds incredible' and 'this is a finished track.' Let's talk about what that something actually is.",
      },
      {
        type: "h2",
        text: "The Real Culprit: Arrangement Anxiety",
      },
      {
        type: "p",
        text: "Most producers hit a wall at the same place: after the first drop or chorus. You've built something that sounds undeniably good. You loop it. You sit in it. You tweak the synth a bit. You adjust the sidechain. Then you loop it some more. And then you save the project and open a new one.",
      },
      {
        type: "p",
        text: "This isn't procrastination. It's arrangement anxiety — the fear of making a wrong decision about what comes next. The loop sounds perfect. The moment you try to build around it, it might not sound perfect anymore. So you never build around it.",
      },
      {
        type: "callout",
        text: "The loop sounds perfect. The moment you try to build around it, it might not sound perfect anymore. So you never build around it.",
      },
      {
        type: "h2",
        text: "The Five Forces That Kill Tracks",
      },
      {
        type: "ol",
        items: [
          "Perfectionism paralysis — endless tweaking of the existing 8 bars instead of writing new ones",
          "No creative direction — you have a vibe but no idea what sections come next or how long they should be",
          "Mixing too early — spending hours on EQ and compression before the arrangement even exists",
          "Decision fatigue — too many preset options, too many sound choices, no clear path forward",
          "Loss of initial vision — coming back to a WIP three weeks later with no memory of what you were going for",
        ],
      },
      {
        type: "h2",
        text: "The Mindset Shift That Actually Works",
      },
      {
        type: "p",
        text: "The most productive producers treat finishing a track like building a house — not decorating a room. You frame the walls before you choose the paint. The arrangement comes before the mix. The structure comes before the sound design details.",
      },
      {
        type: "p",
        text: "This means accepting one uncomfortable truth: your first version of every section will sound rough. The transition from your verse to your chorus will be abrupt. The breakdown will feel empty. The outro won't be interesting. And that's fine — because all of those problems have known, learnable solutions.",
      },
      {
        type: "h3",
        text: "The 'Good Enough' Gate",
      },
      {
        type: "p",
        text: "Before you move from one section to the next, ask a simple question: is this section doing its job? Not 'is this perfect?' Not 'do I love every sound?' Just: does the intro set the mood? Does the build create tension? Does the drop release it?",
      },
      {
        type: "p",
        text: "If the answer is yes, move on. The sound design polish comes after the architecture exists.",
      },
      {
        type: "h2",
        text: "A Practical System for Finishing",
      },
      {
        type: "ol",
        items: [
          "Start every session by writing down the goal: 'Today I will finish the arrangement skeleton — no mixing.' One goal. Write it down.",
          "Use a genre template as a scaffolding. Most genres have conventional section arrangements. Don't reinvent the wheel — use the template as a starting point and diverge intentionally.",
          "Set a timer. Forty-five minutes on arrangement. When the timer goes off, you move to the next section regardless of how satisfied you are.",
          "Treat your first arrangement pass as a rough draft. Like writing, the first draft is not the final draft. Finish the draft, then revise.",
          "Re-upload to Leetrack between sessions. Getting objective feedback on what's missing or underdeveloped prevents you from staring at the same loop for hours.",
        ],
      },
      {
        type: "h2",
        text: "The Finish Line Is Closer Than It Feels",
      },
      {
        type: "p",
        text: "Here's something most producers don't realize: a 'finished' track doesn't mean every element is perfect. It means the arrangement is complete, the energy arc works, the sections transition, and it tells a musical story from start to end. That's it. Everything else is polish.",
      },
      {
        type: "p",
        text: "The gap between your 8-bar loop and a finished track is smaller than you think. Most of the time it's one breakdown, one second drop, and a proper outro. That's maybe two or three hours of focused work.",
      },
      {
        type: "cta",
        text: "Want to know exactly what your specific track needs to get to finished?",
        link: "/login",
        linkText: "Get section-by-section coaching on your track",
      },
    ],
  },

  {
    slug: "how-to-finish-a-track-in-one-session",
    title: "How to Finish a Track in One Session: The 2-Hour Challenge",
    excerpt:
      "A brutal but effective production challenge: lock yourself to a 2-hour session and finish a track from scratch. Here's the exact method and why constraints are the best creativity tool.",
    date: "2026-03-01",
    readTime: "7 min read",
    category: "Workflow",
    tags: ["challenge", "workflow", "productivity", "speed"],
    content: [
      {
        type: "p",
        text: "Most producers think more time equals better music. The 2-Hour Challenge proves the opposite. Constraints don't limit creativity — they force it. Here's how to use a hard time limit to actually finish something.",
      },
      {
        type: "h2",
        text: "Why 2 Hours?",
      },
      {
        type: "p",
        text: "Two hours is long enough to build something substantial and short enough to prevent perfectionism from creeping in. You'll be forced to make decisions quickly, commit to sounds, and move forward rather than backwards.",
      },
      {
        type: "p",
        text: "This isn't about making your best track ever. It's about completing the skill of finishing — which is a muscle that needs to be trained separately from the skill of sound design or mixing.",
      },
      {
        type: "h2",
        text: "The Rules",
      },
      {
        type: "ol",
        items: [
          "Timer starts when you open the DAW. It stops when you export a finished track.",
          "Maximum 5 instruments total (kick, bass, lead, pad, percussion). No exceptions.",
          "No mixing — just arrangement and composition. Volume faders and basic panning only.",
          "Every section must be represented: intro, verse/main, build, drop/chorus, breakdown, outro.",
          "Export happens at the 2-hour mark no matter what. Unfinished transitions included.",
        ],
      },
      {
        type: "h2",
        text: "The Breakdown: 120 Minutes",
      },
      {
        type: "h3",
        text: "0:00–0:20 — Core Idea",
      },
      {
        type: "p",
        text: "Your only job in the first 20 minutes is to lock in the core loop. Choose a key, a tempo, a genre. Build 8 bars that sound undeniably right. This is your drop or chorus — the highest-energy part. Everything else will be built around it.",
      },
      {
        type: "h3",
        text: "0:20–0:45 — Skeleton the Arrangement",
      },
      {
        type: "p",
        text: "Open your DAW's arrangement view. Create empty sections: intro (8 bars), verse (16), build (8), drop (16), breakdown (8), drop 2 (16), outro (8). That's 80 bars. Don't add anything yet — just name the sections and block out the space.",
      },
      {
        type: "h3",
        text: "0:45–1:30 — Fill the Sections",
      },
      {
        type: "p",
        text: "Copy your core loop into all sections. Then subtractive arrange: remove elements from the intro and verse, add tension to the build, strip the breakdown, make drop 2 slightly different from drop 1. You're removing and rearranging, not creating new parts.",
      },
      {
        type: "h3",
        text: "1:30–1:55 — Transitions",
      },
      {
        type: "p",
        text: "Add one transition element per section change. A snare roll, a filter sweep, a white noise riser, a reversed cymbal. Four bars per transition. This is what makes the arrangement feel connected rather than assembled.",
      },
      {
        type: "h3",
        text: "1:55–2:00 — Export",
      },
      {
        type: "p",
        text: "Bounce it. Don't listen back critically. You're done. The track exists in the world. That's the goal.",
      },
      {
        type: "h2",
        text: "What You'll Learn From This",
      },
      {
        type: "p",
        text: "After doing this challenge even twice, you'll realize something important: most of what you do in a normal production session is procrastination dressed up as perfectionism. The 2-Hour Challenge strips all of that away and shows you what finishing actually requires.",
      },
      {
        type: "ul",
        items: [
          "You'll learn that arrangement decisions can be made in 30 seconds when the pressure is on",
          "You'll prove to yourself that 5 instruments is more than enough",
          "You'll discover that the parts of your track that felt incomplete weren't missing better sounds — they were missing commitment",
          "You'll train the mental muscle of moving forward even when things aren't perfect",
        ],
      },
      {
        type: "callout",
        text: "Do this challenge once a week for a month. By the end you'll have 4 finished tracks and a completely different relationship with the arrangement stage.",
      },
      {
        type: "h2",
        text: "Taking It Further",
      },
      {
        type: "p",
        text: "Once you've finished the challenge track, upload it to Leetrack. Even rough, 2-hour tracks benefit from coaching feedback. You'll get a completion score, section-by-section notes, and a concrete list of what would make it stronger — which becomes the revision plan for session two.",
      },
      {
        type: "cta",
        text: "Upload your 2-hour challenge track and find out exactly what it needs.",
        link: "/login",
        linkText: "Start a coaching session",
      },
    ],
  },

  {
    slug: "understanding-energy-flow-why-your-drops-dont-hit",
    title: "Understanding Energy Flow: Why Your Drops Don't Hit Hard Enough",
    excerpt:
      "The most common reason a drop feels underwhelming isn't the drop itself — it's everything that comes before it. A guide to energy flow, tension, and the art of the payoff.",
    date: "2026-03-03",
    readTime: "8 min read",
    category: "Production Tips",
    tags: ["arrangement", "energy", "drops", "builds"],
    content: [
      {
        type: "p",
        text: "You've spent hours on your drop. The synths are massive. The kick hits hard. The sidechain is perfect. But when you play it for someone, it doesn't hit the way it does in your head. They nod politely. You die a little inside. What went wrong?",
      },
      {
        type: "p",
        text: "Almost certainly, the problem isn't the drop. The problem is the journey to the drop.",
      },
      {
        type: "h2",
        text: "Energy Is Relative",
      },
      {
        type: "p",
        text: "A drop is only as powerful as the contrast that precedes it. If your track is at 80% energy for three minutes and then goes to 100%, the jump feels like 20%. If your track drops to 10% energy in the breakdown and then jumps to 100%, that same drop feels like 90%.",
      },
      {
        type: "p",
        text: "This is why the breakdown is the most important section in your track. Not the drop — the breakdown. The breakdown creates the tension that the drop resolves.",
      },
      {
        type: "callout",
        text: "A drop is only as powerful as the contrast that precedes it. The breakdown creates the tension. The drop releases it.",
      },
      {
        type: "h2",
        text: "Mapping Your Energy Curve",
      },
      {
        type: "p",
        text: "Think of your track's energy as a curve over time. Every section has an energy level: how many elements are playing, how dense the rhythm is, how loud the mix is, how much harmonic complexity there is.",
      },
      {
        type: "p",
        text: "A well-constructed track in most electronic genres looks something like this:",
      },
      {
        type: "ul",
        items: [
          "Intro: 20–30% (minimal, sets the mood, withholds elements)",
          "Verse: 50–60% (groove established, most elements in, not at peak)",
          "Build: 60–80% (energy rising, tension building, filter sweeps, snare rolls)",
          "Drop: 90–100% (maximum energy, everything hits, release)",
          "Breakdown: 10–20% (strip everything, create space, introduce a new element slowly)",
          "Build 2: 60–80% (same as before but the listener knows what's coming — anticipation is higher)",
          "Drop 2: 90–100% (same or higher than drop 1, often a new layer added)",
          "Outro: 30–10% (gradual removal, let the energy fade naturally)",
        ],
      },
      {
        type: "h2",
        text: "Common Energy Curve Mistakes",
      },
      {
        type: "h3",
        text: "1. The Flat Middle",
      },
      {
        type: "p",
        text: "Your intro, verse, and build are all at roughly the same energy level. The track goes from flat to drop with no ramp-up. The listener isn't prepared for the drop — they haven't been primed to want it.",
      },
      {
        type: "p",
        text: "Fix: Your build needs to actively remove the kick and bass while everything else gets louder and more intense. The absence of bass creates desire for the bass. The silence makes the drop feel massive.",
      },
      {
        type: "h3",
        text: "2. The Early Peak",
      },
      {
        type: "p",
        text: "Your first drop hits hard, but by the time you get to the second drop, the listener is already accustomed to that energy level. The second drop doesn't feel bigger — it feels the same.",
      },
      {
        type: "p",
        text: "Fix: Make your second drop different. Add a new layer (vocal chop, additional synth, new drum element). Drop the key a half-step. Add a new rhythmic element. The second drop should feel like a step up from the first, not a repeat.",
      },
      {
        type: "h3",
        text: "3. The Non-Breakdown",
      },
      {
        type: "p",
        text: "You have a 'breakdown' that's just the drop with the kick removed. That's not a breakdown — that's still your drop with a missing kick. A real breakdown should feel like a completely different world from the drop.",
      },
      {
        type: "p",
        text: "Fix: Strip to one or two elements. Pad + piano. Vocal + reverb. Atmospheric texture. Let the listener breathe and miss the energy. Introduce one new melodic element that wasn't in the drop to create freshness.",
      },
      {
        type: "h2",
        text: "Practical Techniques for Better Energy Transitions",
      },
      {
        type: "ul",
        items: [
          "Filter sweeps into builds: automate a high-pass filter on your whole mix from 20Hz to 500Hz over the last 4 bars before your drop",
          "Snare rolls: 1/4 → 1/8 → 1/16 → 1/32 in the last 2 bars of your build creates exponential tension",
          "White noise riser: a pitched-up white noise sample panned wide that rises in pitch and volume into the drop",
          "Silence: literally remove everything for 1 beat before the drop. That single beat of silence will make the drop land harder than any limiter",
          "Low-end removal: cut your bass and kick in the last 4 bars of the build. Return them with maximum impact on the drop",
        ],
      },
      {
        type: "h2",
        text: "Using Leetrack's Energy Curve Analysis",
      },
      {
        type: "p",
        text: "Leetrack analyzes the energy curve of your track and compares it to the typical energy curve for your genre. If your breakdown isn't low enough, or your build doesn't peak before the drop, the coaching feedback will identify it specifically — with timestamped notes and DAW-specific instructions for fixing it.",
      },
      {
        type: "cta",
        text: "Upload your track and see your energy curve compared to your genre's reference shape.",
        link: "/login",
        linkText: "Analyze your track's energy flow",
      },
    ],
  },

  {
    slug: "10-transition-techniques-every-producer-should-know",
    title: "10 Transition Techniques Every Producer Should Know",
    excerpt:
      "Transitions make or break a track. The difference between an amateur arrangement and a professional one is almost always in how the sections connect. Here are 10 techniques that work in every genre.",
    date: "2026-03-04",
    readTime: "9 min read",
    category: "Production Tips",
    tags: ["transitions", "arrangement", "techniques", "advanced"],
    content: [
      {
        type: "p",
        text: "Every genre has its own conventions. Every producer has their own sound. But there's one thing that separates polished, professional arrangements from amateur ones regardless of genre: transitions. The moment a section ends and the next one begins is the most technically demanding moment in any track.",
      },
      {
        type: "p",
        text: "Here are 10 transition techniques that work across genres, with notes on how to implement them in any DAW.",
      },
      {
        type: "h2",
        text: "1. The Snare Roll",
      },
      {
        type: "p",
        text: "The oldest trick in the book — and still the most reliable. A snare roll accelerates from quarter notes to 32nd notes over the last 2–4 bars of a section, building tension before a drop or chorus. The key is velocity automation: each hit should be slightly louder than the last.",
      },
      {
        type: "p",
        text: "In FL Studio: draw the roll in the piano roll, then right-click → select all → scale velocities from 60 to 127. In Ableton: use the velocity envelope in the clip to ramp velocities upward.",
      },
      {
        type: "h2",
        text: "2. The White Noise Riser",
      },
      {
        type: "p",
        text: "A pitched-up white noise sample (or synthesized noise) that rises in pitch and volume over 4–8 bars, then cuts out right before the drop. Often panned wide and run through a short reverb for space.",
      },
      {
        type: "p",
        text: "The cut-out is critical: the riser should stop 1/16 or 1/8 before the drop, creating a moment of silence that makes the drop land harder.",
      },
      {
        type: "h2",
        text: "3. The Low-End Buildup",
      },
      {
        type: "p",
        text: "Remove the kick and bass in the last 4–8 bars before your drop. When they come back, they'll feel twice as powerful. The listener's brain registers the absence and then gets rewarded with the return.",
      },
      {
        type: "h2",
        text: "4. The Filter Sweep",
      },
      {
        type: "p",
        text: "Automate a low-pass filter on your full mix (or a bus containing most elements) to close from 20kHz to 200Hz over 4–8 bars, then snap open at the drop. This creates a 'pulling toward' sensation that builds anticipation.",
      },
      {
        type: "p",
        text: "The reverse — a high-pass sweep that removes the low end before a drop — is equally effective in different contexts.",
      },
      {
        type: "h2",
        text: "5. The Reversed Cymbal",
      },
      {
        type: "p",
        text: "Take a crash cymbal sample, reverse it, and position it so the peak of the reversed crash lands exactly on beat 1 of the new section. The reverse cymbal creates a 'pulling forward' sensation that makes the transition feel inevitable.",
      },
      {
        type: "h2",
        text: "6. The Drop-Out",
      },
      {
        type: "p",
        text: "Remove everything — all instruments, all drums — for exactly one beat (or one bar) before a drop. Full silence. The drop that follows will feel 3x harder than if you went directly into it.",
      },
      {
        type: "callout",
        text: "One beat of silence before a drop is worth more than any amount of sound design. Silence is the most powerful transition tool.",
      },
      {
        type: "h2",
        text: "7. The Uplifter",
      },
      {
        type: "p",
        text: "A melodic element (synth, sample, or processed vocal) that rises in pitch over 2–4 bars. Unlike a noise riser, an uplifter is pitched and melodic, adding harmonic tension on top of the rhythmic tension.",
      },
      {
        type: "h2",
        text: "8. The Pitch Bend",
      },
      {
        type: "p",
        text: "Automate the pitch on a key element (often the main synth or bass) to bend down or up into the transition point. Downward pitch bends into a breakdown feel heavy and dramatic. Upward pitch bends into a drop feel energetic and exciting.",
      },
      {
        type: "h2",
        text: "9. The Stutter Edit",
      },
      {
        type: "p",
        text: "Repeat the last note or hit of a section in rapid succession (1/8, 1/16, 1/32) right before the new section begins. Creates the sense that the track is 'stuttering' in anticipation. Works especially well into drops in trap and future bass.",
      },
      {
        type: "h2",
        text: "10. The Melodic Callback",
      },
      {
        type: "p",
        text: "Introduce a short melodic phrase (2–4 bars) at the end of one section that reappears at the beginning of the next. This creates musical continuity between sections rather than a hard cut. The second section feels like a response to the first.",
      },
      {
        type: "h2",
        text: "Combining Techniques",
      },
      {
        type: "p",
        text: "The most powerful transitions combine two or three of these techniques simultaneously. A classic build-to-drop might include: low-end removal (bars 1–4), snare roll (bars 3–4), white noise riser (bars 1–4), filter sweep (bars 3–4), one beat of silence (beat 1 of bar 4), then drop. That's five techniques working together to create a single moment of maximum impact.",
      },
      {
        type: "cta",
        text: "Leetrack's Arrangement Coach identifies weak transitions in your track and suggests the right technique for your genre.",
        link: "/login",
        linkText: "Get transition coaching for your track",
      },
    ],
  },
];

export function getPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function getPostsByCategory(category: BlogCategory): BlogPost[] {
  return BLOG_POSTS.filter((p) => p.category === category);
}

export const BLOG_CATEGORIES: BlogCategory[] = [
  "Production Tips",
  "Genre Guides",
  "Finishing Strategies",
  "Workflow",
];
