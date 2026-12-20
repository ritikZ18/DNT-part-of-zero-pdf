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
    if (mode === "essentials") return blocks.filter((block) => ["P0", "P1"].includes(block.priority));
    if (mode === "commands") return blocks.filter((block) => block.type === "command" || block.priority === "P0");
    return blocks;
  }

  function search(blocks, query) {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return blocks;
    return blocks.filter((block) => `${block.sourceHeading} ${block.originalText}`.toLowerCase().includes(normalized));
  }

  DNT.journeyBuilder = { chapters, forMode, search };
})();
