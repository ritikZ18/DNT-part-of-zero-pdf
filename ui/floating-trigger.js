(() => {
  const DNT = (globalThis.DNT = globalThis.DNT || {});

  function mount(onClick) {
    if (document.getElementById("dnt-floating-brand")) return;
    const brand = document.createElement("div");
    brand.id = "dnt-floating-brand";
    const button = document.createElement("button");
    button.id = "dnt-floating-trigger";
    button.type = "button";
    button.title = "Start reading journey";
    button.setAttribute("aria-label", "Start DNT reading journey");
    button.innerHTML = '<span class="dnt-float-zero">0</span><span class="dnt-float-name">DNT</span>';
    button.addEventListener("click", onClick);
    const link = document.createElement("a");
    link.id = "dnt-zero-pdf-link";
    link.href = "https://www.zeropdf.com/";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Part of ZeroPDF ↗";
    link.setAttribute("aria-label", "Open ZeroPDF website");
    brand.append(button, link);
    document.documentElement.append(brand);
  }

  DNT.floatingTrigger = { mount };
})();
