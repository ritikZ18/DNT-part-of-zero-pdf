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

  function sourceIdentity(element, fallback) {
    const anchor = element.id || element.closest?.("[id]")?.id || "";
    return { sourceAnchor: anchor, sourcePath: anchor ? `#${anchor}` : fallback };
  }

  function directText(element) {
    return [...element.childNodes]
      .filter((node) => node.nodeType === 3)
      .map((node) => node.textContent)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function structuredNode(element, path = "0") {
    const tag = element.tagName.toLowerCase();
    const source = sourceIdentity(element, path);
    const base = { tag, ...source };
    if (tag === "img") {
      return { ...base, type: "image", text: element.alt?.trim() || "Documentation image", src: element.currentSrc || element.src, alt: element.alt?.trim() || "Documentation image" };
    }
    if (tag === "pre") {
      const text = element.innerText || element.textContent || "";
      return { ...base, type: "technical-block", text, technicalType: classifyTechnicalBlock(text, element) };
    }
    if (tag === "a") {
      return { ...base, type: "link", text: element.innerText?.trim() || element.textContent?.trim() || element.href, href: element.href };
    }
    if (tag === "figure") {
      const image = element.querySelector("img");
      const caption = element.querySelector("figcaption")?.innerText?.trim() || "";
      return { ...base, type: "figure", caption, children: image ? [structuredNode(image, `${path}.0`)] : [] };
    }
    if (["ul", "ol"].includes(tag)) {
      const children = [...element.children].filter((child) => child.tagName === "LI").map((child, index) => structuredNode(child, `${path}.${index}`));
      return { ...base, type: tag === "ol" ? "ordered-list" : "unordered-list", start: Number(element.getAttribute("start")) || 1, children };
    }
    if (tag === "li") {
      const children = [];
      const text = directText(element);
      if (text) children.push({ ...sourceIdentity(element, `${path}.text`), tag: "span", type: "text", text });
      [...element.children].forEach((child, index) => children.push(structuredNode(child, `${path}.${index}`)));
      return { ...base, type: "list-item", children };
    }
    if (tag === "table") {
      const rows = [...element.rows].map((row, rowIndex) => ({
        ...sourceIdentity(row, `${path}.${rowIndex}`), type: "table-row",
        children: [...row.cells].map((cell, cellIndex) => ({
          ...sourceIdentity(cell, `${path}.${rowIndex}.${cellIndex}`), type: cell.tagName === "TH" ? "table-header" : "table-cell",
          text: cell.innerText?.trim() || "",
          links: [...cell.querySelectorAll("a")].map((link) => ({ text: link.innerText.trim(), href: link.href })),
          technical: [...cell.querySelectorAll("code, pre")].map((code) => ({ text: code.innerText, technicalType: code.tagName === "PRE" ? classifyTechnicalBlock(code.innerText, code) : "inline-code" }))
        }))
      }));
      return { ...base, type: "table", children: rows };
    }
    const children = [...element.children]
      .filter((child) => ["A", "PRE", "UL", "OL", "TABLE", "FIGURE", "IMG"].includes(child.tagName))
      .map((child, index) => structuredNode(child, `${path}.${index}`));
    return { ...base, type: "group", text: element.innerText?.trim() || "", children };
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
        const selectedAncestor = element.parentElement?.closest(BLOCK_SELECTOR);
        return visible(element) && !isNestedImage && !nestedInCallout && !selectedAncestor && !element.closest(IGNORE_SELECTOR) && (text.length > 0 || ["IMG", "FIGURE"].includes(element.tagName));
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
        const ast = ["ul", "ol", "dl", "table", "figure"].includes(tag) || element.classList.contains("archwiki-template-box")
          ? structuredNode(element, `root.${index}`)
          : null;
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
          ast,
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
    return DNT.technicalClassifier.classifyBlock(text, element);
  }

  DNT.contentParser = { parse, classifyTechnicalBlock, structuredNode };
})();
