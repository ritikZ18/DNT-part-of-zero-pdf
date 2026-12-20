(() => {
  const DNT = (globalThis.DNT = globalThis.DNT || {});

  function chapters(blocks) {
    const output = [];
    let chapter = null;

    for (const block of blocks) {
      if (block.type === "heading" && ["h1", "h2"].includes(block.tag)) {
        chapter = { id: block.id, title: block.originalText, blocks: [block] };
        output.push(chapter);
      } else {
        if (!chapter) {
          chapter = { id: "dnt-introduction", title: "Introduction", blocks: [] };
          output.push(chapter);
        }
        chapter.blocks.push(block);
      }
    }

    return output.filter((item) => item.blocks.length > 0);
  }

  function forMode(blocks, mode) {
    if (!["essentials", "commands"].includes(mode)) return blocks;
    const selected = new Set();
    blocks.forEach((block, index) => {
      const nestedCommand = DNT.priorityEngine.astContains?.(block.ast, (node) => node.technicalType === "shell-command");
      const include = mode === "essentials"
        ? ["P0", "P1"].includes(block.priority)
        : block.type === "command" || block.priority === "P0" || nestedCommand;
      if (!include) return;
      selected.add(index);
      // Preserve the nearest heading and prerequisite/callout immediately before an action.
      for (let previous = index - 1; previous >= 0; previous -= 1) {
        if (blocks[previous].type === "heading") { selected.add(previous); break; }
        if (["callout", "list", "table"].includes(blocks[previous].type)) selected.add(previous);
      }
    });
    return blocks.filter((_, index) => selected.has(index));
  }

  function search(blocks, query) {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return blocks;
    return blocks.filter((block) => `${block.sourceHeading} ${block.originalText}`.toLowerCase().includes(normalized));
  }

  DNT.journeyBuilder = { chapters, forMode, search };
})();
