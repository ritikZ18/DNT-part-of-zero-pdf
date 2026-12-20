(() => {
  const DNT = (globalThis.DNT = globalThis.DNT || {});
  let previousOverflow = "";

  function hide() {
    previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
  }

  function restore() {
    document.documentElement.style.overflow = previousOverflow;
  }

  DNT.originalPageManager = { hide, restore };
})();
