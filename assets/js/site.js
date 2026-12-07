/* Cuanto — the screen, repeated. Nothing else. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DAY = 864e5;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
  const fmtDate = (d) => fmt.format(new Date(today.getTime() + d * DAY)).replace(",", "");

  // Each moment carries its own color. The instrument has none.
  const COLORS = {
    green: ["#b5cfa8", "#3f7c66"],
    ember: ["#f0b79a", "#b4523a"],
    violet: ["#c9b8ee", "#5b46a8"],
    tide: ["#a9c8e2", "#2f5f8f"],
    dusk: ["#f2d29a", "#c27a2c"],
    rose: ["#efb7c6", "#a8456a"],
    stone: ["#d4d2cc", "#8d8a83"],
  };
  const paint = (el, name) => {
    const c = COLORS[name] || COLORS.green;
    el.style.setProperty("--light", c[0]);
    el.style.setProperty("--deep", c[1]);
  };

  /* reveal each screen as it arrives */
  document.querySelectorAll("[data-reveal]").forEach((n) => n.querySelectorAll(".l").forEach((l, i) => l.style.setProperty("--i", i)));
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.classList.add("in"); }), { threshold: .35 });
  document.querySelectorAll(".screen").forEach((s) => { if (s.dataset.color) paint(s, s.dataset.color); io.observe(s); });

  /* fill dates */
  document.querySelectorAll("[data-days]").forEach((n) => (n.textContent = fmtDate(+n.dataset.days)));

  /* the first screen: moments in rotation, the next one waiting as a ghost */
  const hero = document.querySelector("[data-hero]");
  if (hero) {
    const M = [
      { d: 128, t: "Goal weight", c: "green" },
      { d: 352, t: "Our first anniversary", c: "rose" },
      { d: 6, t: "Grandma's ninetieth", c: "ember" },
      { d: 19, t: "Landing in Kyoto", c: "violet" },
      { d: 47, t: "Half marathon", c: "tide" },
      { d: 3, t: "Opening night", c: "dusk" },
    ];
    const $ = (s) => hero.querySelector(s);
    const block = $("[data-reveal]"), ghost = $(".ghost");
    let k = 0;
    const show = (m, next) => {
      $(".num").textContent = m.d;
      $(".label").textContent = m.d === 1 ? "Day until" : "Days until";
      $(".title").textContent = m.t;
      $(".date").textContent = fmtDate(m.d);
      ghost.textContent = next.d;
      paint(hero, m.c);
    };
    show(M[0], M[1]);
    if (!reduce) setInterval(() => {
      if (document.hidden || scrollY > innerHeight) return;
      block.classList.add("out"); ghost.style.opacity = 0;
      setTimeout(() => {
        k = (k + 1) % M.length;
        show(M[k], M[(k + 1) % M.length]);
        block.classList.remove("out"); ghost.style.opacity = 1;
      }, 900);
    }, 7000);
  }

  /* left of today */
  const clock = document.querySelector("[data-today]");
  if (clock) {
    const pad = (n) => String(n).padStart(2, "0");
    const tick = () => {
      const now = new Date(), end = new Date(now); end.setHours(24, 0, 0, 0);
      let s = Math.max(0, Math.floor((end - now) / 1000));
      const h = Math.floor(s / 3600); s -= h * 3600; const m = Math.floor(s / 60); s -= m * 60;
      clock.textContent = `${h}:${pad(m)}:${pad(s)}`;
    };
    tick(); setInterval(tick, 1000);
  }

  /* the stack opens the pages */
  const stack = document.querySelector(".stack"), menu = document.querySelector(".menu");
  if (stack && menu) {
    stack.addEventListener("click", () => menu.classList.toggle("open"));
    addEventListener("scroll", () => menu.classList.remove("open"), { passive: true });
  }
})();
