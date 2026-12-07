/* Cuanto — the screen, and its specimens.
   Small live diagrams in ink. The instrument has no color;
   only the dates do (var(--date), set by the flow specimen). */

(() => {
  const NS = "http://www.w3.org/2000/svg";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DAY = 864e5;
  const today0 = new Date(); today0.setHours(0, 0, 0, 0);
  const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
  const root = document.documentElement;
  const BARE = document.body.hasAttribute("data-bare"); // no labels anywhere

  /* The moments being anticipated, each with its own color. */
  // c = deep tone (rgb), l = light tone (hex) of each moment's body of color
  const DATES = [
    { t: "Opening night", d: 3, c: [194, 122, 44], l: "#f2d29a" },
    { t: "Grandma's ninetieth", d: 6, c: [180, 82, 58], l: "#f0b79a" },
    { t: "Landing in Kyoto", d: 19, c: [91, 70, 168], l: "#c9b8ee" },
    { t: "Half marathon", d: 47, c: [47, 95, 143], l: "#a9c8e2" },
    { t: "Goal weight", d: 128, c: [63, 124, 102], l: "#b5cfa8" },
    { t: "Sofia's wedding", d: 160, c: [168, 69, 106], l: "#efb7c6" },
    { t: "Solstice", d: 196, c: [168, 140, 36], l: "#ecdf9c" },
    { t: "Our first anniversary", d: 352, c: [141, 138, 131], l: "#d4d2cc" },
  ];

  /* ---------- tiny svg kit ---------- */
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const txt = (parent, x, y, s, cls = "", anchor = "start") => {
    if (BARE) return null;
    const t = el("text", { x, y, class: cls, "text-anchor": anchor }, parent);
    t.textContent = s; return t;
  };
  const svgRoot = (host, vb) => {
    cancelAnimationFrame(host._raf);
    host.innerHTML = "";
    return el("svg", { viewBox: vb, preserveAspectRatio: "xMidYMid meet" }, host);
  };
  const measure = (svg) => svg.querySelectorAll(".draw").forEach((p) => {
    let len = 600; try { len = Math.ceil(p.getTotalLength()) + 2; } catch (e) {}
    p.style.setProperty("--len", len);
  });
  const rng = (seed) => {
    let s = 0; for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  };
  const smooth = (pts) => {
    const P = [pts[pts.length - 1], ...pts, pts[0], pts[1]];
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < P.length - 2; i++) {
      const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d + "Z";
  };
  const defs = (svg) => {
    const d = el("defs", {}, svg);
    const f = el("filter", { id: "rough", x: "-5%", y: "-5%", width: "110%", height: "110%" }, d);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: ".9", numOctaves: "2", result: "n", seed: "4" }, f);
    el("feDisplacementMap", { in: "SourceGraphic", in2: "n", scale: "3" }, f);
  };
  const leader = (g, x1, y1, x2, y2, label, anchor = "start") => {
    if (BARE) return;
    el("line", { x1, y1, x2, y2, class: "ink thin draw" }, g);
    el("circle", { cx: x1, cy: y1, r: 3, class: "fill pop" }, g);
    txt(g, x2 + (anchor === "end" ? -8 : 8), y2 + 7, label, "pop", anchor);
  };
  const LABEL = 'style="font-size:20px"';

  /* ---------- the subject ---------- */
  const HALF = [[5,31],[6,38],[16,42],[24,46],[27,54],[28,70],[30,92],[32,116],[33,132],[32,142],[28,144],[26,134],[24,112],[22,86],[19,64],[17,72],[16,92],[15,106],[17,122],[17,150],[15,186],[13,226],[16,240],[15,245],[6,245],[5,236],[5,200],[4,160],[2,132]];
  const figurePts = () => [...HALF, [0, 129], ...HALF.slice().reverse().map(([x, y]) => [-x, y])];
  const figure = (g, cx, top, h, opts = {}) => {
    const s = h / 246;
    const body = smooth(figurePts().map(([x, y]) => [cx + x * s, top + y * s]));
    const grp = el("g", {}, g);
    if (opts.echo) {
      const e = opts.echo;
      el("path", { d: body, class: "ink thin", transform: `translate(${e},${-e * .4})` }, grp);
      el("ellipse", { cx: cx + e, cy: top + 16 * s - e * .4, rx: 11 * s, ry: 14 * s, class: "ink thin" }, grp);
    }
    if (opts.hollow) {
      el("path", { d: body, class: "ink draw" }, grp);
      el("ellipse", { cx, cy: top + 16 * s, rx: 11 * s, ry: 14 * s, class: "ink" }, grp);
    } else {
      el("path", { d: body, class: "fill", filter: "url(#rough)" }, grp);
      el("ellipse", { cx, cy: top + 16 * s, rx: 11 * s, ry: 14 * s, class: "fill", filter: "url(#rough)" }, grp);
    }
    if (opts.circuit) {
      const stroke = opts.hollow ? "ink thin draw" : "ink thin draw";
      const st = opts.hollow ? "" : "stroke:var(--paper)";
      const C = (pts) => el("path", { d: "M" + pts.map(([x, y]) => `${(cx + x * s).toFixed(1)},${(top + y * s).toFixed(1)}`).join(" L"), class: stroke, style: st }, grp);
      const N = (x, y, r = 1.6) => el("circle", { cx: cx + x * s, cy: top + y * s, r: r * s * 1.3, class: "fill pop", style: opts.hollow ? "" : "fill:var(--paper)" }, grp);
      C([[0, 8], [0, 128]]);
      [[56, 8], [70, 11], [84, 9]].forEach(([y, w]) => { C([[-w, y + 4], [0, y], [w, y + 4]]); N(w, y + 4); N(-w, y + 4); });
      [-1, 1].forEach((d) => {
        C([[0, 42], [d * 16, 44], [d * 25, 52], [d * 27, 80], [d * 29, 110], [d * 30, 138]]); N(d * 30, 138);
        C([[0, 128], [d * 6, 134], [d * 10, 170], [d * 10, 238]]); N(d * 10, 238);
      });
      // the one point of color: the date, carried inside
      el("circle", { cx, cy: top + 64 * s, r: 4.2 * s, class: "fill r" }, grp);
    }
    return grp;
  };

  /* =========================================================
     SPECIMEN 01 — the flow of time (3D, canvas)
     Oldest dates enter from below, rise up the back of the
     wheel, crest at the apex (the nearest date), then come
     forward and pass the observer.
     ========================================================= */
  const flow = (host) => {
    const cv = document.createElement("canvas");
    host.appendChild(cv);
    const ctx = cv.getContext("2d");
    const readout = document.querySelector("[data-hero]");
    let W = 0, H = 0, dpr = 1;
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = host.clientWidth; H = host.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size(); addEventListener("resize", size);

    const SLOTS = 10, STEP = Math.PI * 2 / SLOTS;
    const yaw = -0.62, pitch = 0.2, D = 3.1;
    const ink = "22,21,20";
    const proj = (x, y, z) => {
      const x1 = x * Math.cos(yaw) + z * Math.sin(yaw), z1 = -x * Math.sin(yaw) + z * Math.cos(yaw);
      const y2 = y * Math.cos(pitch) - z1 * Math.sin(pitch), z2 = y * Math.sin(pitch) + z1 * Math.cos(pitch);
      const f = Math.min(W, H * 1.25) * .29 * D;
      const s = f / (z2 + D);
      return [W * .5 + x1 * s, H * .53 - y2 * s, z2, s / (f / D)];
    };
    // rim: θ=0 bottom, rising up the back (z>0), apex at π, coming forward (z<0)
    const rim = (x, th) => proj(x, -Math.cos(th), Math.sin(th));
    let phase = 0, apex = -1;
    const col = [47, 107, 69], curCol = col.slice();

    const line = (a, b, alpha, dash) => {
      ctx.strokeStyle = `rgba(${ink},${alpha})`;
      ctx.setLineDash(dash ? [2, 3] : []);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    };
    const label = (x, y, s, align = "left", alpha = .7) => {
      if (BARE) return;
      ctx.fillStyle = `rgba(${ink},${alpha})`;
      ctx.font = `9px "Geist Mono", ui-monospace, monospace`;
      const str = s.toUpperCase().split("").join(String.fromCharCode(8202));
      const w = ctx.measureText(str).width;
      let left = align === "right" ? x - w : align === "center" ? x - w / 2 : x;
      left = Math.max(4, Math.min(W - w - 4, left));
      ctx.textAlign = "left";
      ctx.fillText(str, left, Math.max(10, Math.min(H - 4, y)));
    };

    const frame = (now) => {
      phase = reduce ? STEP * 3.2 : now / 1000 * (STEP / 6.5);
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;

      // the wheel: two rims, a faint center ring, spokes, axle
      const N = 96;
      for (const x of [-.3, .3, 0]) {
        for (let i = 0; i < N; i++) {
          const a = rim(x, i / N * Math.PI * 2), b = rim(x, (i + 1) / N * Math.PI * 2);
          const back = (a[2] + b[2]) / 2 > 0;
          if (x === 0) { if (i % 2) line(a, b, .18, false); continue; }
          line(a, b, back ? .28 : .8, back);
        }
      }
      for (let k = 0; k < 12; k++) {
        const th = k / 12 * Math.PI * 2 + phase;
        for (const x of [-.3, .3]) {
          const hub = proj(x, 0, 0), p = rim(x, th);
          line(hub, p, p[2] > 0 ? .14 : .32, p[2] > 0);
        }
        if (k % 3 === 0) line(rim(-.3, th), rim(.3, th), .3, rim(0, th)[2] > 0);
      }
      line(proj(-.62, 0, 0), proj(.62, 0, 0), .8, false);
      for (const x of [-.3, .3]) { const h = proj(x, 0, 0); ctx.beginPath(); ctx.setLineDash([]); ctx.strokeStyle = `rgba(${ink},.8)`; ctx.arc(h[0], h[1], 3, 0, 7); ctx.stroke(); }

      // the dates, riding the rim
      const nodes = [];
      const base = Math.floor(phase / STEP), off = phase - base * STEP;
      for (let i = 0; i < SLOTS; i++) {
        const th = i * STEP + off;
        if (th > Math.PI * 1.72) continue;
        const g = i - base, L = DATES.length;
        nodes.push({ th, date: DATES[L - 1 - (((g % L) + L) % L)] });
      }
      // nearest to apex wins the readout
      let best = null;
      for (const n of nodes) { const d = Math.abs(n.th - Math.PI); if (!best || d < best.dd) best = { ...n, dd: d }; }

      nodes.sort((a, b) => rim(0, b.th)[2] - rim(0, a.th)[2]); // far first
      for (const n of nodes) {
        const th = n.th;
        let [x, y, z, sc] = rim(0, th);
        let alpha = 1, blur = 0, grow = 1;
        if (th < .35 * Math.PI) alpha = Math.max(0, (th - .05 * Math.PI) / (.3 * Math.PI));
        if (th > 1.18 * Math.PI) {
          const k = Math.min(1, (th - 1.18 * Math.PI) / (.5 * Math.PI));
          grow = 1 + k * 1.9; blur = k * k * 9; alpha = 1 - k * k;
          // leave the rim, toward the observer
          const p = proj(0, -Math.cos(th) * (1 - k * .5), Math.sin(th) - k * 1.1);
          x = p[0]; y = p[1]; sc = p[3];
        }
        const w = 7 * sc * grow, h = 20 * sc * grow;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        if (blur > .3) ctx.filter = `blur(${blur.toFixed(1)}px)`;
        const c = n.date.c;
        ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`;
        ctx.strokeStyle = `rgba(${ink},.9)`; ctx.setLineDash([]);
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x - w / 2, y - h, w, h, w / 2); else ctx.rect(x - w / 2, y - h, w, h);
        ctx.fill(); ctx.stroke();
        ctx.restore();
        if (th > .3 * Math.PI && th < 1.1 * Math.PI && blur < .5) {
          label(x + w / 2 + 6, y - h + 7, `${n.date.d}d`, "left", .45 * alpha);
        }
      }

      if (!BARE) {
      // annotations
      const top = rim(0, Math.PI), bot = rim(0, 0.12 * Math.PI), front = proj(0, -.35, -1.5);
      line([top[0] + 8, top[1] - 4], [top[0] + 70, top[1] - 34], .5, false);
      label(top[0] + 74, top[1] - 36, "Apex · nearest", "left");
      line([bot[0] + 6, bot[1] + 2], [bot[0] + 60, bot[1] + 22], .5, false);
      label(bot[0] + 64, bot[1] + 25, "Entry · oldest", "left");
      label(Math.max(14, front[0] - 30), Math.min(H - 10, front[1] + 30), "Exit · past the observer", "left", .55);
      const ax = proj(-.62, 0, 0);
      label(ax[0] - 8, ax[1] + 3, "Axis · now", "right", .55);

      }
      // readout and the page's color follow the apex
      if (best) {
        const k = DATES.indexOf(best.date);
        if (k !== apex) {
          apex = k;
          col.splice(0, 3, ...best.date.c);
          if (readout) {
            const d = best.date, next = DATES[(k + 1) % DATES.length];
            const block = readout.querySelector("[data-swap]"), ghost = readout.querySelector(".ghost");
            block.classList.add("out"); if (ghost) ghost.style.opacity = 0;
            setTimeout(() => {
              readout.querySelector(".num").textContent = d.d;
              readout.querySelector(".label").textContent = d.d === 1 ? "Day until" : "Days until";
              readout.querySelector(".title").textContent = d.t;
              readout.querySelector(".date").textContent = fmt.format(new Date(today0.getTime() + d.d * DAY)).replace(",", "");
              if (ghost) { ghost.textContent = next.d; ghost.style.opacity = 1; }
              readout.style.setProperty("--light", d.l);
              readout.style.setProperty("--deep", `rgb(${d.c.join(",")})`);
              block.classList.remove("out");
            }, 700);
          }
        }
      }
      for (let i = 0; i < 3; i++) curCol[i] += (col[i] - curCol[i]) * .03;
      root.style.setProperty("--date", `rgb(${curCol.map(Math.round).join(",")})`);
      if (!reduce) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  /* =========================================================
     Small specimens (SVG)
     ========================================================= */
  const drawField = (host) => {
    const svg = svgRoot(host, "0 0 600 600"); defs(svg);
    const g = el("g", {}, svg);
    const cx = 300, cy = 300, R = 220, RY = 262;
    const mer = [];
    for (let i = 0; i < 9; i++) mer.push(el("ellipse", { cx, cy, rx: R, ry: RY, class: "ink thin" }, g));
    for (let i = 1; i < 7; i++) {
      const y = -1 + i * 2 / 7, rx = R * Math.sqrt(1 - y * y);
      el("ellipse", { cx, cy: cy + y * RY, rx, ry: rx * .1, class: "ink thin draw", style: `--i:${i * 4}` }, g);
    }
    figure(g, cx, cy - 160, 320, { circuit: true });
    leader(g, cx + 12, cy - 146, 560, 40, "Signal", "end");
    leader(g, cx, cy - 96, 40, 560, "Under the skin", "start");
    measure(svg);
    let ph = 0;
    const spin = () => {
      ph += .004;
      mer.forEach((m, i) => m.setAttribute("rx", Math.abs(Math.cos(ph + i * Math.PI / 9)) * R));
      if (!reduce) host._raf = requestAnimationFrame(spin);
    };
    spin();
  };

  const drawSection = (host) => {
    const svg = svgRoot(host, "0 0 600 600"); defs(svg);
    const g = el("g", {}, svg);
    const cx = 300, cy = 300, R = 130;
    const rnd = rng("section");
    const iso = (pts) => "M" + pts.map((p) => p.join(",")).join(" L") + "Z";
    el("path", { d: iso([[cx - 200, cy - 230], [cx + 40, cy - 185], [cx + 40, cy + 240], [cx - 200, cy + 195]]), class: "ink thin draw" }, g);
    for (let i = 0; i < 1500; i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * R;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (rnd() > .2 + .8 * Math.max(0, (x * .55 + y * .7) / R + .25)) continue;
      el("circle", { cx: (cx + x).toFixed(1), cy: (cy + y).toFixed(1), r: (.8 + rnd() * 1.2).toFixed(2), class: "fill" }, g);
    }
    el("circle", { cx, cy, r: R, class: "ink draw" }, g);
    el("path", { d: iso([[cx - 60, cy - 215], [cx + 205, cy - 250], [cx + 205, cy + 180], [cx - 60, cy + 215]]), class: "ink thin draw" }, g);
    const scan = el("g", {}, g);
    el("path", { d: iso([[-250, 0], [20, -66], [250, 0], [-20, 66]]), class: "ink thin" }, scan);
    const slice = el("ellipse", { cx: 0, cy: 0, rx: R, ry: R * .26, class: "ink r", style: "stroke-width:2" }, scan);
    txt(scan, 0, -R * .26 - 14, "Now", "", "middle");
    leader(g, cx - R * .7, cy - R * .7, 30, 30, "The subject", "start");
    leader(g, cx + 205, cy + 120, 590, 580, "Plane of the future", "end");
    measure(svg);
    let t = 0;
    const run = () => {
      t += .006;
      const y = Math.sin(t) * R * .85;
      scan.setAttribute("transform", `translate(${cx},${cy + y})`);
      const rx = Math.sqrt(Math.max(0, R * R - y * y));
      slice.setAttribute("rx", rx); slice.setAttribute("ry", rx * .26);
      if (!reduce) host._raf = requestAnimationFrame(run);
    };
    run();
  };

  const drawSigil = (host, seed) => {
    const S = 600, c = S / 2;
    const svg = svgRoot(host, `0 0 ${S} ${S}`);
    const g = el("g", {}, svg);
    const r = rng(seed);
    const R1 = 250, R2 = 180, R3 = 62;
    el("circle", { cx: c, cy: c, r: R1, class: "ink draw" }, g);
    el("circle", { cx: c, cy: c, r: R2, class: "ink thin draw", style: "--d:200ms" }, g);
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * Math.PI * 2, l = i % 5 ? 8 : 18;
      el("line", { x1: c + Math.cos(a) * R1, y1: c + Math.sin(a) * R1, x2: c + Math.cos(a) * (R1 + l), y2: c + Math.sin(a) * (R1 + l), class: "ink thin" }, g);
    }
    const sec = el("g", {}, g);
    el("line", { x1: c, y1: c, x2: c, y2: c - R1 - 26, class: "ink" }, sec);
    const n = 7 + Math.floor(r() * 3), nodes = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r() * .4, rr = r() < .5 ? R2 : R2 * (.45 + r() * .4);
      nodes.push([c + Math.cos(a) * rr, c + Math.sin(a) * rr]);
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 2 + Math.floor(r() * (n - 3))) % n;
      const [x1, y1] = nodes[i], [x2, y2] = nodes[j];
      el("path", { d: `M${x1},${y1} Q${(x1 + x2) / 2 + (r() - .5) * 140},${(y1 + y2) / 2 + (r() - .5) * 140} ${x2},${y2}`, class: `ink ${i % 3 ? "thin" : ""} draw`, style: `--i:${i * 6}` }, g);
    }
    nodes.forEach(([x, y]) => { el("circle", { cx: x, cy: y, r: 12, class: "ink" }, g).style.fill = "var(--paper)"; });
    el("circle", { cx: c, cy: c, r: R3, class: "ink" }, g).style.fill = "var(--paper)";
    el("path", { d: `M${c - R3},${c} L${c + R3},${c} M${c},${c - R3} L${c},${c + R3}`, class: "ink thin" }, g);
    el("circle", { cx: c, cy: c, r: 12, class: "fill r" }, g);
    txt(g, c, 18, "Origin", "", "middle");
    txt(g, 4, c + 7, "Past", "", "start");
    txt(g, S - 4, c + 7, "Future", "", "end");
    nodes.slice(0, 4).forEach(([x, y], i) => txt(g, x, y + 7, String(i + 1), "", "middle"));
    measure(svg);
    let t = 0;
    const run = () => { t += .1; sec.setAttribute("transform", `rotate(${t} ${c} ${c})`); if (!reduce) host._raf = requestAnimationFrame(run); };
    run();
  };

  const drawDevice = (host) => {
    const svg = svgRoot(host, "0 0 600 600");
    const g = el("g", {}, svg);
    const w = 250, h = 520, x = 300 - w / 2, y = 40, rx = 44;
    el("rect", { x, y, width: w, height: h, rx, class: "ink draw" }, g);
    el("rect", { x: x + w / 2 - 38, y: y + 18, width: 76, height: 20, rx: 10, class: "fill" }, g);
    const blob = el("path", { class: "fill r", opacity: ".85" }, g);
    const n = el("text", { x: x + 28, y: y + 300, style: "font-family:var(--display);font-weight:800;font-size:120px;letter-spacing:0;fill:var(--ink)" }, g); n.textContent = "47";
    el("rect", { x: x + 30, y: y + 318, width: 120, height: 9, class: "fill" }, g);
    el("rect", { x: x + 30, y: y + 336, width: 70, height: 6, class: "fill", opacity: ".4" }, g);
    el("circle", { cx: x + w / 2, cy: y + h - 70, r: 22, class: "ink" }, g);
    const knob = el("circle", { cx: x + w / 2, cy: y + h - 92, r: 4, class: "fill" }, g);
    const trace = el("path", { d: `M${x + w - rx},${y + h} A${rx},${rx} 0 0 0 ${x + w},${y + h - rx} L${x + w},${y + rx} A${rx},${rx} 0 0 0 ${x + w - rx},${y} L${x + rx},${y} A${rx},${rx} 0 0 0 ${x},${y + rx} L${x},${y + h - rx} A${rx},${rx} 0 0 0 ${x + rx},${y + h} Z`, class: "ink r", style: "stroke-width:3" }, g);
    measure(svg);
    const L = trace.getTotalLength();
    trace.style.strokeDasharray = `${L} ${L}`;
    let t = reduce ? 300 : 0;
    const run = () => {
      t += 1;
      const k = (t % 600) / 600;
      const p = k < .55 ? k / .55 : k < .8 ? 1 : 1 - (k - .8) / .2;
      trace.style.strokeDashoffset = L * (1 - p);
      knob.setAttribute("transform", `rotate(${p * 1080} ${x + w / 2} ${y + h - 70})`);
      const bt = t / 90, pts = [];
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * Math.PI * 2, rr = 58 + Math.sin(bt + i * 1.7) * 12 + Math.sin(bt * .6 + i * 2.9) * 9;
        pts.push([x + 150 + Math.cos(a) * rr * .9, y + 160 + Math.sin(a) * rr * 1.15]);
      }
      blob.setAttribute("d", smooth(pts));
      if (!reduce) host._raf = requestAnimationFrame(run);
    };
    run();
  };

  const drawAura = (host) => {
    const svg = svgRoot(host, "0 0 600 600"); defs(svg);
    const g = el("g", {}, svg);
    const cx = 300, cy = 280, r = rng("aura");
    for (let i = 0; i < 30; i++) {
      const a = r() * Math.PI * 2, r0 = 50 + r() * 30, r1 = 180 + r() * 100;
      el("line", { x1: cx + Math.cos(a) * r0, y1: cy + Math.sin(a) * r0, x2: cx + Math.cos(a) * r1, y2: cy + Math.sin(a) * r1, class: "ink thin draw", style: `--i:${i * 3}` }, g);
      el("circle", { cx: cx + Math.cos(a) * r1, cy: cy + Math.sin(a) * r1, r: 3.4, class: "fill pop" }, g);
    }
    figure(g, cx, 110, 390, { echo: 12, hollow: true, circuit: true });
    leader(g, cx, 190, 20, 30, "Inward", "start");
    leader(g, cx + 220, cy + 60, 590, 560, "Outward", "end");
    measure(svg);
  };

  const drawTowerFig = (host) => {
    const svg = svgRoot(host, "0 0 600 600");
    const g = el("g", {}, svg);
    const cx = 300;
    el("rect", { x: cx - 26, y: 30, width: 52, height: 540, class: "ink draw" }, g);
    for (let y = 50; y < 570; y += 22) el("line", { x1: cx - 26, y1: y, x2: cx + 26, y2: y, class: "ink thin" }, g);
    const r = rng("tower");
    let k = 0;
    for (let row = 0; row < 9; row++) {
      for (const side of [-1, 1]) {
        if (r() < .2 && row !== 4) continue;
        const ang = (r() - .5) * 18 + (side < 0 ? 180 : 0);
        const grp = el("g", { transform: `translate(${cx + side * 30},${66 + row * 58}) rotate(${ang})` }, g);
        const isDate = row === 4 && side === 1;
        if (isDate) el("rect", { x: 4, y: -24, width: 124, height: 48, rx: 10, class: "fill r" }, grp);
        el("rect", { x: 4, y: -24, width: 124, height: 48, rx: 10, class: "ink draw", style: `--i:${k * 8}` }, grp);
        el("circle", { cx: 36, cy: 0, r: 14, class: "ink thin draw", style: `--i:${k * 8 + 4}` }, grp);
        k++;
      }
    }
    leader(g, cx + 165, 298, 590, 250, "The date", "end");
    leader(g, cx, 30, 470, 14, "Core", "start");
    measure(svg);
  };

  const drawSeal = (host) => {
    const svg = svgRoot(host, "0 0 600 600");
    const g = el("g", {}, svg);
    const cx = 300, cy = 300;
    el("circle", { cx, cy, r: 260, class: "ink thin dash" }, g);
    el("rect", { x: cx - 95, y: cy - 180, width: 190, height: 360, rx: 95, class: "ink draw" }, g);
    el("circle", { cx, cy: cy - 95, r: 48, class: "ink draw" }, g);
    const r = rng("seal");
    for (let i = 0; i < 1000; i++) {
      const x = (r() - .5) * 170, y = r() * 210;
      if (Math.hypot(x / 86, (y - 105) / 130) > .95 || r() < y / 290) continue;
      el("circle", { cx: cx + x, cy: cy - 20 + y, r: .7 + r() * 1.1, class: "fill" }, g);
    }
    el("circle", { cx, cy: cy - 95, r: 9, class: "fill r" }, g);
    leader(g, cx + 40, cy + 70, 590, 470, "Your dates", "end");
    leader(g, cx - 184, cy - 184, 10, 24, "Nothing leaves", "start");
    measure(svg);
  };

  const glyph = (host, kind) => {
    const svg = svgRoot(host, "0 0 56 56");
    const c = 28;
    const L = (d, cls = "ink") => el("path", { d, class: cls }, svg);
    const C = (x, y, r, cls = "ink") => el("circle", { cx: x, cy: y, r, class: cls }, svg);
    switch (kind) {
      case "vanish": C(c, c, 22, "ink dash"); C(c, c, 3.5, "fill"); break;
      case "one": C(c, c, 22); L(`M${c},2 L${c},54`, "ink thin"); C(c, c, 4.5, "fill r"); break;
      case "edge": L("M8,8 L48,8 L48,48 L8,48 Z", "ink thin"); L("M48,48 L48,8 L20,8", "ink"); break;
      case "water": L(smooth([[14, 20], [30, 10], [46, 22], [40, 42], [22, 46], [10, 34]]), "ink"); break;
      case "focus": L(`M6,22 L46,22 M6,34 L46,34`, "ink"); L(`M10,25 L50,25 M10,37 L50,37`, "ink thin"); break;
      case "skin": L(`M28,4 L28,52 M28,16 L14,22 M28,16 L42,22 M28,32 L16,40 M28,32 L40,40`, "ink"); C(c, 24, 3.5, "fill r"); break;
      case "flow": L("M4,44 Q20,4 52,12", "ink dash"); C(16, 26, 3.5, "fill"); C(46, 12, 4.5, "fill r"); break;
    }
  };

  /* =========================================================
     Mount
     ========================================================= */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });

  const FIGS = { field: drawField, section: drawSection, device: drawDevice, aura: drawAura, tower: drawTowerFig, seal: drawSeal };
  document.querySelectorAll("[data-fig]").forEach((host) => {
    const k = host.dataset.fig;
    if (k === "flow") flow(host);
    else if (k === "sigil") drawSigil(host, host.dataset.seed || "cuanto");
    else if (FIGS[k]) FIGS[k](host);
    io.observe(host);
  });
  document.querySelectorAll("[data-glyph]").forEach((h) => glyph(h, h.dataset.glyph));
  document.querySelectorAll("[data-reveal]").forEach((n) => {
    n.querySelectorAll(".l").forEach((l, i) => { if (!l.style.getPropertyValue("--i")) l.style.setProperty("--i", i); });
    io.observe(n);
  });

  function settle(n) { n.classList.remove("set"); void n.offsetWidth; setTimeout(() => n.classList.add("set"), 250); }
  document.querySelectorAll(".reg").forEach((n) => { if (!n.dataset.text) n.dataset.text = n.textContent.trim(); settle(n); });

  /* ---------- static screens carry their own date color ---------- */
  document.querySelectorAll("[data-tone]").forEach((s) => {
    const d = DATES.find((x) => x.t === s.dataset.tone) || DATES[4];
    s.style.setProperty("--light", d.l); s.style.setProperty("--deep", `rgb(${d.c.join(",")})`);
  });
  document.querySelectorAll("[data-days]").forEach((n) => (n.textContent = fmt.format(new Date(today0.getTime() + +n.dataset.days * DAY)).replace(",", "")));

  /* ---------- today, draining ---------- */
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

  /* ---------- the stack opens the pages ---------- */
  const stack = document.querySelector(".stack"), menu = document.querySelector(".menu");
  if (stack && menu) {
    stack.addEventListener("click", () => menu.classList.toggle("open"));
    addEventListener("scroll", () => menu.classList.remove("open"), { passive: true });
  }
})();

/* ---------- tv static ---------- */
(() => {
  const old = document.querySelector(".grain");
  if (!old) return;
  const c = document.createElement("canvas");
  c.className = "grain"; c.setAttribute("aria-hidden", "true");
  old.replaceWith(c);
  const g = c.getContext("2d");
  const S = 1; // css px per static pixel
  const frames = [];
  let w = 0, h = 0;
  const build = () => {
    w = Math.ceil(innerWidth / S); h = Math.ceil(innerHeight / S);
    c.width = w; c.height = h; frames.length = 0;
    for (let f = 0; f < 6; f++) {
      const img = g.createImageData(w, h), d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = Math.random() * 255 | 0;
        d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
      }
      frames.push(img);
    }
  };
  build();
  let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(build, 200); });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { g.putImageData(frames[0], 0, 0); return; }
  let i = 0, last = 0;
  const tick = (now) => {
    if (now - last > 1000 / 24) { g.putImageData(frames[i = (i + 1) % frames.length], 0, 0); last = now; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
