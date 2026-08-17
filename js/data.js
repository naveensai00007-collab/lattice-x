/**
 * LATTICE X — INTELLECTUAL CORPUS & REALITY ACCEPTANCE SEED
 * High-density mental models, cognitive science papers, and founder decision heuristics.
 */

const SEED_MEMORIES = [
  {
    id: "mem-01",
    insight: "The Collector's Fallacy: Saving an article or note produces a transient illusion of learning. Without proactive contextual resurfacing, 85% of retained insights decay within 14 days.",
    source: "Andy Matuschak / Cognitive Ingest",
    sourceType: "Quick Thought",
    context: "Cognitive Science",
    date: "2026-03-12",
    daysAgo: 158,
    decayPercent: 78,
    isForgotten: true,
    isBreakthrough: false,
    relatedIdeas: ["Spaced Retrieval", "Decay Function", "Working Memory"],
    appliedCount: 24,
    implication: "Never force manual filing. Automatically calculate temporal decay and resurface before memory extinction."
  },
  {
    id: "mem-02",
    insight: "Information retrieval without contextual triggers is dead weight. Software must evolve from passive indexing ('What do you want to search for?') to proactive situational delivery.",
    source: "Cognitive Ergonomics Quarterly",
    sourceType: "Link",
    context: "Product Philosophy",
    date: "2026-06-20",
    daysAgo: 58,
    decayPercent: 42,
    isForgotten: false,
    isBreakthrough: true,
    relatedIdeas: ["Situational Context", "Passive vs Active", "Proactive Delivery"],
    appliedCount: 31,
    implication: "Deliver insights directly into the user's morning briefing based on active project state."
  },
  {
    id: "mem-03",
    insight: "Working memory is hard-capped at 4 chunks (Cowan / Miller's Law). Any interface that presents complex sidebars, uncurated databases, or graph spaghetti induces immediate executive fatigue.",
    source: "Miller & Cowan Working Memory Lab",
    sourceType: "Screenshot",
    context: "Design Systems",
    date: "2026-05-14",
    daysAgo: 95,
    decayPercent: 64,
    isForgotten: true,
    isBreakthrough: false,
    relatedIdeas: ["Cognitive Load Theory", "Visual Quietness", "4pt Grid"],
    appliedCount: 17,
    implication: "Restrict information hierarchy strictly to 5 top-level areas and a 6-step typographic scale."
  },
  {
    id: "mem-04",
    insight: "Inversion Principle in Executive Decisions: Surfacing contradictory evidence from past journals is 10x more valuable than confirming current intuition.",
    source: "Charlie Munger / Dialectic Reasoning",
    sourceType: "Voice Note",
    context: "Decision Science",
    date: "2026-07-30",
    daysAgo: 18,
    decayPercent: 12,
    isForgotten: false,
    isBreakthrough: true,
    relatedIdeas: ["Inversion", "Counter-Perspectives", "Confirmation Bias"],
    appliedCount: 19,
    implication: "The Ask view must always dedicate a primary section to evidence that contradicts the user's premise."
  },
  {
    id: "mem-05",
    insight: "Local-First Zero-Latency UI (<100ms): Any capture flow requiring network spinners or folder selection causes a 40% abandonment rate in the prefrontal cortex.",
    source: "Martin Kleppmann / Local-First Systems",
    sourceType: "Link",
    context: "Technical Architecture",
    date: "2026-08-02",
    daysAgo: 15,
    decayPercent: 8,
    isForgotten: false,
    isBreakthrough: false,
    relatedIdeas: ["Zero-Tax Capture", "IndexedDB", "CRDTs"],
    appliedCount: 42,
    implication: "All capture writes commit synchronously to local state in under 50ms before background enrichment."
  },
  {
    id: "mem-06",
    insight: "Categorization is cognitive debt. People abandon filing systems because taxonomy requires upfront effort with zero immediate payoff.",
    source: "Clay Shirky / Ontology Is Overrated",
    sourceType: "Quick Thought",
    context: "Zero-Folder Thesis",
    date: "2026-02-04",
    daysAgo: 194,
    decayPercent: 88,
    isForgotten: true,
    isBreakthrough: false,
    relatedIdeas: ["Emergent Semantics", "Zero Taxonomy", "Chronological Stream"],
    appliedCount: 38,
    implication: "Forbid manual folder creation. Let semantic proximity cluster thoughts organically."
  }
];

const SEED_CONNECTIONS = [
  {
    id: "conn-01",
    ideaA: "The Collector's Fallacy: Storing notes creates an illusion of competence while recall drops 85%.",
    whyItMatters: "Traditional note apps optimize for collection velocity, creating an ever-expanding graveyard of forgotten files.",
    ideaB: "Ebbinghaus Resurfacing: Proactively surfacing fading memories right before extinction.",
    practicalImplication: "Lattice OS calculates temporal decay curves and surfaces 3 forgotten insights every morning, eliminating the need to remember keywords.",
    tags: ["Cognitive Science", "Product Architecture"],
    resonance: "99% Resonance"
  },
  {
    id: "conn-02",
    ideaA: "Local-First Synchronous Capture (<50ms)",
    whyItMatters: "Any spinner or category prompt above 300ms interrupts the prefrontal cortex capture loop.",
    ideaB: "Apple Notes Simplicity & Kindle Caliber",
    practicalImplication: "Global hotkey (Cmd+N) brings up a single auto-focused field with zero mandatory metadata.",
    tags: ["Ergonomics", "Engineering"],
    resonance: "96% Resonance"
  },
  {
    id: "conn-03",
    ideaA: "Charlie Munger's Mental Model of Inversion",
    whyItMatters: "Decision-makers naturally search for evidence supporting their initial intuition, leading to blind spots.",
    ideaB: "Ask Engine Contradiction Detection",
    practicalImplication: "Query results highlight historical counter-evidence extracted from the user's past journal.",
    tags: ["Decision Science", "Reasoning"],
    resonance: "98% Resonance"
  }
];

const SEED_ASK_PRESETS = [
  {
    query: "Why do traditional note-taking apps fail long term?",
    answer: "Traditional note-taking apps fail because they optimize for storage (filing/folders) rather than contextual retrieval and application. Users experience the Collector's Fallacy—saving feels like learning—until the filing tax exceeds motivation.",
    evidence: [
      { text: "Recall drops 85% within 14 days without active contextual synthesis.", source: "Note-Taking Fallacy (Andy Matuschak)" },
      { text: "Categorization is cognitive debt with zero immediate return.", source: "Ontology Is Overrated (Clay Shirky)" }
    ],
    contradictions: [
      "Inversion Alert: Structured relational databases work well for rigid operational workflows, but collapse when applied to freeform creative thought."
    ],
    relatedMemories: ["mem-01", "mem-06"],
    patterns: "Storage vs Application tension; High upfront taxonomy cost leads to system abandonment within 90 days.",
    suggestedActions: [
      "Audit capture channels to ensure zero mandatory metadata fields.",
      "Calibrate proactive resurfacing interval to 7-day and 60-day cognitive decay nodes."
    ]
  },
  {
    query: "How should Lattice handle cognitive capture under 3 seconds?",
    answer: "Eliminate all mandatory taxonomy (folders, tags, projects) at capture time. Use a single unified input modal with local-first optimistic persistence, dispatching embeddings and entity extraction to background workers.",
    evidence: [
      { text: "Local-first CRDT architectures eliminate latency anxiety; capture feel must be <50ms.", source: "Martin Kleppmann Paper" },
      { text: "Visual and cognitive noise degrades prefrontal working memory from 4 chunks down to 2.", source: "Miller's Law Study" }
    ],
    contradictions: [
      "Inversion Alert: Complete absence of structure can feel chaotic if background synthesis fails to cluster related ideas coherently."
    ],
    relatedMemories: ["mem-03", "mem-05"],
    patterns: "Zero-latency write paths decouple capture speed from background semantic enrichment.",
    suggestedActions: [
      "Implement keyboard shortcut Cmd+N / global hotkey with instant auto-focus.",
      "Stream voice capture with client-side VAD (Voice Activity Detection)."
    ]
  }
];
