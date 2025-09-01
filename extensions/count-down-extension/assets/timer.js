document.addEventListener("DOMContentLoaded", function () {
  const wrappers = Array.from(document.querySelectorAll(".countdown-wrapper"))
    .filter(w => w.getAttribute("data-preview") !== "true"); // на всякий случай

  if (!wrappers.length) return;

  const timers = [];
  const LABELS_LONG  = { D: "DAYS",  H: "HOURS",  M: "MINUTES",  S: "SECONDS" };
  const LABELS_SHORT = { D: "D",     H: "H",      M: "M",        S: "S" };

  function setScale(t) {
    const w = t.wrapper.clientWidth || 0;
    // 600px → scale 1.0; ограничим 0.6…1.6 (подправь под себя)
    const s = Math.max(0.6, Math.min(1.6, w / 600));
    t.wrapper.style.setProperty("--cdt-scale", s);

    const compact = w < 420;  // короткие подписи D/H/M/S
    const tiny    = w < 360;  // прячем заголовок
    t.compact = compact;
    t.wrapper.classList.toggle("is-compact", compact);
    t.wrapper.classList.toggle("is-tiny", tiny);
  }

  wrappers.forEach(wrapper => {
    const el = wrapper.querySelector(".countdown-timer");
    const endIso = wrapper.dataset.endIso;
    const end = Date.parse(endIso);

    if (!el || isNaN(end)) return;

    const t = {
      wrapper,
      el,
      end,
      expiredText: wrapper.dataset.expiredText || "Time is up!",
      hideOnExpire: String(wrapper.dataset.hideOnExpire) === "true",
      compact: false
    };
    timers.push(t);

    setScale(t);

    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(() => setScale(t));
      ro.observe(wrapper);
    } else {
      // Fallback
      window.addEventListener("resize", () => setScale(t));
    }
  });

  function render(t, ms) {
    if (ms <= 0) {
      if (t.hideOnExpire) {
        t.wrapper.style.display = "none";
      } else {
        t.el.classList.add("expired");
        t.el.textContent = t.expiredText;
      }
      return true;
    }

    const total = Math.floor(ms / 1000);
    const d = Math.floor(total / 86400);
    const h = Math.floor((total % 86400) / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;

    const L = t.compact ? LABELS_SHORT : LABELS_LONG;

    const blocks = [];
    if (d > 0) {
      blocks.push(
        `<div class="countdown-item"><span>${d}</span><small>${L.D}</small></div>`
      );
    }
    blocks.push(
      `<div class="countdown-item"><span>${String(h).padStart(2,"0")}</span><small>${L.H}</small></div>`,
      `<div class="countdown-item"><span>${String(m).padStart(2,"0")}</span><small>${L.M}</small></div>`,
      `<div class="countdown-item"><span>${String(s).padStart(2,"0")}</span><small>${L.S}</small></div>`
    );

    // вставляем двоеточия между блоками
    const withColons = [];
    for (let i = 0; i < blocks.length; i++) {
      withColons.push(blocks[i]);
      if (i < blocks.length - 1) withColons.push(`<div class="countdown-sep">:</div>`);
    }

    t.el.innerHTML = withColons.join("");
    return false;
  }

  function tick() {
    const now = Date.now();
    let active = 0;
    for (const t of timers) {
      const done = render(t, t.end - now);
      if (!done) active++;
    }
    if (active === 0) clearInterval(interval);
  }

  tick();
  const interval = setInterval(tick, 1000);
});
