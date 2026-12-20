(() => {
  const DNT = (globalThis.DNT = globalThis.DNT || {});
  const CRITICAL = /\b(warning|danger|caution|prerequisite|required|before you begin|must)\b/i;
  const ESSENTIAL = /\b(install|setup|configure|create|run|start|stop|save|exit|command|usage|quickstart|getting started)\b/i;
  const ADVANCED = /\b(advanced|internals|customize|optional|troubleshoot|appendix)\b/i;
  const REFERENCE = /\b(see also|related|further reading|reference|resources)\b/i;

  function classify(block) {
    const text = block.originalText;
    if (CRITICAL.test(text)) return { ...block, priority: "P0", score: 100 };
    if (["command", "instruction"].includes(block.type) || ESSENTIAL.test(text)) return { ...block, priority: "P1", score: 80 };
    if (block.type === "technical") return { ...block, priority: "P2", score: 65 };
    if (REFERENCE.test(text)) return { ...block, priority: "P5", score: 20 };
    if (ADVANCED.test(text)) return { ...block, priority: "P3", score: 40 };
    if (block.type === "image" || block.type === "table" || block.type === "list") return { ...block, priority: "P4", score: 30 };
    if (block.type === "heading" || block.type === "callout") return { ...block, priority: "P1", score: 70 };
    return { ...block, priority: "P2", score: 60 };
  }

  function summary(blocks) {
    return blocks.reduce((counts, block) => {
      counts[block.priority] = (counts[block.priority] || 0) + 1;
      return counts;
    }, { P0: 0, P1: 0, P2: 0, P3: 0, P4: 0, P5: 0 });
  }

  function score(blocks) {
    return blocks.map(classify);
  }

  DNT.priorityEngine = { score, classify, summary };
})();
