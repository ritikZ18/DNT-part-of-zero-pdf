(() => {
  const DNT = (globalThis.DNT = globalThis.DNT || {});
  const CACHE_KEY = "dntReaderCacheV6";
  const LIMIT = 10;
  const MAX_BYTES = 1_500_000;
  const sessionCache = new Map();

  function hash(value) {
    let output = 2166136261;
    for (let i = 0; i < value.length; i += 1) {
      output ^= value.charCodeAt(i);
      output = Math.imul(output, 16777619);
    }
    return (output >>> 0).toString(36);
  }

  async function keyFor(blocks) {
    const sample = blocks.map((block) => block.originalText).join("\u241e");
    return `${location.origin}${location.pathname}:${hash(sample)}`;
  }

  async function get(key) {
    if (sessionCache.has(key)) return sessionCache.get(key);
    const stored = await chrome.storage.local.get(CACHE_KEY);
    const item = stored[CACHE_KEY]?.[key];
    if (!item) return null;
    item.accessedAt = Date.now();
    sessionCache.set(key, item.value);
    return item.value;
  }

  async function set(key, value) {
    sessionCache.set(key, value);
    const stored = await chrome.storage.local.get(CACHE_KEY);
    const cache = stored[CACHE_KEY] || {};
    cache[key] = { value, accessedAt: Date.now() };
    const entries = [];
    let bytes = 0;
    for (const entry of Object.entries(cache).sort((a, b) => b[1].accessedAt - a[1].accessedAt).slice(0, LIMIT)) {
      const size = new TextEncoder().encode(JSON.stringify(entry)).length;
      if (bytes + size > MAX_BYTES) continue;
      entries.push(entry);
      bytes += size;
    }
    await chrome.storage.local.set({ [CACHE_KEY]: Object.fromEntries(entries) });
  }

  async function clear() {
    await chrome.storage.local.remove(CACHE_KEY);
    sessionCache.clear();
  }

  DNT.cacheManager = { keyFor, get, set, clear, hash };
})();
