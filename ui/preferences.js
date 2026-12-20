(() => {
  const DNT = (globalThis.DNT = globalThis.DNT || {});
  const KEY = "dntPreferences";
  const defaults = { mode: "journey", theme: "paper", fontSize: 17, chapterIndex: 0 };

  async function load() {
    const stored = await chrome.storage.local.get(KEY);
    return { ...defaults, ...(stored[KEY] || {}) };
  }

  function save(value) {
    return chrome.storage.local.set({ [KEY]: { ...defaults, ...value } });
  }

  DNT.preferences = { load, save, defaults };
})();
