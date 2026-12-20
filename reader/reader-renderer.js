(() => {
  const DNT = (globalThis.DNT = globalThis.DNT || {});
  const READER_STYLES = `
    :host { all: initial; color-scheme: light dark; }
    * { box-sizing: border-box; }
    button, select { font: inherit; }
    .dnt-app { --bg:#faf8f0; --surface:#fffdf5; --text:#30302b; --muted:#706d61; --accent:#f5e5a5; --accent-strong:#e3bd32; --line:#ded8c8; --command:#173f42; --command-bg:#e3f1ec; --concept:#493a76; --concept-bg:#eee9fb; position:fixed; inset:0; overflow:auto; background:var(--bg); color:var(--text); font:var(--dnt-font-size)/1.65 system-ui,-apple-system,"Segoe UI",sans-serif; }
    .dnt-theme-light { --bg:#f7f9fc; --surface:#fff; --text:#18202a; --muted:#607080; --accent:#dcecff; --accent-strong:#4d8fd9; --line:#d8e0e8; --command:#084c61; --command-bg:#e2f4f8; --concept:#5a3275; --concept-bg:#f1e8f7; }
    .dnt-theme-dark { --bg:#111419; --surface:#1a1f27; --text:#edf2f7; --muted:#a4afbd; --accent:#39352a; --accent-strong:#f1c84b; --line:#343c47; --command:#8ee3d3; --command-bg:#173733; --concept:#d2b6ff; --concept-bg:#34284a; color-scheme:dark; }
    .dnt-theme-sepia { --bg:#eee3ce; --surface:#f7eddc; --text:#493d30; --muted:#796a58; --accent:#dfc897; --accent-strong:#a87327; --line:#cdbd9e; --command:#245e56; --command-bg:#dbe5d7; --concept:#774b66; --concept-bg:#ead9d8; }
    .dnt-toolbar { position:sticky; top:0; z-index:2; display:flex; align-items:center; gap:16px; min-height:72px; padding:10px 20px; border-bottom:1px solid var(--line); background:color-mix(in srgb,var(--bg) 94%,transparent); backdrop-filter:blur(14px); }
    .dnt-brand { position:relative; display:flex; align-items:center; gap:10px; margin-right:auto; color:inherit; line-height:1.15; text-decoration:none; }
    .dnt-brand small { display:block; opacity:.65; font-size:11px; }
    .dnt-mark { display:grid; place-items:center; width:40px; height:40px; border:1px solid var(--line); border-radius:12px; background:var(--surface); box-shadow:0 4px 14px rgb(0 0 0 / 8%); }
    .dnt-mark svg { width:27px; height:27px; }
    .dnt-brand-tip { position:absolute; top:48px; left:0; width:max-content; padding:7px 10px; border-radius:7px; background:var(--text); color:var(--bg); font-size:11px; opacity:0; pointer-events:none; transform:translateY(-4px); transition:.15s ease; }
    .dnt-brand:hover .dnt-brand-tip,.dnt-brand:focus-visible .dnt-brand-tip { opacity:1; transform:translateY(0); }
    .dnt-modes,.dnt-actions { display:flex; align-items:center; gap:5px; }
    .dnt-search { width:150px; border:1px solid var(--line); border-radius:8px; padding:7px 10px; background:transparent; color:inherit; }
    button { border:1px solid var(--line); border-radius:8px; padding:7px 10px; background:transparent; color:inherit; cursor:pointer; text-transform:capitalize; }
    button:hover,button.active { background:var(--accent); color:var(--text); }
    button:focus-visible,select:focus-visible,a:focus-visible { outline:3px solid #e5bd21; outline-offset:2px; }
    .dnt-theme-picker { display:flex; align-items:center; gap:4px; padding:3px; border:1px solid var(--line); border-radius:10px; background:var(--surface); }
    .dnt-theme-option { display:flex; align-items:center; gap:6px; border-color:transparent; padding:5px 7px; font-size:11px; }
    .dnt-theme-option.active { border-color:var(--accent-strong); background:var(--accent); color:var(--text); }
    .dnt-swatch { display:grid; grid-template-columns:repeat(2,6px); width:14px; height:14px; overflow:hidden; border:1px solid rgb(127 127 127 / 35%); border-radius:4px; }
    .dnt-swatch i { display:block; }
    .dnt-theme-story { display:flex; align-items:center; justify-content:space-between; gap:18px; width:100%; margin:20px 0 34px; padding:16px 18px; border:1px solid var(--line); border-radius:14px; background:linear-gradient(120deg,var(--surface),color-mix(in srgb,var(--accent) 55%,var(--surface))); }
    .dnt-theme-story strong { display:block; font-size:14px; }
    .dnt-theme-story span { color:var(--muted); font-size:12px; }
    .dnt-settings { position:relative; }
    .dnt-settings>summary { list-style:none; border:1px solid var(--line); border-radius:8px; padding:7px 10px; cursor:pointer; }
    .dnt-settings>summary::-webkit-details-marker { display:none; }
    .dnt-settings-panel { position:absolute; top:44px; right:0; z-index:5; width:min(420px,calc(100vw - 32px)); padding:14px; border:1px solid var(--line); border-radius:12px; background:var(--surface); box-shadow:0 18px 50px rgb(0 0 0 / 22%); }
    .dnt-settings-panel .dnt-theme-story { margin:0 0 12px; }
    .dnt-story-boxes { display:flex; gap:7px; }
    .dnt-story-box { width:34px; height:34px; border-radius:9px; box-shadow:inset 0 0 0 1px rgb(127 127 127 / 18%); }
    .dnt-reader { display:grid; grid-template-columns:240px minmax(0,900px); align-items:start; gap:clamp(28px,4vw,70px); width:100%; max-width:1280px; margin:0 auto; padding:48px clamp(22px,4vw,60px) 120px; }
    .dnt-reader-sidebar { position:sticky; top:100px; max-height:calc(100vh - 120px); overflow:auto; padding:14px; border:1px solid var(--line); border-radius:14px; background:var(--surface); }
    .dnt-reader-sidebar h2 { margin:0 0 10px; font-size:12px; letter-spacing:.08em; text-transform:uppercase; color:var(--muted); }
    .dnt-reader-outline { display:grid; gap:3px; }
    .dnt-reader-outline button { overflow:hidden; width:100%; border:0; padding:7px 8px; text-align:left; text-overflow:ellipsis; white-space:nowrap; }
    .dnt-reader-outline button[data-level="h3"] { padding-left:20px; font-size:12px; opacity:.72; }
    .dnt-reading-column { min-width:0; width:100%; }
    .dnt-kicker { margin:0 0 10px; opacity:.6; font-size:12px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; }
    .dnt-reader>h1 { margin:0; font-size:clamp(34px,6vw,64px); line-height:1.03; letter-spacing:-.04em; }
    .dnt-progress-label { margin:18px 0 40px; opacity:.65; }
    .dnt-content { display:grid; grid-template-columns:minmax(0,1fr); gap:18px; width:100%; }
    .dnt-block { position:relative; width:100%; padding:18px 20px; border:1px solid transparent; border-radius:10px; background:transparent; }
    .dnt-block.dnt-heading,.dnt-block.dnt-command-block,.dnt-block.dnt-callout,.dnt-block.dnt-technical-block { border-color:var(--line); background:var(--surface); }
    .dnt-block h1,.dnt-block h2,.dnt-block h3,.dnt-block h4 { line-height:1.2; margin:18px 0 8px; }
    .dnt-block pre { overflow:auto; margin:10px 0 0; padding:18px; border:1px solid color-mix(in srgb,var(--command) 28%,var(--line)); border-radius:12px; background:var(--command-bg); color:var(--command); }
    .dnt-block code { font:14px/1.55 ui-monospace,SFMono-Regular,Consolas,monospace; white-space:pre-wrap; }
    .dnt-block ol,.dnt-block ul { margin:8px 0; padding-left:28px; }
    .dnt-block li { margin:9px 0; padding-left:4px; }
    .dnt-nested-technical { margin:10px 0 14px; color:var(--command); }
    .dnt-nested-technical>strong { font-size:11px; letter-spacing:.06em; text-transform:uppercase; }
    .dnt-table-wrap { max-width:100%; overflow:auto; }
    .dnt-block table { width:100%; border-collapse:collapse; }
    .dnt-block th,.dnt-block td { padding:10px 12px; border:1px solid var(--line); text-align:left; vertical-align:top; }
    .dnt-block th { background:color-mix(in srgb,var(--accent) 45%,var(--surface)); }
    .dnt-P0 { border-color:#c7a319; background:color-mix(in srgb,#f5d547 18%,var(--surface)); }
    .dnt-badge { display:inline-block; border-radius:999px; padding:3px 8px; background:#f5d547; color:#28251c; font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:.06em; }
    .dnt-copy { max-width:100%; }
    .dnt-inline-command { display:inline; margin:0 2px; padding:1px 6px; border:1px solid color-mix(in srgb,var(--command) 22%,transparent); border-radius:5px; background:var(--command-bg); color:var(--command); font:700 .9em/1.45 ui-monospace,SFMono-Regular,Consolas,monospace; vertical-align:baseline; overflow-wrap:anywhere; -webkit-box-decoration-break:clone; box-decoration-break:clone; }
    .dnt-inline-strong { padding:0 2px; background:linear-gradient(transparent 58%,var(--accent) 58%); color:var(--text); font-weight:800; }
    .dnt-inline-flag { background:color-mix(in srgb,var(--accent) 68%,var(--surface)); color:var(--text); }
    .dnt-inline-path,.dnt-inline-file,.dnt-inline-reference { border-style:dashed; background:color-mix(in srgb,var(--concept-bg) 62%,var(--surface)); color:var(--concept); }
    .dnt-inline-environment { background:var(--concept-bg); color:var(--concept); letter-spacing:.02em; }
    .dnt-inline-api,.dnt-inline-component,.dnt-inline-package,.dnt-inline-code { background:var(--concept-bg); color:var(--concept); border-color:color-mix(in srgb,var(--concept) 20%,transparent); }
    .dnt-instruction,.dnt-command-block { border-left:5px solid var(--command); background:linear-gradient(110deg,var(--surface),color-mix(in srgb,var(--command-bg) 58%,var(--surface))); }
    .dnt-technical { border-left:5px solid var(--concept); background:linear-gradient(110deg,var(--surface),color-mix(in srgb,var(--concept-bg) 52%,var(--surface))); }
    .dnt-learning-label { display:flex; align-items:center; gap:8px; margin-bottom:11px; color:var(--command); font-size:11px; font-weight:800; letter-spacing:.08em; text-transform:uppercase; }
    .dnt-command-chips { display:flex; flex-wrap:wrap; gap:7px; margin:13px 0 3px; }
    .dnt-command-chip { max-width:100%; padding:5px 9px; border-radius:999px; background:var(--command); color:var(--surface); font:700 12px/1.2 ui-monospace,SFMono-Regular,Consolas,monospace; overflow-wrap:anywhere; }
    .dnt-chip-api,.dnt-chip-component,.dnt-chip-package,.dnt-chip-code { background:var(--concept); }
    .dnt-chip-path,.dnt-chip-file,.dnt-chip-environment,.dnt-chip-reference { background:color-mix(in srgb,var(--concept) 82%,var(--text)); }
    .dnt-chip-flag { background:var(--accent-strong); color:var(--text); }
    .dnt-image-block { padding:14px; overflow:hidden; }
    .dnt-image-frame { display:grid; place-items:center; min-height:180px; border-radius:10px; overflow:hidden; background:color-mix(in srgb,var(--text) 4%,var(--surface)); }
    .dnt-image-frame img { display:block; max-width:100%; max-height:72vh; width:auto; height:auto; object-fit:contain; }
    .dnt-image-caption { margin:10px 4px 0; color:var(--muted); font-size:13px; }
    .dnt-source { display:inline-block; margin-top:12px; color:inherit; opacity:.55; font-size:11px; }
    .dnt-source:hover { opacity:1; }
    .dnt-footer { display:flex; justify-content:space-between; gap:12px; margin-top:34px; }
    .dnt-telemetry { margin-top:48px; padding:16px; border:1px solid var(--line); border-radius:12px; font-size:12px; opacity:.8; }
    .dnt-telemetry summary { cursor:pointer; font-weight:700; }
    .dnt-telemetry-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(130px,1fr)); gap:10px; margin-top:12px; }
    .dnt-metric { padding:10px; border-radius:8px; background:color-mix(in srgb,var(--text) 5%,var(--bg)); }
    .dnt-empty { padding:40px; border:1px dashed var(--line); border-radius:12px; text-align:center; }
    @media (max-width:1100px) { .dnt-toolbar { align-items:flex-start; flex-wrap:wrap; } .dnt-brand { margin-right:auto; } .dnt-modes,.dnt-actions { overflow:auto; max-width:100%; } }
    @media (max-width:850px) { .dnt-reader { grid-template-columns:1fr; padding-top:30px; } .dnt-reader-sidebar { position:relative; top:auto; max-height:220px; } }
    @media (max-width:700px) { .dnt-brand { width:100%; } .dnt-reader { padding:28px 16px 90px; } .dnt-theme-option span:last-child { display:none; } .dnt-theme-story { align-items:flex-start; flex-direction:column; } }
    @media (prefers-reduced-motion:no-preference) { .dnt-app { animation:dnt-in .16s ease-out; } @keyframes dnt-in { from { opacity:0; } } }
  `;

  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[char]);
  }

  function inlineMarkup(block) {
    const text = block.originalText || "";
    const annotations = (block.annotations || []).filter((item) => item.text && (item.confidence == null || item.confidence >= 0.8));
    const intervals = [];
    for (const annotation of [...annotations].sort((a, b) => b.text.length - a.text.length)) {
      let start = Number.isInteger(annotation.start) ? annotation.start : text.indexOf(annotation.text);
      let end = Number.isInteger(annotation.end) ? annotation.end : start + annotation.text.length;
      if (start < 0 || text.slice(start, end) !== annotation.text) {
        start = text.indexOf(annotation.text, Math.max(0, start - 4));
        end = start + annotation.text.length;
      }
      if (start >= 0 && !intervals.some((item) => start < item.end && end > item.start)) {
        intervals.push({ start, end, kind: annotation.kind, text: annotation.text });
      }
    }
    intervals.sort((a, b) => a.start - b.start);
    let cursor = 0;
    let output = "";
    for (const interval of intervals) {
      output += escapeHtml(text.slice(cursor, interval.start));
      const className = interval.kind === "strong" ? "dnt-inline-strong" : `dnt-inline-command dnt-inline-${interval.kind}`;
      const visibleText = text.slice(interval.start, interval.end);
      const explanation = DNT.semanticDetector.describeToken({ text: visibleText, kind: interval.kind });
      output += `<span class="${className}" title="${escapeHtml(explanation)}" aria-label="${escapeHtml(explanation)}">${escapeHtml(visibleText)}</span>`;
      cursor = interval.end;
    }
    output += escapeHtml(text.slice(cursor));
    return output.replace(/\n/g, "<br>");
  }

  function structuredMarkup(node) {
    if (!node) return "";
    if (node.type === "text") return escapeHtml(node.text || "");
    if (node.type === "link") return `<a href="${escapeHtml(node.href || "#")}" target="_blank" rel="noopener noreferrer">${escapeHtml(node.text || node.href || "Source link")}</a>`;
    if (node.type === "image") return `<img src="${escapeHtml(node.src || "")}" alt="${escapeHtml(node.alt || "Documentation image")}" loading="lazy">`;
    if (node.type === "figure") return `<figure><div class="dnt-image-frame">${(node.children || []).map(structuredMarkup).join("")}</div>${node.caption ? `<figcaption class="dnt-image-caption">${escapeHtml(node.caption)}</figcaption>` : ""}</figure>`;
    if (node.type === "technical-block") {
      const label = node.technicalType === "shell-command" ? "Command" : "Technical example";
      return `<div class="dnt-nested-technical"><strong>${label}</strong><pre><code>${escapeHtml(node.text || "")}</code></pre></div>`;
    }
    if (["ordered-list", "unordered-list"].includes(node.type)) {
      const tag = node.type === "ordered-list" ? "ol" : "ul";
      const start = tag === "ol" && node.start !== 1 ? ` start="${Number(node.start) || 1}"` : "";
      return `<${tag}${start}>${(node.children || []).map(structuredMarkup).join("")}</${tag}>`;
    }
    if (node.type === "list-item") return `<li>${(node.children || []).map(structuredMarkup).join("")}</li>`;
    if (node.type === "table") return `<div class="dnt-table-wrap"><table>${(node.children || []).map(structuredMarkup).join("")}</table></div>`;
    if (node.type === "table-row") return `<tr>${(node.children || []).map(structuredMarkup).join("")}</tr>`;
    if (["table-header", "table-cell"].includes(node.type)) {
      const tag = node.type === "table-header" ? "th" : "td";
      const links = (node.links || []).map((link) => ` <a href="${escapeHtml(link.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.text)}</a>`).join("");
      const technical = (node.technical || []).map((item) => `<code>${escapeHtml(item.text)}</code>`).join(" ");
      return `<${tag}>${escapeHtml(node.text || "")}${links}${technical ? `<div>${technical}</div>` : ""}</${tag}>`;
    }
    return (node.children || []).map(structuredMarkup).join("") || escapeHtml(node.text || "");
  }

  function blockMarkup(block) {
    const source = DNT.sourceMapper.sourceLink(block);
    const safeSource = escapeHtml(source);
    const relevantTokens = (block.annotations || []).filter((annotation) => annotation.kind !== "strong");
    const blockLabel = block.semanticProfile?.label || "Technical workflow";
    const technicalLabels = {
      "shell-command": "Run in terminal", configuration: "Configuration value", "file-path": "File to edit",
      "source-code": "Source code example", "terminal-output": "Expected output", yaml: "YAML manifest",
      json: "JSON configuration", preformatted: "Preformatted example"
    };
    const instructionLabel = block.type === "instruction"
      ? `<div class="dnt-learning-label"><span>◆</span> ${escapeHtml(blockLabel)}</div>`
      : block.type === "command"
        ? '<div class="dnt-learning-label"><span>›_</span> Run in terminal</div>'
        : block.type === "technical-block"
          ? `<div class="dnt-learning-label"><span>◇</span> ${escapeHtml(technicalLabels[block.technicalType] || "Technical example")}</div>`
        : "";
    const commandChips = "";
    const content = block.ast
      ? structuredMarkup(block.ast)
      : block.type === "image"
      ? `<div class="dnt-image-frame"><img src="${escapeHtml(block.image.src)}" alt="${escapeHtml(block.image.alt)}" loading="lazy"></div>${block.image.caption ? `<p class="dnt-image-caption">${escapeHtml(block.image.caption)}</p>` : ""}`
      : ["command", "technical-block"].includes(block.type)
      ? `<pre><code>${escapeHtml(block.originalText)}</code></pre>`
      : block.type === "heading"
        ? `<${block.tag}>${escapeHtml(block.originalText)}</${block.tag}>`
        : `<div class="dnt-copy">${inlineMarkup(block)}</div>`;

    return `<section class="dnt-block dnt-${block.priority} dnt-${escapeHtml(block.type)} ${block.type === "instruction" ? "dnt-instruction" : ""} ${block.type === "command" ? "dnt-command-block" : ""} ${block.type === "image" ? "dnt-image-block" : ""}" data-source-id="${block.id}">
      ${block.priority === "P0" ? '<span class="dnt-badge">Important</span>' : ""}
      ${instructionLabel}
      ${content}
      ${commandChips}
      <a class="dnt-source" href="${safeSource}">View in source</a>
    </section>`;
  }

  const THEMES = {
    paper: { title: "Paper · calm study", story: "Warm contrast for long-form learning and sustained reading.", colors: ["#faf8f0", "#30302b", "#f5e5a5", "#173f42"] },
    light: { title: "Light · clear reference", story: "Crisp surfaces for scanning APIs, definitions, and examples.", colors: ["#f7f9fc", "#18202a", "#dcecff", "#084c61"] },
    dark: { title: "Dark · focused systems", story: "Graphite surfaces with luminous commands for low-light work.", colors: ["#111419", "#edf2f7", "#f1c84b", "#8ee3d3"] },
    sepia: { title: "Sepia · book journey", story: "A softer editorial palette for manuals and guided chapters.", colors: ["#eee3ce", "#493d30", "#dfc897", "#245e56"] }
  };

  function themePicker(theme) {
    return `<div class="dnt-theme-picker" role="group" aria-label="Reader color theme">${Object.entries(THEMES).map(([name, item]) => `<button data-theme="${name}" class="dnt-theme-option ${theme === name ? "active" : ""}" aria-pressed="${theme === name}"><span class="dnt-swatch">${item.colors.slice(0, 4).map((color) => `<i style="background:${color}"></i>`).join("")}</span><span>${name}</span></button>`).join("")}</div>`;
  }

  function themeStory(theme) {
    const item = THEMES[theme] || THEMES.paper;
    return `<div class="dnt-theme-story"><div><strong>${item.title}</strong><span>${item.story}</span></div><div class="dnt-story-boxes" aria-hidden="true">${item.colors.map((color) => `<i class="dnt-story-box" style="background:${color}"></i>`).join("")}</div></div>`;
  }

  function brandLogo() {
    return `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="3" width="19" height="26" rx="6" fill="none" stroke="currentColor" stroke-width="2.3"/><circle cx="20" cy="18" r="7" fill="var(--accent)" stroke="currentColor" stroke-width="2.3"/><path d="M15 18h10M20 13v10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
  }

  function telemetryMarkup(metrics) {
    const entries = Object.entries(metrics).map(([name, metric]) => {
      const value = metric.duration != null ? `${metric.duration} ms` : String(metric.value ?? "—");
      return `<div class="dnt-metric"><strong>${escapeHtml(name)}</strong><br>${escapeHtml(value)}</div>`;
    }).join("");
    return `<details class="dnt-telemetry"><summary>Local performance telemetry</summary><div class="dnt-telemetry-grid">${entries}</div></details>`;
  }

  function settingsPanel(theme, metrics) {
    return `<details class="dnt-settings"><summary>Settings</summary><div class="dnt-settings-panel">${themeStory(theme)}${telemetryMarkup(metrics)}</div></details>`;
  }

  function outlineMarkup(outline) {
    return `<aside class="dnt-reader-sidebar"><h2>In this document</h2><nav class="dnt-reader-outline">${outline.slice(0, 40).map((item) => `<button data-reader-source-id="${escapeHtml(item.id)}" data-level="${item.tag}">${escapeHtml(item.title)}</button>`).join("") || "No section headings detected."}</nav></aside>`;
  }

  function shell({ title, mode, theme, fontSize, content, outline = [], chapterLabel = "", query = "", showNavigation = false, canPrevious = false, canNext = false, metrics = {} }) {
    return `<style>${READER_STYLES}</style><div class="dnt-app dnt-theme-${theme}" style="--dnt-font-size:${fontSize}px">
      <header class="dnt-toolbar">
        <a class="dnt-brand" href="https://www.zeropdf.com/" target="_blank" rel="noopener noreferrer"><span class="dnt-mark">${brandLogo()}</span><span><strong>DNT Reader</strong><small>part of ZeroPDF</small></span><span class="dnt-brand-tip">Open ZeroPDF website ↗</span></a>
        <nav class="dnt-modes" aria-label="Reading mode">
          ${["journey", "essentials", "commands", "reference"].map((item) => `<button data-mode="${item}" class="${mode === item ? "active" : ""}">${item}</button>`).join("")}
        </nav>
        <div class="dnt-actions">
          <input class="dnt-search" data-action="search" type="search" placeholder="Search this page" value="${escapeHtml(query)}" aria-label="Search extracted documentation">
          ${themePicker(theme)}
          ${settingsPanel(theme, metrics)}
          <button data-action="font-down" aria-label="Decrease text size">A−</button>
          <span>${fontSize}px</span>
          <button data-action="font-up" aria-label="Increase text size">A+</button>
          <button data-action="close">Original</button>
        </div>
      </header>
      <main class="dnt-reader">
        ${outlineMarkup(outline)}
        <article class="dnt-reading-column">
          <p class="dnt-kicker">${escapeHtml(new URL(location.href).hostname)} · documentation</p>
          <h1>${escapeHtml(title)}</h1>
          ${chapterLabel ? `<p class="dnt-progress-label">${escapeHtml(chapterLabel)}</p>` : ""}
          <div class="dnt-content">${content}</div>
          ${showNavigation ? `<div class="dnt-footer"><button data-action="previous" ${canPrevious ? "" : "disabled"}>← Previous</button><button data-action="next" ${canNext ? "" : "disabled"}>Next chapter →</button></div>` : ""}
        </article>
      </main>
    </div>`;
  }

  DNT.readerRenderer = { blockMarkup, shell, telemetryMarkup, settingsPanel, inlineMarkup, structuredMarkup, themePicker, themeStory, outlineMarkup };
})();
