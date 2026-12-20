(() => {
  const DNT = (globalThis.DNT = globalThis.DNT || {});
  if (globalThis.__DNT_READER_LOADED__) return;
  globalThis.__DNT_READER_LOADED__ = true;

  let host = null;
  let presentationMode = null;
  let assessment = null;
  let blocks = [];
  let mode = "journey";
  let theme = "paper";
  let fontSize = 17;
  let chapterIndex = 0;
  let query = "";
  let requestId = 0;

  function documentOutline() {
    return blocks
      .filter((block) => block.type === "heading" && ["h1", "h2", "h3"].includes(block.tag))
      .map((block) => ({ id: block.id, title: block.originalText, tag: block.tag, anchor: block.sourceAnchor }));
  }

  function technicalTokens() {
    const seen = new Set();
    const tokens = [];
    for (const block of blocks) {
      for (const token of block.annotations || []) {
        if (token.kind === "strong" || seen.has(`${token.kind}:${token.text}`)) continue;
        seen.add(`${token.kind}:${token.text}`);
        tokens.push(token);
      }
    }
    const weight = { command: 10, flag: 9, path: 8, environment: 8, file: 7, key: 7, reference: 6, api: 5, component: 5, package: 5, code: 2 };
    return tokens.sort((a, b) => (weight[b.kind] || 0) - (weight[a.kind] || 0));
  }

  function workflowSummary() {
    return blocks
      .filter((block) => block.type === "command")
      .map((block) => ({ id: block.id, text: block.originalText.replace(/\s+/g, " ").slice(0, 110) }));
  }

  function render() {
    const selected = DNT.journeyBuilder.search(DNT.journeyBuilder.forMode(blocks, mode), query);
    let visible = selected;
    let chapterLabel = "";
    let chapterCount = 0;

    if (mode === "journey") {
      const chapters = DNT.journeyBuilder.chapters(selected);
      chapterCount = chapters.length;
      chapterIndex = Math.min(chapterIndex, Math.max(0, chapters.length - 1));
      visible = chapters[chapterIndex]?.blocks || selected;
      chapterLabel = chapters.length ? `Chapter ${chapterIndex + 1} of ${chapters.length}` : "";
    }

    host.shadowRoot.innerHTML = DNT.readerRenderer.shell({
      title: document.title,
      mode,
      theme,
      fontSize,
      chapterLabel,
      query,
      showNavigation: mode === "journey" && !query,
      canPrevious: chapterIndex > 0,
      canNext: chapterIndex < chapterCount - 1,
      metrics: DNT.resourceMonitor.snapshot(),
      outline: documentOutline(),
      content: visible.map(DNT.readerRenderer.blockMarkup).join("") || '<p class="dnt-empty">No matching content found on this page.</p>'
    });

    bindControls();
  }

  function bindControls() {
    const root = host.shadowRoot;
    root.querySelectorAll("[data-mode]").forEach((button) => {
      button.addEventListener("click", () => {
        mode = button.dataset.mode;
        chapterIndex = 0;
        render();
        savePreferences();
      });
    });
    root.querySelector('[data-action="close"]').addEventListener("click", close);
    root.querySelectorAll("[data-theme]").forEach((button) => {
      button.addEventListener("click", () => {
        theme = button.dataset.theme;
        render();
        savePreferences();
      });
    });
    root.querySelector('[data-action="font-down"]').addEventListener("click", () => resize(-1));
    root.querySelector('[data-action="font-up"]').addEventListener("click", () => resize(1));
    root.querySelector('[data-action="search"]').addEventListener("input", (event) => {
      query = event.target.value;
      render();
      const input = host.shadowRoot.querySelector('[data-action="search"]');
      input.focus();
      input.setSelectionRange(query.length, query.length);
    });
    root.querySelector('[data-action="previous"]')?.addEventListener("click", () => navigate(-1));
    root.querySelector('[data-action="next"]')?.addEventListener("click", () => navigate(1));
    root.querySelectorAll("[data-reader-source-id]").forEach((button) => {
      button.addEventListener("click", () => {
        const selector = `[data-source-id="${CSS.escape(button.dataset.readerSourceId)}"]`;
        const target = root.querySelector(selector);
        if (target) return target.scrollIntoView({ behavior: "smooth", block: "start" });
        mode = "reference";
        query = "";
        render();
        requestAnimationFrame(() => host?.shadowRoot.querySelector(selector)?.scrollIntoView({ behavior: "smooth", block: "start" }));
      });
    });
    root.querySelectorAll(".dnt-source").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        const sourceId = link.closest("[data-source-id]")?.dataset.sourceId;
        const block = blocks.find((item) => item.id === sourceId);
        close();
        requestAnimationFrame(() => {
          const target = block?.sourceAnchor ? document.getElementById(block.sourceAnchor) : null;
          if (!target) return;
          if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
          target.scrollIntoView({ behavior: "smooth", block: "center" });
          target.focus({ preventScroll: true });
        });
      });
    });
  }

  function navigate(change) {
    chapterIndex = Math.max(0, chapterIndex + change);
    render();
    host.shadowRoot.querySelector(".dnt-app").scrollTo({ top: 0, behavior: "smooth" });
    savePreferences();
  }

  function resize(change) {
    fontSize = Math.max(14, Math.min(24, fontSize + change));
    render();
    savePreferences();
  }

  function savePreferences() {
    DNT.preferences.save({ mode, theme, fontSize, chapterIndex });
  }

  async function ensureBlocks() {
    if (blocks.length) return;
    if (!DNT.browserAdapter.supportedPage()) return;
    const currentRequest = ++requestId;
    await DNT.taskScheduler.singleFlight(location.href, async () => {
      DNT.resourceMonitor.start("content extraction");
      const parsed = DNT.contentParser.parse();
      DNT.resourceMonitor.end("content extraction");
      if (!DNT.sourceMapper.validate(parsed)) throw new Error("Source mapping validation failed");
      const cacheKey = await DNT.cacheManager.keyFor(parsed);
      DNT.resourceMonitor.start("classification");
      const cached = await DNT.cacheManager.get(cacheKey);
      blocks = cached || DNT.priorityEngine.score(parsed);
      DNT.resourceMonitor.end("classification");
      DNT.resourceMonitor.set("cache", cached ? "hit" : "miss");
      DNT.resourceMonitor.set("content blocks", blocks.length);
      if (!cached) await DNT.cacheManager.set(cacheKey, blocks);
    });
    if (currentRequest !== requestId) return false;
    ({ mode, theme, fontSize, chapterIndex } = await DNT.preferences.load());
    return true;
  }

  async function openReader() {
    if (presentationMode === "reader") return;
    if (!blocks.length && !(await ensureBlocks())) return;
    host?.remove();
    host = document.createElement("div");
    host.id = "dnt-reader-host";
    host.attachShadow({ mode: "open" });
    document.documentElement.append(host);
    presentationMode = "reader";
    DNT.originalPageManager.hide();
    DNT.resourceMonitor.end("total activation");
    render();
    host.dataset.activationMs = DNT.resourceMonitor.snapshot()["total activation"]?.duration || "0";
  }

  function jumpToSource(sourceId) {
    const block = blocks.find((item) => item.id === sourceId);
    if (!block) return;
    let target = block.sourceAnchor ? document.getElementById(block.sourceAnchor) : null;
    if (!target && block.type === "heading") {
      target = [...document.querySelectorAll(block.tag)].find((heading) => heading.innerText.trim() === block.originalText);
    }
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function openCompanion() {
    if (!blocks.length && !(await ensureBlocks())) return;
    host?.remove();
    host = document.createElement("div");
    host.id = "dnt-companion-host";
    host.attachShadow({ mode: "open" });
    host.shadowRoot.innerHTML = DNT.companionRenderer.shell({
      title: document.title,
      assessment,
      outline: documentOutline(),
      tokens: technicalTokens(),
      workflow: workflowSummary()
    });
    document.documentElement.append(host);
    presentationMode = "companion";
    DNT.resourceMonitor.end("total activation");
    host.shadowRoot.querySelectorAll('[data-action="close"]').forEach((button) => button.addEventListener("click", close));
    host.shadowRoot.querySelector('[data-action="full-reader"]').addEventListener("click", openReader);
    host.shadowRoot.querySelectorAll("[data-source-id]").forEach((button) => button.addEventListener("click", () => jumpToSource(button.dataset.sourceId)));
  }

  async function open() {
    if (host) return;
    if (!DNT.browserAdapter.supportedPage()) return;
    DNT.resourceMonitor.reset();
    DNT.resourceMonitor.start("total activation");
    assessment = DNT.layoutAssessor.inspect();
    if (assessment.mode === "companion") return openCompanion();
    return openReader();
  }

  function close() {
    if (!host) return;
    host.remove();
    host = null;
    if (presentationMode === "reader") DNT.originalPageManager.restore();
    presentationMode = null;
    requestId += 1;
    DNT.taskScheduler.cancel();
  }

  function toggle() {
    return host ? close() : open();
  }

  DNT.floatingTrigger.mount(open);
  chrome.runtime.onMessage.addListener((message) => {
    if (message?.type === "DNT_TOGGLE_READER") toggle();
  });
})();
