(() => {
  const DNT = (globalThis.DNT = globalThis.DNT || {});

  async function transform(blocks, options = {}) {
    // The source-preserving rule-based path remains the default integration contract.
    return { blocks, generated: [], provider: options.provider || "deterministic" };
  }

  DNT.transformationAdapter = { transform };
})();
