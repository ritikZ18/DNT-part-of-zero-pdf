(() => {
  const DNT = (globalThis.DNT = globalThis.DNT || {});

  function sourceLink(block) {
    const base = block.sourceUrl.split("#")[0];
    return block.sourceAnchor ? `${base}#${encodeURIComponent(block.sourceAnchor)}` : base;
  }

  function validate(blocks) {
    return blocks.every((block) =>
      block.id && block.originalText && block.sourceUrl && block.modified === false && Number.isInteger(block.order) &&
      (block.type !== "image" || Boolean(block.image?.src))
    );
  }

  DNT.sourceMapper = { sourceLink, validate };
})();
