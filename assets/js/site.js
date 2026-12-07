/* Cuanto — the plates.
   Ink diagrams drawn in SVG: the subject, time as distance,
   technology under the skin, capsules, time-circuits. */

(() => {
  const NS = "http://www.w3.org/2000/svg";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DAY = 864e5;
  const today0 = new Date(); today0.setHours(0, 0, 0, 0);
  const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

  /* ---------- tiny svg kit ---------- */
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const txt = (parent, x, y, s, cls = "", anchor = "start") => {
    const t = el("text", { x, y, class: cls, "text-anchor": anchor }, parent);
    t.textContent = s; return t;
  };
  const svgRoot = (host, vb) => {
    cancelAnimationFrame(host._raf);
    host.innerHTML = "";
    return el("svg", { viewBox: vb, preserveAspectRatio: "xMidYMid meet" }, host);
  };
  const measure = (svg) => {
    svg.querySelectorAll(".draw").forEach((p) => {
      let len = 600;
      try { len = Math.ceil(p.getTotalLength()) + 2; } catch (e) {}
      p.style.setProperty("--len", len);
    });
  };
  const rng = (seed) => {
    let s = 0; for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  };
  // catmull-rom → cubic bezier
  const smooth = (pts, closed = true) => {
    const P = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < P.length - 2; i++) {
      const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return closed ? d + "Z" : d;
  };
  const defs = (svg) => {
    const d = el("defs", {}, svg);
    const f = el("filter", { id: "rough", x: "-5%", y: "-5%", width: "110%", height: "110%" }, d);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: ".9", numOctaves: "2", result: "n", seed: "4" }, f);
    el("feDisplacementMap", { in: "SourceGraphic", in2: "n", scale: "3.2" }, f);
    return d;
  };
  const leader = (g, x1, y1, x2, y2, label, cls = "", anchor = "start") => {
    const red = cls.includes("r") ? "r" : "";
    el("line", { x1, y1, x2, y2, class: `ink thin draw ${red}` }, g);
    el("circle", { cx: x1, cy: y1, r: 2.4, class: `fill pop ${red}` }, g);
    const dx = anchor === "end" ? -6 : anchor === "middle" ? 0 : 6;
    const dy = anchor === "middle" ? (y2 < y1 ? -8 : 16) : 4;
    return txt(g, x2 + dx, y2 + dy, label, cls + " pop", anchor);
  };

  /* ---------- the subject (a standing figure) ---------- */
  const HALF = [[5,31],[6,38],[16,42],[24,46],[27,54],[28,70],[30,92],[32,116],[33,132],[32,142],[28,144],[26,134],[24,112],[22,86],[19,64],[17,72],[16,92],[15,106],[17,122],[17,150],[15,186],[13,226],[16,240],[15,245],[6,245],[5,236],[5,200],[4,160],[2,132]];
  const figurePts = () => [...HALF, [0, 129], ...HALF.slice().reverse().map(([x, y]) => [-x, y])];
  const figure = (g, cx, top, h, opts = {}) => {
    const s = h / 246;
    const body = smooth(figurePts().map(([x, y]) => [cx + x * s, top + y * s]));
    const grp = el("g", {}, g);
    if (opts.echo) {
      const e = opts.echo;
      el("path", { d: body, class: "ink r thin", transform: `translate(${e},${-e * .4})` }, grp);
      el("ellipse", { cx: cx + e, cy: top + 16 * s - e * .4, rx: 11 * s, ry: 14 * s, class: "ink r thin" }, grp);
    }
    el("path", { d: body, class: "fill", filter: "url(#rough)" }, grp);
    el("ellipse", { cx, cy: top + 16 * s, rx: 11 * s, ry: 14 * s, class: "fill", filter: "url(#rough)" }, grp);
    if (opts.circuit) {
      // technology under the skin: a red nerve-circuit inside the body
      const C = (pts) => el("path", { d: "M" + pts.map(([x, y]) => `${(cx + x * s).toFixed(1)},${(top + y * s).toFixed(1)}`).join(" L"), class: "ink r thin draw", style: "stroke-width:1.1" }, grp);
      const N = (x, y, r = 1.8) => el("circle", { cx: cx + x * s, cy: top + y * s, r: r * s * 1.3, class: "fill r pop" }, grp);
      C([[0, 8], [0, 30], [0, 128]]);
      [[56, 8], [70, 11], [84, 9], [98, 7]].forEach(([y, w]) => { C([[-w, y + 4], [0, y], [w, y + 4]]); N(w, y + 4); N(-w, y + 4); });
      [-1, 1].forEach((d) => {
        C([[0, 42], [d * 16, 44], [d * 25, 52], [d * 27, 80], [d * 29, 110], [d * 30, 138]]); N(d * 30, 138); N(d * 25, 52);
        C([[0, 128], [d * 6, 134], [d * 10, 170], [d * 10, 210], [d * 10, 238]]); N(d * 10, 238); N(d * 10, 170);
      });
      N(0, 16, 2.6); N(0, 60, 2.2); N(0, 100, 2.2);
      el("circle", { cx, cy: top + 16 * s, r: 5 * s, class: "ink r thin" }, grp);
    }
    return grp;
  };

  /* =========================================================
     FIG — the arc: you are a point in time (hero)
     ========================================================= */
  const drawArc = (host, days, title) => {
    const W = 820, H = 620;
    const svg = svgRoot(host, `0 0 ${W} ${H}`); defs(svg);
    const g = el("g", {}, svg);
    const P0 = [30, 610], P1 = [130, 270], P2 = [800, 250];
    const q = (t) => [(1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0], (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1]];
    const samples = []; let L = 0, prev = q(0);
    for (let i = 0; i <= 600; i++) { const p = q(i / 600); L += Math.hypot(p[0] - prev[0], p[1] - prev[1]); samples.push([L, p]); prev = p; }
    const at = (d) => { for (const [l, p] of samples) if (l >= d) return p; return samples[samples.length - 1][1]; };
    const tangent = (d) => { const a = at(Math.max(0, d - 2)), b = at(Math.min(L, d + 2)); return Math.atan2(b[1] - a[1], b[0] - a[0]); };

    const COUNT = 46, TODAY = 13;
    const span = COUNT - TODAY - 3;
    const per = Math.max(1, Math.ceil(days / span));
    const TARGET = TODAY + Math.max(1, Math.round(days / per));
    const step = L / (COUNT + 1);
    let todayPt, targetPt;
    for (let i = 0; i < COUNT; i++) {
      const d = step * (i + 1);
      const [x, y] = at(d);
      const a = tangent(d);
      const nx = Math.sin(a), ny = -Math.cos(a);
      const k = i / COUNT;
      const h = 64 + k * 116, w = 15 + k * 9;
      const bx = x + nx * 24, by = y + ny * 24;
      const cap = el("g", { transform: `translate(${bx.toFixed(1)},${by.toFixed(1)})` }, g);
      if (i === TODAY) {
        el("rect", { x: -w / 2, y: -h, width: w, height: h, rx: w / 2, class: "fill", filter: "url(#rough)" }, cap);
        el("circle", { cx: 0, cy: -h + w * .62, r: w * .3, class: "ink", style: "stroke:var(--paper)" }, cap);
        todayPt = [bx, by - h];
      } else {
        const cls = i < TODAY ? "ink thin dash" : i === TARGET ? "ink r" : "ink thin";
        el("rect", { x: -w / 2, y: -h, width: w, height: h, rx: w / 2, class: cls + " draw", style: `--i:${i}`, fill: "var(--paper)" }, cap).style.fill = "var(--paper)";
        el("circle", { cx: 0, cy: -h + w * .62, r: w * .3, class: cls.replace(" dash", "") + " draw", style: `--i:${i}` }, cap);
        if (i === TARGET) {
          el("rect", { x: -w / 2, y: -h, width: w, height: h, rx: w / 2, class: "fill r pop", opacity: ".9" }, cap);
          el("circle", { cx: 0, cy: -h + w * .62, r: w * .3, class: "ink pop", style: "stroke:var(--paper)" }, cap);
          targetPt = [bx, by - h];
        }
      }
    }
    let dp = "";
    for (let i = 0; i <= 120; i++) { const d = L * i / 120; const [x, y] = at(d); const a = tangent(d); dp += (i ? " L" : "M") + (x - Math.sin(a) * 4).toFixed(1) + "," + (y + Math.cos(a) * 4).toFixed(1); }
    el("path", { d: dp, class: "ink dash" }, g);
    const end = at(L); el("circle", { cx: end[0], cy: end[1] + 4, r: 4.5, class: "fill" }, g);
    el("circle", { cx: P0[0] + 2, cy: P0[1] + 2, r: 4.5, class: "fill" }, g);

    leader(g, todayPt[0] - 2, todayPt[1] - 4, todayPt[0] - 70, todayPt[1] - 100, "This is you", "", "end");
    leader(g, targetPt[0] + 2, targetPt[1] - 4, Math.min(targetPt[0] + 30, 640), targetPt[1] - 70, title.length > 24 ? "This is the date" : title, "r");
    const mid = at(L * .5);
    leader(g, mid[0] + 4, mid[1] + 8, mid[0] + 110, mid[1] + 150, "This is time");
    txt(g, W - 10, H - 6, per === 1 ? "1 capsule = 1 day" : `1 capsule = ${per} days`, "m pop", "end");
    measure(svg);
    return svg;
  };

  /* =========================================================
     FIG — the field: a body inside its own time
     ========================================================= */
  const drawField = (host) => {
    const svg = svgRoot(host, "0 0 600 640"); defs(svg);
    const g = el("g", {}, svg);
    const cx = 300, cy = 330, R = 240, RY = 285;
    const mer = [];
    for (let i = 0; i < 10; i++) mer.push(el("ellipse", { cx, cy, rx: R, ry: RY, class: "ink thin" }, g));
    for (let i = 1; i < 8; i++) {
      const y = -1 + i * 2 / 8, rx = R * Math.sqrt(1 - y * y);
      el("ellipse", { cx, cy: cy + y * RY, rx, ry: rx * .1, class: "ink thin draw", style: `--i:${i * 4}` }, g);
    }
    for (let k = -5; k <= 5; k++) {
      el("path", { d: `M${cx + k * 2},${cy - RY + 6} C${cx + k * 3},${cy - RY + 60} ${cx + k * 16},${cy - RY + 30} ${cx + k * 24},${cy - RY - 4}`, class: "ink thin draw" }, g);
      el("path", { d: `M${cx + k * 2},${cy + RY - 6} C${cx + k * 3},${cy + RY - 60} ${cx + k * 16},${cy + RY - 30} ${cx + k * 24},${cy + RY + 4}`, class: "ink thin draw" }, g);
    }
    figure(g, cx, cy - 175, 350, { echo: 9, circuit: true });
    leader(g, cx + 14, cy - 162, 560, 60, "Signal", "", "end");
    leader(g, cx - 1, cy - 60, 30, 150, "Under the skin", "r", "start");
    leader(g, cx + R * .97, cy + 50, 595, 500, "The field", "", "end");
    measure(svg);
    let ph = 0;
    const spin = () => {
      ph += .004;
      mer.forEach((m, i) => m.setAttribute("rx", Math.abs(Math.cos(ph + i * Math.PI / 10)) * R));
      if (!reduce) host._raf = requestAnimationFrame(spin);
    };
    spin();
    return svg;
  };

  /* =========================================================
     FIG — the section: planes through the subject
     ========================================================= */
  const drawSection = (host) => {
    const svg = svgRoot(host, "0 0 600 600"); defs(svg);
    const g = el("g", {}, svg);
    const cx = 300, cy = 300, R = 120;
    const rnd = rng("section");
    const iso = (pts) => "M" + pts.map((p) => p.join(",")).join(" L") + "Z";
    el("path", { d: iso([[cx - 210, cy - 250], [cx + 40, cy - 200], [cx + 40, cy + 260], [cx - 210, cy + 210]]), class: "ink draw" }, g);
    const dots = el("g", {}, g);
    for (let i = 0; i < 1700; i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * R;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      const shade = .2 + .8 * Math.max(0, (x * .55 + y * .7) / R + .25);
      if (rnd() > shade) continue;
      el("circle", { cx: (cx + x).toFixed(1), cy: (cy + y).toFixed(1), r: (.7 + rnd() * 1.1).toFixed(2), class: "fill" }, dots);
    }
    el("circle", { cx, cy, r: R, class: "ink draw" }, g);
    el("path", { d: iso([[cx - 60, cy - 230], [cx + 220, cy - 270], [cx + 220, cy + 190], [cx - 60, cy + 230]]), class: "ink draw", style: "--d:300ms" }, g);
    const scan = el("g", {}, g);
    el("path", { d: iso([[-260, 0], [20, -70], [260, 0], [-20, 70]]), class: "ink" }, scan);
    const slice = el("ellipse", { cx: 0, cy: 0, rx: R, ry: R * .26, class: "ink r", style: "stroke-width:2" }, scan);
    el("circle", { cx: 0, cy: 0, r: 3.2, class: "fill r" }, scan);
    txt(scan, 266, 4, "Section · now", "r");
    leader(g, cx - R * .7, cy - R * .7, 60, 50, "The subject");
    leader(g, cx + 220, cy - 150, 596, 90, "Plane of the past", "", "end");
    leader(g, cx + 40, cy + 260, 130, 570, "Plane of the future", "", "start");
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
    return svg;
  };

  /* =========================================================
     FIG — the time-circuit: one date, drawn as a sigil
     ========================================================= */
  const drawSigil = (host, seed, label) => {
    const S = 600, c = S / 2;
    const svg = svgRoot(host, `0 0 ${S} ${S}`);
    const g = el("g", {}, svg);
    const r = rng(seed);
    const R1 = 240, R2 = 172, R3 = 64;
    el("circle", { cx: c, cy: c, r: R1, class: "ink draw" }, g);
    el("circle", { cx: c, cy: c, r: R1 - 12, class: "ink thin dash" }, g);
    el("circle", { cx: c, cy: c, r: R2, class: "ink thin draw", style: "--d:200ms" }, g);
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * Math.PI * 2, l = i % 5 ? 6 : 14;
      el("line", { x1: c + Math.cos(a) * R1, y1: c + Math.sin(a) * R1, x2: c + Math.cos(a) * (R1 + l), y2: c + Math.sin(a) * (R1 + l), class: "ink thin" }, g);
    }
    const sec = el("g", {}, g);
    const a0 = -Math.PI / 2, a1 = a0 + Math.PI * (.25 + r() * .3);
    el("path", { d: `M${c},${c} L${c + Math.cos(a0) * R2},${c + Math.sin(a0) * R2} A${R2},${R2} 0 0 1 ${c + Math.cos(a1) * R2},${c + Math.sin(a1) * R2}Z`, class: "fill r", opacity: ".13" }, sec);
    el("line", { x1: c, y1: c, x2: c + Math.cos(a0) * (R1 + 18), y2: c + Math.sin(a0) * (R1 + 18), class: "ink r", style: "stroke-width:1.6" }, sec);
    const n = 7 + Math.floor(r() * 4);
    const nodes = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r() * .4;
      const rr = r() < .5 ? R2 : R2 * (.45 + r() * .4);
      nodes.push([c + Math.cos(a) * rr, c + Math.sin(a) * rr]);
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 2 + Math.floor(r() * (n - 3))) % n;
      const [x1, y1] = nodes[i], [x2, y2] = nodes[j];
      const mx = (x1 + x2) / 2 + (r() - .5) * 140, my = (y1 + y2) / 2 + (r() - .5) * 140;
      el("path", { d: `M${x1},${y1} Q${mx},${my} ${x2},${y2}`, class: `ink ${i % 3 ? "thin" : ""} ${i === 0 ? "r" : ""} draw`, style: `--i:${i * 6}` }, g);
    }
    nodes.forEach(([x, y], i) => {
      el("circle", { cx: x, cy: y, r: 11, class: "ink" }, g).style.fill = "var(--paper)";
      txt(g, x, y + 3.5, String(i + 1), "m", "middle");
    });
    el("circle", { cx: c, cy: c, r: R3, class: "ink" }, g).style.fill = "var(--paper)";
    el("path", { d: `M${c - R3},${c} L${c + R3},${c} M${c},${c - R3} L${c},${c + R3}`, class: "ink thin" }, g);
    el("circle", { cx: c, cy: c, r: 7, class: "fill r" }, g);
    txt(g, c, c - R1 - 30, "The origin", "", "middle");
    txt(g, c, c + R1 + 40, label || "The date", "r", "middle");
    txt(g, c - R1 - 26, c + 4, "Past", "m", "end");
    txt(g, c + R1 + 26, c + 4, "Future", "m", "start");
    measure(svg);
    let t = 0;
    const run = () => { t += .12; sec.setAttribute("transform", `rotate(${t} ${c} ${c})`); if (!reduce) host._raf = requestAnimationFrame(run); };
    run();
    return svg;
  };

  /* =========================================================
     FIG — the instrument: Cuanto, annotated
     ========================================================= */
  const drawDevice = (host) => {
    const svg = svgRoot(host, "0 0 600 640"); defs(svg);
    const g = el("g", {}, svg);
    const x = 190, y = 70, w = 220, h = 470, rx = 38;
    el("rect", { x, y, width: w, height: h, rx, class: "ink draw" }, g);
    el("rect", { x: x + 8, y: y + 8, width: w - 16, height: h - 16, rx: rx - 8, class: "ink thin" }, g);
    el("rect", { x: x + w / 2 - 34, y: y + 18, width: 68, height: 18, rx: 9, class: "fill" }, g);
    const blob = el("path", { class: "ink r dash" }, g);
    const n = el("text", { x: x + 24, y: y + 262, style: "font-family:var(--display);font-weight:800;font-size:112px;text-transform:none" }, g); n.textContent = "47";
    txt(g, x + 28, y + 286, "Days until", "m");
    const tt = el("text", { x: x + 28, y: y + 310, style: "font-family:var(--text);font-weight:400;font-size:19px;text-transform:none" }, g); tt.textContent = "Half marathon";
    txt(g, x + 28, y + 328, "Jan 22 2027", "m");
    el("circle", { cx: x + w / 2, cy: y + h - 64, r: 20, class: "ink" }, g);
    const knob = el("circle", { cx: x + w / 2, cy: y + h - 84, r: 3.5, class: "fill r" }, g);
    const trace = el("path", { d: `M${x + w - rx},${y + h} A${rx},${rx} 0 0 0 ${x + w},${y + h - rx} L${x + w},${y + rx} A${rx},${rx} 0 0 0 ${x + w - rx},${y} L${x + rx},${y} A${rx},${rx} 0 0 0 ${x},${y + rx} L${x},${y + h - rx} A${rx},${rx} 0 0 0 ${x + rx},${y + h} Z`, class: "ink r", style: "stroke-width:2.6" }, g);
    leader(g, x + 30, y + 190, 30, 130, "One number", "", "start");
    leader(g, x + 170, y + 304, 595, 360, "One name", "", "end");
    leader(g, x + 160, y + 150, 595, 110, "Color, like water", "r", "end");
    leader(g, x + w / 2 - 20, y + h - 64, 30, 580, "Turn 3× to keep", "", "start");
    leader(g, x + w, y + h - 140, 595, 520, "Light traces the edge", "r", "end");
    txt(g, 300, 632, "No menus · no close buttons · no account", "m", "middle");
    measure(svg);
    const L = trace.getTotalLength();
    trace.style.strokeDasharray = `${L} ${L}`;
    let t = 0;
    const run = () => {
      t += 1;
      const k = (t % 600) / 600;
      const p = k < .55 ? k / .55 : k < .8 ? 1 : 1 - (k - .8) / .2;
      trace.style.strokeDashoffset = L * (1 - p);
      knob.setAttribute("transform", `rotate(${p * 1080} ${x + w / 2} ${y + h - 64})`);
      const bt = t / 90, pts = [];
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * Math.PI * 2, rr = 62 + Math.sin(bt + i * 1.7) * 14 + Math.sin(bt * .6 + i * 2.9) * 10;
        pts.push([x + 128 + Math.cos(a) * rr * .9, y + 150 + Math.sin(a) * rr * 1.2]);
      }
      blob.setAttribute("d", smooth(pts));
      if (!reduce) host._raf = requestAnimationFrame(run);
    };
    if (reduce) { t = 300; } run();
    return svg;
  };

  /* =========================================================
     FIG — the aura: life, reflected (inspiration head)
     ========================================================= */
  const drawAura = (host) => {
    const svg = svgRoot(host, "0 0 600 600"); defs(svg);
    const g = el("g", {}, svg);
    const cx = 300, cy = 270;
    const r = rng("aura");
    for (let i = 0; i < 32; i++) {
      const a = r() * Math.PI * 2, r0 = 40 + r() * 30, r1 = 170 + r() * 110;
      const red = i % 7 === 0 ? "r" : "";
      el("line", { x1: cx + Math.cos(a) * r0, y1: cy + Math.sin(a) * r0, x2: cx + Math.cos(a) * r1, y2: cy + Math.sin(a) * r1, class: `ink thin draw ${red}`, style: `--i:${i * 3}` }, g);
      el("circle", { cx: cx + Math.cos(a) * r1, cy: cy + Math.sin(a) * r1, r: 2.6, class: `fill pop ${red}` }, g);
    }
    el("circle", { cx, cy, r: 130, class: "ink thin dash" }, g);
    figure(g, cx - 4, 110, 380, { echo: 14, circuit: true });
    leader(g, cx + 130, cy, 595, 190, "Outward", "", "end");
    leader(g, cx - 4, cy - 150, 90, 90, "Inward", "r", "end");
    measure(svg);
    return svg;
  };

  /* =========================================================
     FIG — the capsule tower (metabolism)
     ========================================================= */
  const drawTowerFig = (host) => {
    const svg = svgRoot(host, "0 0 600 600");
    const g = el("g", {}, svg);
    const cx = 300;
    el("rect", { x: cx - 26, y: 40, width: 52, height: 520, class: "ink draw" }, g);
    for (let y = 60; y < 560; y += 20) el("line", { x1: cx - 26, y1: y, x2: cx + 26, y2: y, class: "ink thin" }, g);
    const r = rng("tower");
    let k = 0;
    for (let row = 0; row < 9; row++) {
      for (const side of [-1, 1]) {
        if (r() < .2 && row !== 4) continue;
        const ang = (r() - .5) * 18 + (side < 0 ? 180 : 0);
        const y = 70 + row * 54;
        const grp = el("g", { transform: `translate(${cx + side * 30},${y}) rotate(${ang})` }, g);
        const isNow = row === 4 && side === 1;
        if (isNow) el("rect", { x: 4, y: -23, width: 120, height: 46, rx: 9, class: "fill r pop" }, grp);
        el("rect", { x: 4, y: -23, width: 120, height: 46, rx: 9, class: (isNow ? "ink r" : "ink") + " draw", style: `--i:${k * 8}` }, grp);
        el("circle", { cx: 34, cy: 0, r: 13, class: "ink thin draw", style: `--i:${k * 8 + 4};${isNow ? "stroke:var(--paper)" : ""}` }, grp);
        k++;
      }
    }
    leader(g, cx + 156, 286, 590, 250, "Today", "r", "end");
    leader(g, cx, 40, 440, 14, "The core", "", "start");
    measure(svg);
    return svg;
  };

  /* =========================================================
     FIG — the sealed capsule (privacy)
     ========================================================= */
  const drawSeal = (host) => {
    const svg = svgRoot(host, "0 0 600 600"); defs(svg);
    const g = el("g", {}, svg);
    const cx = 300, cy = 300;
    el("circle", { cx, cy, r: 250, class: "ink r dash", style: "stroke-width:1.6" }, g);
    el("rect", { x: cx - 90, y: cy - 170, width: 180, height: 340, rx: 90, class: "ink draw" }, g);
    el("circle", { cx, cy: cy - 90, r: 46, class: "ink draw" }, g);
    const r = rng("seal");
    for (let i = 0; i < 900; i++) {
      const x = (r() - .5) * 160, y = r() * 200;
      if (Math.hypot(x / 82, (y - 100) / 125) > .95 || r() < y / 280) continue;
      el("circle", { cx: cx + x, cy: cy - 20 + y, r: .6 + r() * 1, class: "fill" }, g);
    }
    el("circle", { cx, cy: cy - 90, r: 6, class: "fill r" }, g);
    leader(g, cx + 30, cy + 60, 590, 430, "Your dates", "", "end");
    leader(g, cx + 90, cy - 120, 570, 110, "This device", "", "end");
    leader(g, cx - 177, cy - 177, 10, 30, "Nothing crosses this line", "r", "start");
    measure(svg);
    return svg;
  };

  /* ---------- small glyphs for the legend ---------- */
  const glyph = (host, kind) => {
    const svg = svgRoot(host, "0 0 56 56");
    const c = 28;
    const L = (d, cls = "ink") => el("path", { d, class: cls }, svg);
    const C = (x, y, r, cls = "ink") => el("circle", { cx: x, cy: y, r, class: cls }, svg);
    switch (kind) {
      case "vanish": C(c, c, 22, "ink dash"); C(c, c, 4, "fill r"); break;
      case "one": C(c, c, 22); L(`M${c},2 L${c},54`, "ink thin"); C(c, c, 5, "fill r"); break;
      case "edge": L("M8,8 L48,8 L48,48 L8,48 Z", "ink thin"); L("M48,48 L48,8 L20,8", "ink r"); break;
      case "water": L(smooth([[14, 20], [30, 10], [46, 22], [40, 42], [22, 46], [10, 34]]), "ink r"); break;
      case "focus": L(`M6,22 L46,22 M6,34 L46,34`, "ink"); L(`M10,25 L50,25 M10,37 L50,37`, "ink r thin"); break;
      case "skin": L(`M28,4 L28,52 M28,16 L14,22 M28,16 L42,22 M28,32 L16,40 M28,32 L40,40`, "ink r"); C(c, 16, 3, "fill r"); C(c, 32, 3, "fill r"); break;
      case "flow": L("M4,44 Q20,4 52,12", "ink dash"); C(16, 26, 4, "fill"); C(46, 12, 4.5, "fill r"); break;
    }
  };

  /* =========================================================
     Mount
     ========================================================= */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
  const watch = (n) => { n.classList.remove("in"); void n.offsetWidth; io.observe(n); };

  const FIGS = { field: drawField, section: drawSection, device: drawDevice, aura: drawAura, tower: drawTowerFig, seal: drawSeal };
  document.querySelectorAll("[data-fig]").forEach((host) => {
    const k = host.dataset.fig;
    if (FIGS[k]) FIGS[k](host);
    if (k === "sigil") drawSigil(host, host.dataset.seed || "cuanto", host.dataset.label);
    watch(host);
  });
  document.querySelectorAll("[data-glyph]").forEach((h) => glyph(h, h.dataset.glyph));
  document.querySelectorAll("[data-reveal]").forEach((n) => {
    n.querySelectorAll(".l").forEach((l, i) => { if (!l.style.getPropertyValue("--i")) l.style.setProperty("--i", i); });
    io.observe(n);
  });

  /* ---------- registration: doubled outline settles into the present ---------- */
  const settle = (n) => { n.classList.remove("set"); void n.offsetWidth; setTimeout(() => n.classList.add("set"), 300); };
  document.querySelectorAll(".reg").forEach((n) => { if (!n.dataset.text) n.dataset.text = n.textContent.trim(); settle(n); });

  /* ---------- hero, sigil and capsule tower share the current date ---------- */
  const hero = document.querySelector("[data-hero]");
  const sigilHost = document.querySelector("[data-date-sigil]");
  const towerHost = document.querySelector("[data-tower]");
  const DATES = [
    { off: 47, title: "Half marathon" },
    { off: 6, title: "Grandma's ninetieth" },
    { off: 19, title: "Landing in Kyoto" },
    { off: 102, title: "First swim of summer" },
    { off: 3, title: "Opening night" },
  ];
  const renderTower = (d) => {
    if (!towerHost) return;
    const past = 21, total = Math.max(168, Math.ceil((past + d.off + 22) / 24) * 24);
    if (towerHost.children.length !== total) {
      towerHost.innerHTML = "";
      for (let i = 0; i < total; i++) { const c = document.createElement("i"); c.className = "cap"; c.style.setProperty("--i", i); towerHost.appendChild(c); }
      watch(towerHost);
    }
    [...towerHost.children].forEach((c, i) => {
      c.className = "cap" + (i < past ? " past" : i === past ? " now" : i === past + d.off ? " target" : "");
    });
    const cap = document.querySelector("[data-tower-caption]");
    if (cap) cap.textContent = `${d.off} capsules between you and ${d.title}`;
  };
  const show = (d) => {
    const date = new Date(today0.getTime() + d.off * DAY);
    if (hero) {
      const c = hero.querySelector(".count");
      c.textContent = d.off; c.dataset.text = d.off; settle(c);
      hero.querySelector(".until").textContent = d.off === 1 ? "Day until" : "Days until";
      hero.querySelector(".title").textContent = d.title;
      hero.querySelector(".when").textContent = fmt.format(date).replace(",", "");
      const arc = hero.querySelector("[data-arc]");
      drawArc(arc, d.off, d.title); watch(arc);
    }
    if (sigilHost) { drawSigil(sigilHost, d.title + d.off, `${d.title} · ${d.off} days`); watch(sigilHost); }
    renderTower(d);
  };
  if (hero || sigilHost || towerHost) {
    let k = 0;
    show(DATES[0]);
    if (hero && !reduce) {
      const parts = [".count", ".until", ".title", ".when"].map((s) => hero.querySelector(s));
      parts.forEach((p, i) => { p.classList.add("swap"); p.style.setProperty("--i", i); });
      setInterval(() => {
        if (document.hidden || scrollY > innerHeight * 3) return;
        parts.forEach((p) => p.classList.add("out"));
        setTimeout(() => {
          k = (k + 1) % DATES.length;
          show(DATES[k]);
          parts.forEach((p) => p.classList.remove("out"));
        }, 900);
      }, 9000);
    }
  }

  /* ---------- today, draining ---------- */
  const clock = document.querySelector("[data-today]");
  if (clock) {
    const pad = (n) => String(n).padStart(2, "0");
    const tick = () => {
      const now = new Date(), end = new Date(now); end.setHours(24, 0, 0, 0);
      let s = Math.max(0, Math.floor((end - now) / 1000));
      const h = Math.floor(s / 3600); s -= h * 3600; const m = Math.floor(s / 60); s -= m * 60;
      clock.innerHTML = `${h}<span class="sep">:</span>${pad(m)}<span class="sep">:</span>${pad(s)}`;
    };
    tick(); setInterval(tick, 1000);
  }

  /* ---------- where you are in the year, in the chrome ---------- */
  const coord = document.querySelector("[data-coord]");
  if (coord) {
    const upd = () => {
      const n = new Date(); const day = Math.floor((n - new Date(n.getFullYear(), 0, 0)) / DAY);
      const frac = ((n.getHours() * 60 + n.getMinutes()) / 1440).toFixed(3).slice(1);
      coord.textContent = `You are here · day ${String(day).padStart(3, "0")}${frac}`;
    };
    upd(); setInterval(upd, 30000);
  }

  /* ---------- frame: crop marks; a red line traces the edge once, from the bottom-right ---------- */
  const frame = document.querySelector(".frame");
  if (frame) {
    const draw = () => {
      const w = innerWidth, h = innerHeight, i = 10, m = 9;
      frame.setAttribute("viewBox", `0 0 ${w} ${h}`);
      frame.innerHTML = "";
      el("rect", { x: i, y: i, width: w - i * 2, height: h - i * 2, class: "rule" }, frame);
      [[i, i, -1, -1], [w - i, i, 1, -1], [i, h - i, -1, 1], [w - i, h - i, 1, 1]].forEach(([x, y, dx, dy]) => {
        el("line", { x1: x - dx * 14, y1: y, x2: x + dx * m, y2: y, class: "crop" }, frame);
        el("line", { x1: x, y1: y - dy * 14, x2: x, y2: y + dy * m, class: "crop" }, frame);
      });
      return el("path", { d: `M${w - i},${h - i} L${w - i},${i} L${i},${i} L${i},${h - i} Z`, style: "fill:none;stroke:var(--red);stroke-width:2.2" }, frame);
    };
    let p = draw();
    const L = 2 * (innerWidth + innerHeight);
    p.style.strokeDasharray = L; p.style.strokeDashoffset = reduce ? 0 : L;
    if (!reduce) {
      const t0 = performance.now(), dur = 2600;
      const step = (now) => {
        const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        p.style.strokeDashoffset = L * (1 - e);
        if (k < 1) requestAnimationFrame(step);
        else { p.style.transition = "opacity 2.4s"; setTimeout(() => (p.style.opacity = 0), 500); }
      };
      requestAnimationFrame(step);
    } else p.style.opacity = 0;
    addEventListener("resize", () => { p = draw(); p.style.opacity = 0; });
  }

  /* ---------- chrome that leaves ---------- */
  const chrome = document.querySelector(".chrome");
  if (chrome) {
    let last = 0, idle;
    const wake = () => { chrome.classList.remove("gone"); clearTimeout(idle); idle = setTimeout(() => { if (scrollY > 60) chrome.classList.add("gone"); }, 2600); };
    addEventListener("scroll", () => {
      const y = scrollY;
      if (y > last + 4 && y > 80) chrome.classList.add("gone"); else if (y < last - 4) wake();
      last = y;
    }, { passive: true });
    addEventListener("mousemove", (e) => { if (e.clientY < 110) wake(); }, { passive: true });
  }
})();
