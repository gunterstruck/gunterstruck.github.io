// Gemeinsamer Kopfneig-Fuchs Farbwelt-Wechsler (Pastell-Tag <-> Sternennacht)
// Genutzt auf BegleitFuchs-PWA, BegleitFuchs-Portal & SeniorFuchs-PWA (CSP script-src 'self').
(() => {
  const STORAGE_KEY = "gs-theme";
  const HINT_KEY = "fuchs-fox-hint-seen-v1";
  const root = document.documentElement;

  const isEn = () => (root.lang || "de").toLowerCase().startsWith("en");
  const current = () => (root.dataset.theme === "night" ? "night" : "pastel");

  const labelFor = (theme) => {
    if (isEn()) return theme === "night" ? "Starry Night" : "Pastel Day";
    return theme === "night" ? "Sternennacht" : "Pastell-Tag";
  };

  const showToast = (theme) => {
    let el = document.getElementById("fuchsThemeToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "fuchsThemeToast";
      el.className = "fuchs-theme-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = (theme === "night" ? "🌌 " : "☀️ ") + labelFor(theme);
    el.classList.add("is-visible");
    window.clearTimeout(Number(el.dataset.timer || "0"));
    el.dataset.timer = String(
      window.setTimeout(() => el.classList.remove("is-visible"), 1600),
    );
  };

  const apply = (theme, persist, announce) => {
    const next = theme === "night" ? "night" : "pastel";
    root.dataset.theme = next;
    const cs = document.querySelector('meta[name="color-scheme"]');
    const tc = document.querySelector('meta[name="theme-color"]');
    if (cs) cs.content = next === "night" ? "dark" : "light";
    if (tc) tc.content = next === "night" ? "#081326" : "#f8f7ff";
    document.querySelectorAll("[data-fox-theme-toggle]").forEach((btn) => {
      const msg = isEn()
        ? `Switch theme (now ${labelFor(next)})`
        : `Farbwelt wechseln (aktuell ${labelFor(next)})`;
      btn.setAttribute("aria-label", msg);
      btn.setAttribute("title", msg);
      btn.setAttribute("aria-pressed", String(next === "night"));
    });
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* storage blocked */
      }
    }
    if (announce) showToast(next);
  };

  apply(current(), false, false);

  const buttons = Array.from(document.querySelectorAll("[data-fox-theme-toggle]"));
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = current() === "night" ? "pastel" : "night";
      apply(next, true, true);
      try {
        localStorage.setItem(HINT_KEY, "1");
      } catch {
        /* ignore */
      }
    });
  });

  window.addEventListener("storage", (ev) => {
    if (ev.key === STORAGE_KEY && (ev.newValue === "pastel" || ev.newValue === "night")) {
      apply(ev.newValue, false, false);
    }
  });

  // Sanftes einmaliges Kopfneigen beim allerersten Besuch (wie BergFuchs & WattFuchs)
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seen = false;
  try {
    seen = localStorage.getItem(HINT_KEY) === "1";
  } catch {
    seen = false;
  }
  if (!reduced && !seen && buttons.length > 0) {
    window.setTimeout(() => {
      if (document.visibilityState === "hidden") return;
      buttons[0].classList.add("fox-tilt-once");
      window.setTimeout(() => buttons[0].classList.remove("fox-tilt-once"), 950);
    }, 1500);
  }
})();
