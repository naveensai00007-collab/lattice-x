/**
 * LATTICE X — INTERACTION ENGINE & CONTROLLER
 * Zero Emojis • System SVGs • Explicit States (Empty, Loading, Error, Populated)
 */

document.addEventListener("DOMContentLoaded", () => {
  const appContainer = document.getElementById("app-main-content");
  const navButtons = document.querySelectorAll("[data-nav-view]");
  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  const captureTriggerBtn = document.getElementById("quick-capture-btn");
  const captureModal = document.getElementById("capture-modal");
  const shortcutsModal = document.getElementById("shortcuts-modal");
  const toastNotice = document.getElementById("toast-notice");
  const toastMessage = document.getElementById("toast-message");

  let currentUIState = "standard"; // standard | empty | loading | error
  let isRecording = false;

  // View Routing
  function renderView() {
    const view = latticeStore.activeView;

    navButtons.forEach(btn => {
      if (btn.getAttribute("data-nav-view") === view) {
        btn.classList.add("active");
        btn.setAttribute("aria-current", "page");
      } else {
        btn.classList.remove("active");
        btn.removeAttribute("aria-current");
      }
    });

    if (currentUIState === "loading") {
      renderLoadingState();
      return;
    }

    if (currentUIState === "error") {
      renderErrorState();
      return;
    }

    switch (view) {
      case "today":
        renderTodayView();
        break;
      case "memory":
        renderMemoryView();
        break;
      case "connections":
        renderConnectionsView();
        break;
      case "ask":
        renderAskView();
        break;
      default:
        renderTodayView();
    }
  }

  // State Switcher Bar Component (For Reviewers & Hiring Managers)
  function renderStateControlBar() {
    return `
      <div class="state-control-bar" role="toolbar" aria-label="UI State Simulation">
        <span class="text-caption">System State:</span>
        <div class="state-buttons">
          <button class="state-btn ${currentUIState === 'standard' ? 'active' : ''}" onclick="window.LatticeApp.setUIState('standard')">Populated</button>
          <button class="state-btn ${currentUIState === 'empty' ? 'active' : ''}" onclick="window.LatticeApp.setUIState('empty')">Empty</button>
          <button class="state-btn ${currentUIState === 'loading' ? 'active' : ''}" onclick="window.LatticeApp.setUIState('loading')">Loading</button>
          <button class="state-btn ${currentUIState === 'error' ? 'active' : ''}" onclick="window.LatticeApp.setUIState('error')">Error</button>
        </div>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // 1. TODAY VIEW (Morning Cognitive Digest)
  // --------------------------------------------------------------------------
  function renderTodayView() {
    if (currentUIState === "empty") {
      renderEmptyState("Today Digest", "No insights captured yet. Ingest your first observation to activate cognitive resurfacing.");
      return;
    }

    const { breakthroughs, fading, projects, connections } = latticeStore.getDigestData();
    const todayFormatted = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric'
    });

    appContainer.innerHTML = `
      ${renderStateControlBar()}
      <div class="page-header">
        <div class="page-eyebrow-row">
          <span class="page-eyebrow">${todayFormatted} • Morning Cognitive Digest</span>
          <span class="badge-source">Local Engine</span>
        </div>
        <h1 class="page-title">What you need to remember today.</h1>
        <p class="page-desc">Proactively surfaced from your intellectual corpus before decision-making begins.</p>
      </div>

      <!-- Breakthrough Spotlight -->
      ${breakthroughs.length > 0 ? `
        <section class="view-section" aria-labelledby="heading-breakthrough">
          <div class="section-header-row">
            <span class="section-title" id="heading-breakthrough">
              <span class="status-dot"></span> Recent Mental Breakthrough
            </span>
            <span class="badge-source">${breakthroughs[0].source}</span>
          </div>
          <div class="card-spotlight">
            <div class="card-spotlight-head">
              <span class="text-micro" style="color: var(--accent-base);">Core Synthesis</span>
              <span class="text-caption">${breakthroughs[0].date}</span>
            </div>
            <h2 class="text-heading" style="font-size: 1.125rem; font-weight: 500;">${breakthroughs[0].insight}</h2>
            <div class="callout-implication">
              <strong>Strategic Implication:</strong> ${breakthroughs[0].implication}
            </div>
          </div>
        </section>
      ` : ''}

      <!-- Ideas You Forgot (Ebbinghaus Decay) -->
      <section class="view-section" aria-labelledby="heading-fading">
        <div class="section-header-row">
          <span class="section-title" id="heading-fading">
            <span class="status-dot" style="background: var(--semantic-warning);"></span> Ideas You Forgot
          </span>
          <span class="text-micro" style="color: var(--semantic-warning);">Decay threshold > 50%</span>
        </div>
        <div class="grid-2col">
          ${fading.map(item => `
            <article class="card card-interactive" onclick="window.LatticeApp.inspectMemory('${item.id}')" tabindex="0" role="button">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <div class="decay-track">
                    <div class="decay-fill" style="width: ${item.decayPercent}%;"></div>
                  </div>
                  <span class="text-micro" style="color: var(--semantic-warning);">${item.decayPercent}% Decayed</span>
                </div>
                <span class="badge-source">${item.sourceType}</span>
              </div>
              <p class="text-body" style="color: var(--text-primary); font-weight: 500; margin-bottom: 12px;">${item.insight}</p>
              <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 8px; border-top: 1px solid var(--border-subtle);">
                <span class="badge-context">${item.context}</span>
                <span class="text-caption">Captured ${item.daysAgo}d ago</span>
              </div>
            </article>
          `).join('')}
        </div>
      </section>

      <!-- High-Leverage Notes -->
      <section class="view-section" aria-labelledby="heading-projects">
        <div class="section-header-row">
          <span class="section-title" id="heading-projects">
            <span class="status-dot" style="background: var(--semantic-info);"></span> High-Leverage Past Notes
          </span>
          <span class="text-caption">Applied > 15x</span>
        </div>
        <div class="grid-2col">
          ${projects.map(item => `
            <div class="card card-interactive" onclick="window.LatticeApp.inspectMemory('${item.id}')" tabindex="0" role="button">
              <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                <span class="badge-context">${item.context}</span>
                <span class="text-caption">Referenced ${item.appliedCount}x</span>
              </div>
              <p class="text-body" style="color: var(--text-primary);">${item.insight}</p>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Causal Connection -->
      ${connections.length > 0 ? `
        <section class="view-section" aria-labelledby="heading-causal-link">
          <div class="section-header-row">
            <span class="section-title" id="heading-causal-link">
              <span class="status-dot"></span> Unexpected Causal Link
            </span>
            <button class="btn-ghost" onclick="latticeStore.setView('connections')">View syntheses →</button>
          </div>
          <div class="connection-card">
            <div style="display: flex; flex-direction: column; gap: 8px;">
              <div class="connection-node-box">
                <div class="text-micro" style="margin-bottom: 2px;">Premise A</div>
                <div class="text-body" style="color: var(--text-primary);">${connections[0].ideaA}</div>
              </div>
              <div class="connection-bridge">
                <div class="connection-bridge-line"></div>
                <span class="connection-bridge-pill">↓ ${connections[0].whyItMatters}</span>
              </div>
              <div class="connection-node-box">
                <div class="text-micro" style="margin-bottom: 2px;">Premise B</div>
                <div class="text-body" style="color: var(--text-primary);">${connections[0].ideaB}</div>
              </div>
            </div>
            <div class="callout-implication">
              <strong>Practical Implication:</strong> ${connections[0].practicalImplication}
            </div>
          </div>
        </section>
      ` : ''}
    `;
  }

  // --------------------------------------------------------------------------
  // 2. MEMORY STREAM VIEW
  // --------------------------------------------------------------------------
  function renderMemoryView() {
    if (currentUIState === "empty") {
      renderEmptyState("Memory Stream", "Your memory stream is empty. Add observations via Instant Ingest (C).");
      return;
    }

    const memories = latticeStore.getFilteredMemories();
    const activeFilter = latticeStore.selectedFilter;
    const selectedIdx = latticeStore.selectedMemoryIndex;

    appContainer.innerHTML = `
      ${renderStateControlBar()}
      <div class="page-header">
        <div class="page-eyebrow-row">
          <h1 class="page-title" style="font-size: 1.5rem;">Memory Stream</h1>
          <span class="text-caption">${memories.length} Memories Indexed</span>
        </div>
        <p class="page-desc">A pure chronological chronicle of insights. No nested folders. Navigate with <kbd class="kbd-badge">J</kbd> <kbd class="kbd-badge">K</kbd>.</p>
      </div>

      <div class="stream-bar">
        <div class="search-container">
          <svg class="search-icon-svg" viewBox="0 0 24 24" fill="none" stroke-width="1.5"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input type="text" id="stream-search-field" class="search-field" placeholder="Filter memories (/)..." value="${latticeStore.searchQuery}">
        </div>

        <div class="filter-pill-stack" role="tablist">
          <button class="filter-pill-btn ${activeFilter === 'all' ? 'active' : ''}" onclick="window.LatticeApp.setFilter('all')">All</button>
          <button class="filter-pill-btn ${activeFilter === 'breakthroughs' ? 'active' : ''}" onclick="window.LatticeApp.setFilter('breakthroughs')">Breakthroughs</button>
          <button class="filter-pill-btn ${activeFilter === 'fading' ? 'active' : ''}" onclick="window.LatticeApp.setFilter('fading')">Fading</button>
          <button class="filter-pill-btn ${activeFilter === 'Cognitive' ? 'active' : ''}" onclick="window.LatticeApp.setFilter('Cognitive')">Cognitive Science</button>
          <button class="filter-pill-btn ${activeFilter === 'Design' ? 'active' : ''}" onclick="window.LatticeApp.setFilter('Design')">Design</button>
        </div>
      </div>

      ${memories.length === 0 ? `
        <div class="card" style="text-align: center; padding: 48px 24px; border-style: dashed;">
          <h3 class="text-heading" style="margin-bottom: 4px;">No matching memories</h3>
          <p class="text-caption" style="margin-bottom: 16px;">Try adjusting your search query or active filter.</p>
          <button class="btn-secondary" onclick="window.LatticeApp.setFilter('all')">Show All</button>
        </div>
      ` : `
        <div style="display: flex; flex-direction: column; gap: 12px;">
          ${memories.map((m, idx) => `
            <article class="memory-node ${idx === selectedIdx ? 'selected' : ''}" id="${m.id}" onclick="window.LatticeApp.selectIndex(${idx})">
              <div class="memory-node-header">
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span class="badge-source">${m.sourceType} • ${m.source}</span>
                  <span class="badge-context">${m.context}</span>
                </div>
                <time class="text-caption" datetime="${m.date}">${m.date}</time>
              </div>
              <div class="text-body" style="color: var(--text-primary); line-height: 1.55;">${m.insight}</div>
              ${m.implication ? `<div class="callout-implication" style="font-size: 13px;"><strong>Implication:</strong> ${m.implication}</div>` : ''}
              <div class="memory-node-footer">
                <div class="concept-tag-list">
                  <span class="text-micro" style="margin-right: 2px;">Concepts:</span>
                  ${m.relatedIdeas.map(t => `<span class="concept-tag" onclick="window.LatticeApp.runAsk('${t}')">${t}</span>`).join('')}
                </div>
                <span class="text-caption">Applied ${m.appliedCount}x</span>
              </div>
            </article>
          `).join('')}
        </div>
      `}
    `;

    const searchField = document.getElementById("stream-search-field");
    if (searchField) {
      searchField.addEventListener("input", (e) => {
        latticeStore.setSearch(e.target.value);
      });
    }
  }

  // --------------------------------------------------------------------------
  // 3. CONNECTIONS VIEW
  // --------------------------------------------------------------------------
  function renderConnectionsView() {
    if (currentUIState === "empty") {
      renderEmptyState("Idea Connections", "No connections synthesized yet. Capturing multiple memories will generate cross-domain links.");
      return;
    }

    const connections = latticeStore.connections;

    appContainer.innerHTML = `
      ${renderStateControlBar()}
      <div class="page-header">
        <div class="page-eyebrow-row">
          <h1 class="page-title" style="font-size: 1.5rem;">Idea Connections</h1>
          <span class="badge-context">${connections.length} Syntheses</span>
        </div>
        <p class="page-desc">Structured causal bridges. Clear relational synthesis without graph complexity.</p>
      </div>

      <div style="display: flex; flex-direction: column; gap: 16px;">
        ${connections.map(c => `
          <div class="connection-card">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <div style="display: flex; gap: 6px;">
                ${c.tags.map(t => `<span class="badge-context">${t}</span>`).join('')}
              </div>
              <span class="text-caption" style="color: var(--accent-base); font-weight: 600;">${c.resonance}</span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px;">
              <div class="connection-node-box">
                <div class="text-micro" style="margin-bottom: 2px;">Premise A</div>
                <div class="text-body" style="color: var(--text-primary);">${c.ideaA}</div>
              </div>

              <div class="connection-bridge">
                <div class="connection-bridge-line"></div>
                <span class="connection-bridge-pill">↓ ${c.whyItMatters}</span>
              </div>

              <div class="connection-node-box">
                <div class="text-micro" style="margin-bottom: 2px;">Premise B</div>
                <div class="text-body" style="color: var(--text-primary);">${c.ideaB}</div>
              </div>
            </div>

            <div class="callout-implication">
              <strong>Practical Implication:</strong> ${c.practicalImplication}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // 4. ASK VIEW (Dialectic Decision Engine)
  // --------------------------------------------------------------------------
  function renderAskView(customResult = null) {
    if (currentUIState === "empty") {
      renderEmptyState("Ask Engine", "No knowledge indexed to answer queries. Ingest notes to enable dialectic retrieval.");
      return;
    }

    const defaultQuery = customResult ? customResult.query : "Why do traditional note-taking apps fail long term?";
    const result = customResult || latticeStore.ask(defaultQuery);

    appContainer.innerHTML = `
      ${renderStateControlBar()}
      <div class="page-header">
        <h1 class="page-title" style="font-size: 1.5rem;">Dialectic Decision Engine</h1>
        <p class="page-desc">Synthesized answers, supporting evidence, and Munger inversion alerts from your historical memory.</p>
      </div>

      <div class="ask-input-panel" style="margin-bottom: 24px;">
        <textarea id="dialectic-query-input" class="ask-textarea" placeholder="Ask a strategic decision question (e.g. 'Why do note apps fail?')" rows="2">${defaultQuery}</textarea>
        <div class="ask-controls-row">
          <div class="preset-chip-list">
            <span class="text-micro">Presets:</span>
            <button class="preset-btn" onclick="window.LatticeApp.runAsk('Why do traditional note-taking apps fail long term?')">Note Apps Fallacy</button>
            <button class="preset-btn" onclick="window.LatticeApp.runAsk('How should Lattice handle cognitive capture under 3 seconds?')">Zero Friction Ingest</button>
            <button class="preset-btn" onclick="window.LatticeApp.runAsk('How does Miller\\'s Law apply to interface design?')">Miller\\'s Law</button>
          </div>
          <button class="btn-primary" onclick="window.LatticeApp.submitAsk()">Synthesize</button>
        </div>
      </div>

      <div style="display: flex; flex-direction: column; gap: 20px;">
        <!-- Core Answer -->
        <div class="card">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
            <span class="brand-tag">Direct Synthesis</span>
            <h2 class="text-heading">Core Thesis</h2>
          </div>
          <p class="text-body" style="color: var(--text-primary); line-height: 1.6; font-size: 15px;">${result.answer}</p>
        </div>

        <!-- Evidence -->
        <div class="view-section" style="margin-bottom: 0;">
          <div class="section-title" style="font-size: 13px;">Historical Evidence</div>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${result.evidence.map(ev => `
              <div class="card" style="padding: 12px 16px;">
                <div class="text-micro" style="color: var(--accent-base); margin-bottom: 4px;">${ev.source}</div>
                <p class="text-body">${ev.text}</p>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Contradictions & Inversion Alerts -->
        ${result.contradictions && result.contradictions.length > 0 ? `
          <div class="view-section" style="margin-bottom: 0;">
            <div class="section-title" style="font-size: 13px; color: var(--semantic-warning);">Inversion & Counter-Perspectives</div>
            <div style="display: flex; flex-direction: column; gap: 8px;">
              ${result.contradictions.map(c => `
                <div class="alert-inversion">${c}</div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Actions -->
        <div class="view-section">
          <div class="section-title" style="font-size: 13px;">Suggested Actions</div>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${result.suggestedActions.map((action, i) => `
              <label class="card" style="display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; cursor: pointer;">
                <span class="text-body">${action}</span>
                <input type="checkbox" id="action-chk-${i}" style="width: 16px; height: 16px; accent-color: var(--accent-base);">
              </label>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    const textarea = document.getElementById("dialectic-query-input");
    if (textarea) {
      textarea.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          window.LatticeApp.submitAsk();
        }
      });
    }
  }

  // --------------------------------------------------------------------------
  // 5. UX STATES (Empty, Loading, Error)
  // --------------------------------------------------------------------------
  function renderEmptyState(title, message) {
    appContainer.innerHTML = `
      ${renderStateControlBar()}
      <div class="card" style="text-align: center; padding: 64px 24px; max-width: 540px; margin: 40px auto; border-style: dashed;">
        <svg style="width: 32px; height: 32px; stroke: var(--text-tertiary); margin-bottom: 12px;" viewBox="0 0 24 24" fill="none" stroke-width="1.5">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <h2 class="text-title" style="font-size: 1.125rem; margin-bottom: 4px;">${title} is Empty</h2>
        <p class="text-body" style="margin-bottom: 20px;">${message}</p>
        <button class="btn-primary" onclick="window.LatticeApp.openCaptureModal()">Capture New Memory</button>
      </div>
    `;
  }

  function renderLoadingState() {
    appContainer.innerHTML = `
      ${renderStateControlBar()}
      <div style="display: flex; flex-direction: column; gap: 24px;">
        <div>
          <div class="skeleton-line" style="width: 35%; height: 12px;"></div>
          <div class="skeleton-line" style="width: 60%; height: 28px;"></div>
        </div>
        <div class="card" style="padding: 24px;">
          <div class="skeleton-line" style="width: 25%; height: 12px;"></div>
          <div class="skeleton-line" style="width: 100%; height: 18px;"></div>
          <div class="skeleton-line" style="width: 80%; height: 18px;"></div>
        </div>
        <div class="grid-2col">
          <div class="card" style="padding: 20px;"><div class="skeleton-line" style="width: 100%; height: 40px;"></div></div>
          <div class="card" style="padding: 20px;"><div class="skeleton-line" style="width: 100%; height: 40px;"></div></div>
        </div>
      </div>
    `;
  }

  function renderErrorState() {
    appContainer.innerHTML = `
      ${renderStateControlBar()}
      <div class="card" style="border-left: 3px solid var(--semantic-error); background: var(--semantic-error-bg); padding: 24px; margin-top: 24px;">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px; color: var(--semantic-error); font-weight: 600;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          <span>Synchronization Error</span>
        </div>
        <p class="text-body" style="color: var(--text-primary); margin-bottom: 16px;">Unable to compute latent decay vectors. Local cache remains preserved.</p>
        <div style="display: flex; gap: 8px;">
          <button class="btn-primary" onclick="window.LatticeApp.setUIState('standard')">Retry Operation</button>
          <button class="btn-secondary" onclick="window.LatticeApp.setUIState('standard')">Dismiss</button>
        </div>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // 6. CAPTURE MODAL (< 3s Ingest)
  // --------------------------------------------------------------------------
  let currentCaptureTab = "Quick Thought";

  function openCaptureModal(tab = "Quick Thought") {
    currentCaptureTab = tab;
    captureModal.classList.add("active");
    renderCaptureModal();
    const input = document.getElementById("capture-text-input");
    if (input) setTimeout(() => input.focus(), 50);
  }

  function closeCaptureModal() {
    captureModal.classList.remove("active");
    if (isRecording) isRecording = false;
  }

  function renderCaptureModal() {
    const tabs = ["Quick Thought", "Paste Link", "Voice Note", "Share Sheet", "Screenshot", "Photo"];
    const container = document.getElementById("capture-modal-body");

    container.innerHTML = `
      <div class="capture-tab-grid" role="tablist">
        ${tabs.map(t => `
          <button class="capture-tab ${currentCaptureTab === t ? 'active' : ''}" onclick="window.LatticeApp.setCaptureTab('${t}')">
            ${t}
          </button>
        `).join('')}
      </div>

      <div style="display: flex; flex-direction: column; gap: 16px;">
        ${currentCaptureTab === "Voice Note" ? `
          <div style="border: 1px dashed var(--accent-border); background: var(--accent-subtle); border-radius: var(--radius-sm); padding: 24px; text-align: center;">
            <button onclick="window.LatticeApp.toggleVoice()" style="width: 48px; height: 48px; border-radius: 50%; background: ${isRecording ? 'var(--semantic-error)' : 'var(--accent-base)'}; color: #fff; display: inline-grid; place-items: center; margin-bottom: 12px;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="22"></line></svg>
            </button>
            <p class="text-body" style="font-weight: 500;">${isRecording ? 'Transcribing live...' : 'Click to speak thought'}</p>
            <small class="text-caption">${isRecording ? 'Transcribing in-browser with zero latency' : 'High-fidelity audio ingest directly into memory stream'}</small>
            <textarea id="capture-text-input" class="capture-input-area" style="margin-top: 12px;" placeholder="Transcribed thought..." rows="3"></textarea>
          </div>
        ` : currentCaptureTab === "Paste Link" ? `
          <div>
            <label class="text-micro" style="display: block; margin-bottom: 4px;">Link URL</label>
            <input type="url" id="capture-url-input" class="search-field" style="width: 100%; height: 38px; margin-bottom: 12px;" placeholder="https://..." value="https://paulgraham.com/foundermode.html">
            <label class="text-micro" style="display: block; margin-bottom: 4px;">Core Takeaway</label>
            <textarea id="capture-text-input" class="capture-input-area" placeholder="What is the single core principle to remember?" rows="3">Founder mode vs manager mode: Skip-level insight and deep intuition prevent organizational entropy.</textarea>
          </div>
        ` : currentCaptureTab === "Screenshot" || currentCaptureTab === "Photo" ? `
          <div>
            <div style="border: 1px dashed var(--border-medium); padding: 24px; border-radius: var(--radius-sm); text-align: center; margin-bottom: 12px; background: var(--bg-surface-subtle);">
              <p class="text-body" style="font-weight: 500;">Drop or paste screenshot here</p>
              <small class="text-caption">OCR & semantic diagram comprehension extracted automatically.</small>
            </div>
            <textarea id="capture-text-input" class="capture-input-area" placeholder="Add optional thought context..." rows="2">Diagram representing cognitive bandwidth bottlenecks in fast-paced executive workflows.</textarea>
          </div>
        ` : `
          <div>
            <textarea id="capture-text-input" class="capture-input-area" placeholder="What insight or observation just occurred to you?" rows="4"></textarea>
          </div>
        `}

        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span class="text-caption" style="color: var(--text-tertiary);">Press <kbd class="kbd-badge">Cmd + Enter</kbd></span>
          <div style="display: flex; gap: 8px;">
            <button class="btn-secondary" onclick="window.LatticeApp.closeCaptureModal()">Cancel</button>
            <button class="btn-primary" onclick="window.LatticeApp.submitCapture()">Save to Memory</button>
          </div>
        </div>
      </div>
    `;

    const textInput = document.getElementById("capture-text-input");
    if (textInput) {
      textInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
          e.preventDefault();
          window.LatticeApp.submitCapture();
        }
      });
    }
  }

  // Toast System
  function showToast(msg) {
    toastMessage.textContent = msg;
    toastNotice.classList.add("show");
    setTimeout(() => {
      toastNotice.classList.remove("show");
    }, 2400);
  }

  // Global Controller Interface
  window.LatticeApp = {
    openCaptureModal,
    closeCaptureModal,
    setCaptureTab(tab) {
      currentCaptureTab = tab;
      renderCaptureModal();
    },
    setFilter(filter) {
      latticeStore.setFilter(filter);
    },
    selectIndex(idx) {
      latticeStore.selectedMemoryIndex = idx;
      renderView();
    },
    runAsk(query) {
      latticeStore.setView("ask");
      setTimeout(() => {
        const res = latticeStore.ask(query);
        renderAskView(res);
      }, 30);
    },
    submitAsk() {
      const textarea = document.getElementById("dialectic-query-input");
      if (!textarea || !textarea.value.trim()) return;
      const res = latticeStore.ask(textarea.value.trim());
      renderAskView(res);
    },
    inspectMemory(id) {
      const mem = latticeStore.memories.find(m => m.id === id);
      if (mem) {
        window.LatticeApp.runAsk(mem.insight);
      }
    },
    toggleVoice() {
      if (!isRecording) {
        isRecording = true;
        renderCaptureModal();
        showToast("Recording live speech...");
        setTimeout(() => {
          const input = document.getElementById("capture-text-input");
          if (input && isRecording) {
            input.value = "The greatest product leverage is reducing the distance between human intent and software execution.";
          }
        }, 1800);
      } else {
        isRecording = false;
        renderCaptureModal();
        showToast("Voice transcribed.");
      }
    },
    async submitCapture() {
      const textInput = document.getElementById("capture-text-input");
      const urlInput = document.getElementById("capture-url-input");
      const val = textInput ? textInput.value.trim() : "";
      if (!val) {
        showToast("Please enter an insight to capture.");
        return;
      }

      await latticeStore.captureMemory({
        text: val,
        sourceType: currentCaptureTab,
        sourceName: urlInput && urlInput.value.trim() ? urlInput.value.trim() : currentCaptureTab,
        context: "Inbox"
      });

      closeCaptureModal();
      showToast("Memory synthesized successfully.");
      if (latticeStore.activeView === "capture") {
        latticeStore.setView("today");
      }
    },
    toggleShortcutsModal() {
      shortcutsModal.classList.toggle("active");
    },
    setUIState(state) {
      currentUIState = state;
      renderView();
    }
  };

  // Event Listeners
  navButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-nav-view");
      if (target === "capture") {
        openCaptureModal();
      } else {
        latticeStore.setView(target);
      }
    });
  });

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      latticeStore.toggleTheme();
    });
  }

  if (captureTriggerBtn) {
    captureTriggerBtn.addEventListener("click", () => openCaptureModal());
  }

  // Keyboard Shortcuts
  document.addEventListener("keydown", (e) => {
    const isEditing = ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName);

    if (e.key === "Escape") {
      closeCaptureModal();
      shortcutsModal.classList.remove("active");
      return;
    }

    if (!isEditing) {
      if (e.key === "1") latticeStore.setView("today");
      else if (e.key === "2") latticeStore.setView("memory");
      else if (e.key === "3") latticeStore.setView("connections");
      else if (e.key === "4") latticeStore.setView("ask");
      else if (e.key === "c" || e.key === "C") { e.preventDefault(); openCaptureModal(); }
      else if (e.key === "j" || e.key === "J") {
        if (latticeStore.activeView === "memory") latticeStore.navigateList("next");
      }
      else if (e.key === "k" || e.key === "K") {
        if (latticeStore.activeView === "memory") latticeStore.navigateList("prev");
      }
      else if (e.key === "/") {
        e.preventDefault();
        const search = document.getElementById("stream-search-field");
        if (search) search.focus();
        else {
          latticeStore.setView("ask");
          setTimeout(() => {
            const input = document.getElementById("dialectic-query-input");
            if (input) input.focus();
          }, 50);
        }
      }
      else if (e.key === "?") {
        window.LatticeApp.toggleShortcutsModal();
      }
    }

    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const mod = isMac ? e.metaKey : e.ctrlKey;

    if (mod) {
      if (e.key === "1") { e.preventDefault(); latticeStore.setView("today"); }
      else if (e.key === "2") { e.preventDefault(); latticeStore.setView("memory"); }
      else if (e.key === "3") { e.preventDefault(); latticeStore.setView("connections"); }
      else if (e.key === "4") { e.preventDefault(); latticeStore.setView("ask"); }
      else if (e.key === "n" || e.key === "N") { e.preventDefault(); openCaptureModal(); }
      else if (e.key === "k" || e.key === "K") {
        e.preventDefault();
        latticeStore.setView("ask");
        setTimeout(() => {
          const input = document.getElementById("dialectic-query-input");
          if (input) input.focus();
        }, 50);
      }
    }
  });

  // Store Subscription
  latticeStore.subscribe(() => {
    renderView();
  });

  // Initial Render
  renderView();
});
