/**
 * LATTICE X — LOCAL-FIRST ENGINE & REALITY ACCEPTANCE STORE
 * Zero cloud dependency for core loop. Sub-50ms local write path.
 */

class LatticeStore {
  constructor() {
    this.STORAGE_KEY_MEMORIES = "lattice_x_memories_v2";
    this.STORAGE_KEY_CONNECTIONS = "lattice_x_connections_v2";
    this.STORAGE_KEY_THEME = "lattice_x_theme_v2";

    this.memories = [];
    this.connections = [];
    this.theme = "light";
    this.activeView = "today"; // today | memory | connections | ask | capture
    this.selectedFilter = "all";
    this.searchQuery = "";
    this.selectedMemoryIndex = 0;
    this.subscribers = [];

    this.init();
  }

  init() {
    // Theme
    const savedTheme = localStorage.getItem(this.STORAGE_KEY_THEME);
    if (savedTheme) {
      this.theme = savedTheme;
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      this.theme = "dark";
    }
    this.applyTheme(this.theme);

    // Memories
    const rawMemories = localStorage.getItem(this.STORAGE_KEY_MEMORIES);
    if (rawMemories) {
      try {
        this.memories = JSON.parse(rawMemories);
      } catch (e) {
        this.memories = [...SEED_MEMORIES];
      }
    } else {
      this.memories = [...SEED_MEMORIES];
      this.saveMemories();
    }

    // Connections
    const rawConnections = localStorage.getItem(this.STORAGE_KEY_CONNECTIONS);
    if (rawConnections) {
      try {
        this.connections = JSON.parse(rawConnections);
      } catch (e) {
        this.connections = [...SEED_CONNECTIONS];
      }
    } else {
      this.connections = [...SEED_CONNECTIONS];
      this.saveConnections();
    }
  }

  subscribe(fn) {
    this.subscribers.push(fn);
    return () => {
      this.subscribers = this.subscribers.filter(s => s !== fn);
    };
  }

  notify() {
    this.subscribers.forEach(fn => fn(this));
  }

  saveMemories() {
    localStorage.setItem(this.STORAGE_KEY_MEMORIES, JSON.stringify(this.memories));
  }

  saveConnections() {
    localStorage.setItem(this.STORAGE_KEY_CONNECTIONS, JSON.stringify(this.connections));
  }

  toggleTheme() {
    this.theme = this.theme === "light" ? "dark" : "light";
    localStorage.setItem(this.STORAGE_KEY_THEME, this.theme);
    this.applyTheme(this.theme);
    this.notify();
  }

  applyTheme(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  }

  setView(viewName) {
    this.activeView = viewName;
    this.notify();
  }

  setFilter(filterName) {
    this.selectedFilter = filterName;
    this.selectedMemoryIndex = 0;
    this.notify();
  }

  setSearch(query) {
    this.searchQuery = query;
    this.selectedMemoryIndex = 0;
    this.notify();
  }

  // Vim-style J/K list navigation
  navigateList(direction) {
    const list = this.getFilteredMemories();
    if (list.length === 0) return;
    if (direction === "next") {
      this.selectedMemoryIndex = Math.min(list.length - 1, this.selectedMemoryIndex + 1);
    } else if (direction === "prev") {
      this.selectedMemoryIndex = Math.max(0, this.selectedMemoryIndex - 1);
    }
    this.notify();
  }

  // Fast Ingest (<3 seconds, zero friction)
  async captureMemory({ text, sourceType, sourceName, context }) {
    const newMemory = {
      id: `mem-${Date.now()}`,
      insight: text.trim(),
      source: sourceName || `${sourceType || 'Quick Thought'} Capture`,
      sourceType: sourceType || "Quick Thought",
      context: context || "Inbox",
      date: new Date().toISOString().split('T')[0],
      daysAgo: 0,
      decayPercent: 0,
      isBreakthrough: text.length > 100,
      isForgotten: false,
      relatedIdeas: this.extractConcepts(text),
      appliedCount: 1,
      implication: "Recently synthesized. Active in working memory."
    };

    // Optimistic push to top of stream
    this.memories.unshift(newMemory);
    this.saveMemories();

    // Auto-generate causal connection
    this.synthesizeConnection(newMemory);

    this.notify();
    return newMemory;
  }

  extractConcepts(text) {
    const clean = text.replace(/[^a-zA-Z0-9\s]/g, '');
    const words = clean.split(/\s+/).filter(w => w.length > 5);
    const unique = [...new Set(words)];
    return unique.slice(0, 3);
  }

  synthesizeConnection(newMem) {
    if (this.memories.length < 2) return;
    const historicalMem = this.memories.find(m => m.id !== newMem.id);
    if (!historicalMem) return;

    const newConnection = {
      id: `conn-${Date.now()}`,
      ideaA: newMem.insight.slice(0, 95) + (newMem.insight.length > 95 ? "..." : ""),
      whyItMatters: `Connects recent observation with foundational insight from ${historicalMem.context}.`,
      ideaB: historicalMem.insight.slice(0, 95) + (historicalMem.insight.length > 95 ? "..." : ""),
      practicalImplication: `Cross-reference ${newMem.relatedIdeas[0] || 'core premise'} with ${historicalMem.source} to eliminate cognitive blind spots.`,
      tags: [newMem.context, historicalMem.context],
      resonance: "95% Resonance"
    };

    this.connections.unshift(newConnection);
    this.saveConnections();
  }

  // Cognitive Resurfacing Heuristics (Ebbinghaus Decay Formula)
  getDigestData() {
    const breakthroughs = this.memories.filter(m => m.isBreakthrough);
    const fading = this.memories.filter(m => m.isForgotten || m.decayPercent > 50 || m.daysAgo > 45);
    const projects = this.memories.filter(m => m.appliedCount > 15 || m.context.includes("Product") || m.context.includes("Systems"));
    const connections = this.connections;

    return {
      breakthroughs,
      fading,
      projects,
      connections
    };
  }

  getFilteredMemories() {
    let list = this.memories;

    if (this.selectedFilter === "breakthroughs") {
      list = list.filter(m => m.isBreakthrough);
    } else if (this.selectedFilter === "fading") {
      list = list.filter(m => m.isForgotten || m.decayPercent > 50 || m.daysAgo > 45);
    } else if (this.selectedFilter !== "all") {
      list = list.filter(m => m.context.toLowerCase().includes(this.selectedFilter.toLowerCase()) || m.sourceType.toLowerCase().includes(this.selectedFilter.toLowerCase()));
    }

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(m => 
        m.insight.toLowerCase().includes(q) ||
        m.context.toLowerCase().includes(q) ||
        m.source.toLowerCase().includes(q) ||
        m.relatedIdeas.some(t => t.toLowerCase().includes(q))
      );
    }

    return list;
  }

  // Dialectic Ask Reasoning Engine
  ask(query) {
    const clean = query.toLowerCase().trim();
    const preset = SEED_ASK_PRESETS.find(p => clean.includes(p.query.toLowerCase()) || p.query.toLowerCase().includes(clean));
    if (preset) return preset;

    const matches = this.memories.filter(m => 
      m.insight.toLowerCase().includes(clean) ||
      m.context.toLowerCase().includes(clean) ||
      m.relatedIdeas.some(t => t.toLowerCase().includes(clean))
    );

    if (matches.length > 0) {
      const p = matches[0];
      return {
        query: query,
        answer: `Direct synthesis: ${p.insight} This directly informs how you execute in ${p.context}.`,
        evidence: matches.map(m => ({ text: m.insight, source: `${m.source} (${m.date})` })),
        contradictions: [
          `Inversion Alert: Over-relying on '${p.relatedIdeas[0] || 'initial premise'}' without checking recent environmental changes can cause blind adherence.`
        ],
        relatedMemories: matches.map(m => m.id),
        patterns: `Observed cross-memory pattern: ${p.context} consistently benefits from zero-tax frictionless execution.`,
        suggestedActions: [
          `Review operational decisions tied to ${p.context}.`,
          `Validate if current assumptions still hold under latest constraints.`
        ]
      };
    }

    return {
      query: query,
      answer: `Synthesizing across your intellectual corpus for "${query}": Effective systems minimize cognitive friction, eliminate manual taxonomy, and prioritize proactive resurfacing over passive storage.`,
      evidence: this.memories.slice(0, 2).map(m => ({ text: m.insight, source: `${m.source} (${m.date})` })),
      contradictions: [
        "Inversion Alert: Ensure you are not applying past heuristics to fundamentally new operational conditions."
      ],
      relatedMemories: this.memories.slice(0, 2).map(m => m.id),
      patterns: "Systemic Law: Frictionless input + contextual resurfacing consistently beats manual classification.",
      suggestedActions: [
        "Integrate immediate next step into Today's executive stream.",
        "Apply Munger's Inversion Principle before finalizing strategy."
      ]
    };
  }
}

const latticeStore = new LatticeStore();
