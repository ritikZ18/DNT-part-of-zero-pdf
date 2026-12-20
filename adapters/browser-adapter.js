(() => {
  const DNT = (globalThis.DNT = globalThis.DNT || {});

  function detect() {
    const userAgent = navigator.userAgent;
    return {
      name: /Edg\//.test(userAgent) ? "edge" : /Chrome\//.test(userAgent) ? "chrome" : "unknown",
      manifestVersion: chrome.runtime.getManifest().manifest_version,
      storage: Boolean(chrome.storage?.local),
      builtInAI: Boolean(globalThis.LanguageModel || globalThis.ai?.languageModel)
    };
  }

  function supportedPage() {
    return ["http:", "https:"].includes(location.protocol) && !document.contentType?.includes("pdf");
  }

  DNT.browserAdapter = { detect, supportedPage };
})();
