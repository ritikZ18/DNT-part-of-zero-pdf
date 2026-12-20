(() => {
  const DNT = (globalThis.DNT = globalThis.DNT || {});
  const CONTENT_SELECTOR = "main, article, [role='main'], .content, .documentation, .docs-content";
  const BLOCK_SELECTOR = "h1, h2, h3, h4, p, pre, blockquote, ul, ol, table, dl, figure, img, .archwiki-template-box";
  const IGNORE_SELECTOR = "nav, aside, footer, form, dialog, [aria-hidden='true'], [role='navigation'], [role='banner'], [role='contentinfo']";

  function visible(element) {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0;
  }

  function sourceRoot() {
    const candidates = [...document.querySelectorAll(CONTENT_SELECTOR)].filter(visible);
    return candidates.sort((a, b) => b.innerText.length - a.innerText.length)[0] || document.body;
  }

  function parse() {
    const root = sourceRoot();
    let currentHeading = document.title;
    const selected = [...root.querySelectorAll(BLOCK_SELECTOR)];

    return selected
      .filter((element) => {
        const isNestedImage = element.tagName === "IMG" && element.closest("figure");
        const nestedInCallout = element.closest(".archwiki-template-box") && !element.classList.contains("archwiki-template-box");
        const text = element.innerText?.trim() || element.alt?.trim() || "";
        const nestedInSelectedStructure = element.parentElement?.closest("ul, ol, dl, table, figure, .archwiki-template-box");
        return visible(element) && !isNestedImage && !nestedInCallout && !nestedInSelectedStructure && !element.closest(IGNORE_SELECTOR) && (text.length > 0 || ["IMG", "FIGURE"].includes(element.tagName));
      })
      .map((element, index) => {
        const tag = element.tagName.toLowerCase();
        const image = tag === "figure" ? element.querySelector("img") : tag === "img" ? element : null;
        const caption = tag === "figure" ? element.querySelector("figcaption")?.innerText.trim() || "" : "";
        const text = image ? (caption || image.alt?.trim() || "Documentation image") : element.innerText.trim();
        if (/^h[1-4]$/.test(tag)) currentHeading = text;

        const sourceAnnotations = image ? [] : [...element.querySelectorAll("code, kbd, samp, strong, b, em")]
          .map((node) => {
            const token = node.innerText.trim();
            const range = document.createRange();
            range.selectNodeContents(element);
            range.setEndBefore(node);
            const approximateStart = range.toString().length;
            let start = text.indexOf(token, Math.max(0, approximateStart - 3));
            if (start < 0) start = text.indexOf(token);
            return {
              text: token,
              tag: node.tagName.toLowerCase(),
              kind: ["STRONG", "B", "EM"].includes(node.tagName) ? "strong" : DNT.semanticDetector.classifyToken(token, node.tagName.toLowerCase()),
              start: start >= 0 ? start : undefined,
              end: start >= 0 ? start + token.length : undefined
            };
          })
          .filter((annotation) => annotation.text);
        const annotations = image ? [] : DNT.semanticDetector.detect(text, sourceAnnotations);
        const technicalType = tag === "pre" ? classifyTechnicalBlock(text, element) : null;
        if (technicalType === "shell-command" && !annotations.some((annotation) => annotation.kind === "command")) {
          annotations.unshift({ text: text.slice(0, 240), kind: "command", confidence: 1, evidence: "pre-shell", start: 0, end: Math.min(240, text.length) });
        }
        const semanticProfile = DNT.semanticDetector.profile(annotations, text);

        const type = image
          ? "image"
          : element.classList.contains("archwiki-template-box")
            ? "callout"
          : /^h/.test(tag)
          ? "heading"
          : tag === "pre"
            ? technicalType === "shell-command" ? "command" : "technical-block"
            : tag === "blockquote"
              ? "callout"
              : tag === "table"
                ? "table"
                : ["ul", "ol", "dl"].includes(tag)
                  ? "list"
                  : semanticProfile.isInstruction
                    ? "instruction"
                    : annotations.length > 0
                      ? "technical"
                      : "text";

        const anchor = element.id || element.closest("[id]")?.id || "";
        return {
          id: `dnt-section-${String(index + 1).padStart(3, "0")}`,
          type,
          tag,
          originalText: text,
          sourceHeading: currentHeading,
          sourceUrl: location.href,
          sourceAnchor: anchor,
          modified: false,
          order: index,
          wordCount: text.split(/\s+/).length,
          annotations,
          semanticProfile,
          technicalType,
          commands: annotations.filter((annotation) => ["command", "flag", "key"].includes(annotation.kind)).map((annotation) => annotation.text),
          image: image ? {
            src: image.currentSrc || image.src,
            alt: image.alt?.trim() || caption || "Documentation image",
            caption,
            width: image.naturalWidth || image.width || null,
            height: image.naturalHeight || image.height || null
          } : null
        };
      });
  }

  function classifyTechnicalBlock(text, element) {
    const value = text.trim();
    const language = [...element.classList, ...(element.querySelector("code")?.classList || [])].join(" ").toLowerCase();
    if (/language-(?:json)|\bjson\b/.test(language) || /^[\[{]/.test(value)) return "json";
    if (/language-(?:ya?ml)|\bya?ml\b/.test(language) || /^(?:apiVersion|kind|metadata):/m.test(value)) return "yaml";
    if (/language-(?:py|python|js|jsx|ts|tsx|go|java|rust|c|cpp)\b/.test(language) || /^(?:def |function |class |const |let |func |package )/m.test(value)) return "source-code";
    if (/^(?:\/?[\w.-]+\/)*[\w.-]+(?:\.conf|\.cfg|\.ini|\.service)?$/.test(value) && value.startsWith("/")) return "file-path";
    if (/^(?:[A-Z][A-Z0-9_]*=[^\n]+\n?)+$/.test(value)) return "configuration";
    if (/^(?:[$#]\s*)?(?:sudo\s+)?(?:kubectl|docker|helm|git|gh|go|python3?|pip3?|npm|systemctl|journalctl|apt|dnf|yum|pacman|pacstrap|arch-chroot|mount|ping|cat|make)\b/m.test(value)) return "shell-command";
    if (/^(?:NAME|STATUS|ERROR|warning:|usage:)/im.test(value)) return "terminal-output";
    if (/^[a-z][\w-]*:\s+\S+/im.test(value)) return "configuration";
    return "preformatted";
  }

  DNT.contentParser = { parse, classifyTechnicalBlock };
})();
