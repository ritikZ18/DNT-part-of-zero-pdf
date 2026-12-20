(() => {
  const DNT = (globalThis.DNT = globalThis.DNT || {});

  function decide(features) {
    let score = 0;
    const strengths = [];
    const weaknesses = [];
    const reward = (condition, points, label) => {
      if (condition) { score += points; strengths.push(label); }
    };
    const penalize = (condition, points, label) => {
      if (condition) { score -= points; weaknesses.push(label); }
    };

    reward(features.hasMain, 15, "semantic main content");
    reward(features.hasArticle, 8, "article structure");
    reward(features.hasSidebar, 14, "documentation sidebar");
    reward(features.hasToc, 14, "in-page table of contents");
    reward(features.readableWidth, 14, "readable content width");
    reward(features.comfortableLineHeight, 8, "comfortable line height");
    reward(features.headingCount >= 3, 9, "structured headings");
    reward(features.codeCount >= 2, 7, "semantic code examples");
    reward(features.responsive, 7, "responsive viewport");
    reward(features.hasBreadcrumbs, 4, "breadcrumbs");
    penalize(features.legacyMarkup, 22, "legacy markup");
    penalize(features.tinyText, 14, "small body text");
    penalize(features.contentTooWide, 16, "unbounded reading width");
    penalize(features.headingCount < 2, 8, "weak document hierarchy");

    const normalized = Math.max(0, Math.min(100, score));
    return {
      score: normalized,
      mode: normalized >= 55 ? "companion" : "reader",
      strengths,
      weaknesses,
      reason: normalized >= 55
        ? "This documentation already has a strong reading system, so DNT will preserve it and add a companion sidebar."
        : "This page has limited documentation structure, so DNT will provide the complete reader experience."
    };
  }

  function inspect() {
    const main = document.querySelector("main, article, [role='main'], .content, .documentation, .docs-content") || document.body;
    const style = getComputedStyle(main);
    const rect = main.getBoundingClientRect();
    const fontSize = Number.parseFloat(style.fontSize) || 16;
    const lineHeight = Number.parseFloat(style.lineHeight) || fontSize * 1.2;
    const sidebar = document.querySelector("aside, [role='navigation'], .sidebar, .toc, [class*='sidebar'], [class*='table-of-contents']");
    const tocLinks = document.querySelectorAll("aside a[href^='#'], nav a[href^='#'], [class*='toc'] a[href^='#']");
    const features = {
      hasMain: Boolean(document.querySelector("main, [role='main']")),
      hasArticle: Boolean(document.querySelector("article")),
      hasSidebar: Boolean(sidebar),
      hasToc: tocLinks.length >= 2,
      readableWidth: rect.width >= 520 && rect.width <= 1180,
      comfortableLineHeight: lineHeight / fontSize >= 1.4,
      headingCount: main.querySelectorAll("h1, h2, h3").length,
      codeCount: main.querySelectorAll("pre, code").length,
      responsive: Boolean(document.querySelector('meta[name="viewport"]')),
      hasBreadcrumbs: Boolean(document.querySelector("[aria-label*='breadcrumb' i], .breadcrumb, [class*='breadcrumb']")),
      legacyMarkup: Boolean(document.querySelector("font, center, marquee, frameset, table[bgcolor], body[bgcolor]")),
      tinyText: fontSize < 14,
      contentTooWide: rect.width > 1350 && !sidebar
    };
    const background = getComputedStyle(document.body).backgroundColor.match(/\d+/g)?.slice(0, 3).map(Number) || [255, 255, 255];
    const dark = (background[0] * 299 + background[1] * 587 + background[2] * 114) / 1000 < 128;
    return { ...decide(features), features, dark };
  }

  DNT.layoutAssessor = { inspect, decide };
})();
