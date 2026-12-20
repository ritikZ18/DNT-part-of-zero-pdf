(() => {
  const DNT = (globalThis.DNT = globalThis.DNT || {});
  let metrics = {};

  function start(name) {
    metrics[name] = { startedAt: performance.now(), duration: null };
  }

  function end(name) {
    if (!metrics[name]) return 0;
    const duration = performance.now() - metrics[name].startedAt;
    metrics[name].duration = Math.round(duration * 10) / 10;
    return metrics[name].duration;
  }

  function set(name, value) {
    metrics[name] = { value };
  }

  function snapshot() {
    return structuredClone(metrics);
  }

  function reset() {
    metrics = {};
  }

  DNT.resourceMonitor = { start, end, set, snapshot, reset };
})();
