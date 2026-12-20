const cipDraftState = {
  synthesis: { strainId: "ESP-01", chemPct: 0, metal: null, mutagenUnits: 0 },
};

function syncOrientation() {
  const isLandscape = window.matchMedia("(orientation: landscape)").matches;
  document.body.dataset.orientation = isLandscape ? "landscape" : "portrait";
}

function setScene(sceneNum, { smooth = true } = {}) {
  const idx = Math.min(8, Math.max(1, Number(sceneNum) || 1));
  document.body.dataset.scene = String(idx);

  const strip = document.querySelector(".cip-nav-strip");
  const buttons = Array.from(document.querySelectorAll(".cip-nav-btn"));

  buttons.forEach((btn) => {
    const active = Number(btn.dataset.scene) === idx;
    btn.classList.toggle("is-active", active);
    if (active) {
      btn.setAttribute("aria-current", "page");
      if (strip && document.body.dataset.orientation === "portrait") {
        const left = btn.offsetLeft - (strip.clientWidth - btn.clientWidth) / 2;
        strip.scrollTo({ left: Math.max(0, left), behavior: smooth ? "smooth" : "auto" });
      }
    } else {
      btn.removeAttribute("aria-current");
    }
  });
}

document.querySelector(".cip-nav-strip")?.addEventListener("click", (e) => {
  const btn = e.target.closest(".cip-nav-btn");
  if (btn) setScene(btn.dataset.scene);
});

document.querySelector(".cip-nav-strip")?.addEventListener(
  "wheel",
  (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.currentTarget.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  },
  { passive: false }
);

document.querySelector(".cip-arena-exit")?.addEventListener("click", () => {
  document.body.dataset.orientation = "portrait";
  setScene(6, { smooth: false });
});

syncOrientation();
window.addEventListener("resize", syncOrientation);
window.addEventListener("orientationchange", syncOrientation);
setScene(document.body.dataset.scene || 1, { smooth: false });
