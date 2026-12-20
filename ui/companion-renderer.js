(() => {
  const DNT = (globalThis.DNT = globalThis.DNT || {});
  const STYLES = `
    :host { all:initial; }
    * { box-sizing:border-box; }
    .panel { pointer-events:auto; position:fixed; top:14px; right:14px; bottom:14px; z-index:2147483647; display:flex; flex-direction:column; width:min(390px,calc(100vw - 28px)); overflow:hidden; border:1px solid #d8dce3; border-radius:18px; background:#fff; color:#17202a; box-shadow:0 22px 70px rgb(0 0 0 / 30%); font:14px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif; }
    .panel.dark { border-color:#39414c; background:#171b21; color:#edf2f7; }
    .head { display:flex; align-items:flex-start; gap:10px; padding:16px; border-bottom:1px solid rgb(127 127 127 / 20%); }
    .logo { display:grid; place-items:center; width:38px; height:38px; flex:0 0 auto; border-radius:11px; background:#f5e5a5; color:#222; font-weight:900; }
    .title { min-width:0; flex:1; }
    .title strong,.title small { display:block; }
    .title small { margin-top:2px; opacity:.65; }
    button { border:1px solid rgb(127 127 127 / 25%); border-radius:8px; padding:7px 9px; background:transparent; color:inherit; font:inherit; cursor:pointer; }
    button:hover,button:focus-visible { background:rgb(127 127 127 / 12%); outline:none; }
    .close { border:0; font-size:18px; }
    .body { overflow:auto; padding:15px; }
    .status { padding:12px; border:1px solid #76a789; border-radius:12px; background:rgb(71 147 102 / 10%); }
    .status strong { display:block; color:#2f8754; }
    .dark .status strong { color:#83d8a4; }
    .status p { margin:4px 0 0; font-size:12px; opacity:.75; }
    .section { margin-top:20px; }
    .section h3 { margin:0 0 8px; font-size:12px; letter-spacing:.08em; text-transform:uppercase; opacity:.6; }
    .outline { display:grid; gap:3px; }
    .outline button { overflow:hidden; border:0; padding:7px 8px; text-align:left; text-overflow:ellipsis; white-space:nowrap; }
    .outline button[data-level="h3"] { padding-left:22px; font-size:12px; opacity:.78; }
    .tokens { display:flex; flex-wrap:wrap; gap:6px; }
    .token { padding:4px 7px; border-radius:6px; background:#edf3f5; color:#17484d; font:700 11px/1.3 ui-monospace,Consolas,monospace; }
    .dark .token { background:#203633; color:#9ce4d7; }
    .actions { display:grid; gap:8px; margin-top:20px; }
    .primary { border-color:#d6b83e; background:#f5e5a5; color:#28251c; font-weight:800; }
    .foot { margin-top:16px; font-size:11px; opacity:.55; }
  `;

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" })[char]);
  }

  function shell({ title, assessment, outline, tokens, workflow = [] }) {
    return `<style>${STYLES}</style><aside class="panel ${assessment.dark ? "dark" : ""}" aria-label="DNT documentation companion">
      <header class="head"><span class="logo">DNT</span><span class="title"><strong>${escapeHtml(title)}</strong><small>Documentation companion</small></span><button class="close" data-action="close" aria-label="Close">×</button></header>
      <div class="body">
        <div class="status"><strong>Original layout preserved</strong><p>${escapeHtml(assessment.reason)}</p></div>
        <section class="section"><h3>On this page</h3><nav class="outline">${outline.slice(0, 24).map((item) => `<button data-source-id="${escapeHtml(item.id)}" data-level="${item.tag}">${escapeHtml(item.title)}</button>`).join("") || "No section headings detected."}</nav></section>
        <section class="section"><h3>Technical signals</h3><div class="tokens">${tokens.slice(0, 18).map((item) => `<span class="token" title="${escapeHtml(item.kind)}">${escapeHtml(item.text)}</span>`).join("") || "No technical tokens detected."}</div></section>
        ${workflow.length ? `<section class="section"><h3>Command sequence</h3><nav class="outline">${workflow.slice(0, 16).map((item, index) => `<button data-source-id="${escapeHtml(item.id)}"><strong>${index + 1}.</strong> ${escapeHtml(item.text)}</button>`).join("")}</nav></section>` : ""}
        <div class="actions"><button class="primary" data-action="full-reader">Open enhanced reader</button><button data-action="close">Continue with original docs</button></div>
        <p class="foot">Page quality score: ${assessment.score}/100 · DNT changes presentation only when it adds meaningful value.</p>
      </div>
    </aside>`;
  }

  DNT.companionRenderer = { shell };
})();
