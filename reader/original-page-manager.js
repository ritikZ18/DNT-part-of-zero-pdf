(() => {
  const DNT = (globalThis.DNT = globalThis.DNT || {});
  let previousOverflow = "";
  let previousScroll = { x: 0, y: 0 };

  function hide() {
    previousOverflow = document.documentElement.style.overflow;
    previousScroll = { x: scrollX, y: scrollY };
    document.documentElement.style.overflow = "hidden";
  }

  function restore() {
    document.documentElement.style.overflow = previousOverflow;
    scrollTo(previousScroll.x, previousScroll.y);
  }

  DNT.originalPageManager = { hide, restore };
})();
