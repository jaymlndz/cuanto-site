/* Cuanto — atmosphere.
   field: amoeba bodies in water (WebGL)
   sparks: twinkling scintilla (2D canvas)
   edge: light tracing the display perimeter
   reveal: blur-to-sharp, line by line
   chrome: disappears when not needed */

(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;

  /* ---------- Palettes (date colors) ---------- */
  const PALETTES = {
    ember:  [[0.78, 0.30, 0.24], [0.62, 0.30, 0.42], [0.86, 0.44, 0.22]],
    forest: [[0.20, 0.52, 0.30], [0.12, 0.40, 0.26], [0.42, 0.66, 0.40]],
    violet: [[0.46, 0.32, 0.86], [0.32, 0.20, 0.62], [0.72, 0.52, 0.94]],
    tide:   [[0.18, 0.42, 0.70], [0.10, 0.28, 0.52], [0.40, 0.66, 0.84]],
    dusk:   [[0.86, 0.54, 0.30], [0.72, 0.34, 0.30], [0.95, 0.72, 0.44]],
    bone:   [[0.55, 0.52, 0.48], [0.38, 0.36, 0.34], [0.72, 0.70, 0.66]],
  };
  const target = PALETTES[document.body.dataset.palette || "ember"].map(c => c.slice());
  const current = target.map(c => c.slice());
  let intensity = 0, intensityTarget = 1;
  const setHueVar = () => {
    const c = current[0];
    root.style.setProperty("--hue", c.map(v => Math.round(Math.min(1, v * 1.15) * 255)).join(", "));
  };
  window.cuantoPalette = (name) => {
    const p = PALETTES[name]; if (!p) return;
    p.forEach((c, i) => (target[i] = c.slice()));
  };
  window.cuantoIntensity = (v) => (intensityTarget = v);

  /* ---------- Field (WebGL amoeba) ---------- */
  const field = document.getElementById("field");
  let gl, uni = {}, t0 = performance.now();
  if (field) {
    gl = field.getContext("webgl", { antialias: false, premultipliedAlpha: false });
  }
  if (gl) {
    const vs = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
    const fs = `
      precision highp float;
      uniform vec2 r; uniform float t; uniform vec3 c0; uniform vec3 c1; uniform vec3 c2;
      uniform float k; uniform float s;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+1.),f.x), f.y); }
      float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*n(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return v; }
      vec3 pick(int i){ if(i==0) return c0; if(i==1) return c1; if(i==2) return c2; if(i==3) return c0*.9+c2*.1; return c1*.6+c0*.4; }
      void main(){
        vec2 uv = (gl_FragCoord.xy - .5*r) / r.y;
        uv.y += s;
        float tt = t;
        // water: slow domain warp so bodies finger and part
        vec2 q = vec2(fbm(uv*1.3 + vec2(0., tt*.035)), fbm(uv*1.3 + vec2(5.2, -tt*.03)));
        vec2 w = uv + (q - .5) * .38;
        float f = 0.; vec3 col = vec3(0.);
        float aspect = r.x / r.y;
        for (int i = 0; i < 6; i++) {
          float fi = float(i);
          vec2 c = vec2(
            (.18 + .30*sin(tt*.045*(1.+fi*.23) + fi*1.9)) * min(aspect, 1.6) * .7 + .12,
            .05 + .26*cos(tt*.038*(1.+fi*.31) + fi*2.6)
          );
          float rad = .14 + .045*sin(tt*.09 + fi*1.3);
          float d = length((w - c) * vec2(1., 1.18));
          float m = rad*rad / (d*d + .0015);
          f += m; col += pick(i) * m;
        }
        col /= max(f, 1e-4);
        float body = smoothstep(.28, 1.7, f);
        float inner = fbm(w*2.4 - tt*.02);
        vec3 bg = vec3(.051, .044, .040);
        vec3 o = mix(bg, col * (.85 + .55*inner), body * .9 * k);
        // a faint second light, deep in the water
        o += col * .05 * smoothstep(.0, .9, f) * k;
        // vignette
        float v = smoothstep(1.35, .25, length((gl_FragCoord.xy/r - .5) * vec2(1.2, 1.)));
        o *= mix(.55, 1., v);
        gl_FragColor = vec4(o, 1.);
      }`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ["r", "t", "c0", "c1", "c2", "k", "s"].forEach(n => (uni[n] = gl.getUniformLocation(prog, n)));
  }

  /* ---------- Sparks (scintilla) ---------- */
  const sparks = document.getElementById("sparks");
  const sctx = sparks && sparks.getContext("2d");
  let stars = [];
  const seedStars = (w, h) => {
    const count = Math.round(Math.min(70, (w * h) / 22000));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      size: 1 + Math.random() * 2.2,
      speed: .25 + Math.random() * .9,
      phase: Math.random() * 100,
      sharp: Math.random() < .22,       // the few that flare into crosses
      drift: (Math.random() - .5) * .04,
    }));
  };
  const drawStar = (s, b) => {
    const a = Math.min(1, b);
    sctx.globalAlpha = .25 + .75 * a;
    sctx.fillStyle = "#fff";
    sctx.beginPath(); sctx.arc(s.x, s.y, s.size * .45 * (.6 + a * .5), 0, 6.283); sctx.fill();
    if (s.sharp && a > .05) {
      const L = s.size * 7 * a;
      sctx.globalAlpha = a;
      const g = sctx.createLinearGradient(s.x - L, s.y, s.x + L, s.y);
      g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,255,255,0)");
      sctx.fillStyle = g; sctx.fillRect(s.x - L, s.y - .5, L * 2, 1);
      const g2 = sctx.createLinearGradient(s.x, s.y - L, s.x, s.y + L);
      g2.addColorStop(0, "rgba(255,255,255,0)"); g2.addColorStop(.5, "rgba(255,255,255,1)"); g2.addColorStop(1, "rgba(255,255,255,0)");
      sctx.fillStyle = g2; sctx.fillRect(s.x - .5, s.y - L, 1, L * 2);
    }
  };

  /* ---------- Sizing ---------- */
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = innerWidth, h = innerHeight;
    if (gl) {
      const fd = Math.min(dpr, 1); // field is soft; render at 1x
      field.width = w * fd; field.height = h * fd;
      gl.viewport(0, 0, field.width, field.height);
    }
    if (sctx) {
      sparks.width = w * dpr; sparks.height = h * dpr;
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedStars(w, h);
    }
    drawEdge();
  };

  /* ---------- Edge light ---------- */
  const edge = document.querySelector(".edge");
  let edgeLen = 0;
  function drawEdge() {
    if (!edge) return;
    const w = innerWidth, h = innerHeight, i = 1.5, r = 0;
    edge.setAttribute("viewBox", `0 0 ${w} ${h}`);
    // starts at bottom-right, travels up the right side, across the top, down the left, back along the bottom
    const d = `M ${w - i} ${h - i - r} L ${w - i} ${i} L ${i} ${i} L ${i} ${h - i} L ${w - i} ${h - i}`;
    edge.querySelectorAll("path").forEach(p => p.setAttribute("d", d));
    edgeLen = 2 * (w + h);
    edge.querySelectorAll("path").forEach(p => { p.style.strokeDasharray = edgeLen; });
  }
  const traceEdge = () => {
    if (!edge) return;
    const paths = edge.querySelectorAll("path");
    if (reduce) { edge.classList.add("settled"); return; }
    const dur = 2600, start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - p, 3) * (1 - p * .3);
      paths.forEach(path => (path.style.strokeDashoffset = edgeLen * (1 - e)));
      if (p < 1) requestAnimationFrame(step);
      else setTimeout(() => edge.classList.add("settled"), 500);
    };
    requestAnimationFrame(step);
  };

  /* ---------- Loop ---------- */
  let scrollY = 0;
  const frame = (now) => {
    const t = (now - t0) / 1000;
    // gather color gradually; never pop
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) current[i][j] += (target[i][j] - current[i][j]) * .018;
    intensity += (intensityTarget - intensity) * .012;
    setHueVar();
    if (gl) {
      gl.uniform2f(uni.r, field.width, field.height);
      gl.uniform1f(uni.t, reduce ? 20 : t + 40);
      gl.uniform3fv(uni.c0, current[0]); gl.uniform3fv(uni.c1, current[1]); gl.uniform3fv(uni.c2, current[2]);
      gl.uniform1f(uni.k, intensity);
      gl.uniform1f(uni.s, scrollY / innerHeight * 0.12);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (sctx) {
      sctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const s of stars) {
        s.y += s.drift;
        const raw = Math.sin(t * s.speed + s.phase);
        const b = reduce ? .3 : Math.pow(Math.max(0, raw), s.sharp ? 14 : 3);
        drawStar(s, b);
      }
      sctx.globalAlpha = 1;
    }
    if (!reduce) requestAnimationFrame(frame);
  };

  /* ---------- Reveal ---------- */
  const prepReveal = (el) => {
    el.querySelectorAll(".l").forEach((l, i) => { if (!l.style.getPropertyValue("--i")) l.style.setProperty("--i", i); });
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll("[data-reveal]").forEach(el => { prepReveal(el); io.observe(el); });
  document.querySelectorAll(".gesture").forEach((el, i) => { el.style.setProperty("--i", i); io.observe(el); });

  /* palette per section */
  const pio = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting && e.target.dataset.palette) window.cuantoPalette(e.target.dataset.palette); });
  }, { threshold: 0.5 });
  document.querySelectorAll("main [data-palette]").forEach(s => pio.observe(s));

  /* ---------- Chrome that disappears ---------- */
  const chrome = document.querySelector(".chrome");
  let idle, lastY = 0;
  const wake = () => {
    if (!chrome) return;
    chrome.classList.remove("gone");
    clearTimeout(idle);
    idle = setTimeout(() => { if (scrollY > 40) chrome.classList.add("gone"); }, 2600);
  };
  addEventListener("scroll", () => {
    scrollY = window.scrollY;
    if (chrome) {
      if (scrollY > lastY + 4 && scrollY > 80) chrome.classList.add("gone");
      else if (scrollY < lastY - 4) wake();
    }
    lastY = scrollY;
  }, { passive: true });
  addEventListener("mousemove", (e) => { if (e.clientY < 120) wake(); }, { passive: true });

  addEventListener("resize", resize);
  resize();
  requestAnimationFrame(frame);
  addEventListener("load", traceEdge);
  if (document.readyState === "complete") traceEdge();
})();

/* ---------- Hero: dates in rotation ---------- */
(() => {
  const hero = document.querySelector("[data-hero]");
  if (!hero) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DAY = 864e5;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const DATES = [
    { off: 6,   title: "Grandma's ninetieth birthday dinner", palette: "ember" },
    { off: 47,  title: "Half marathon",                       palette: "forest" },
    { off: 19,  title: "Landing in Kyoto",                    palette: "violet" },
    { off: 102, title: "First swim of the summer",            palette: "tide" },
    { off: 3,   title: "Opening night",                       palette: "dusk" },
  ];
  const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
  const els = {
    count: hero.querySelector(".count"),
    title: hero.querySelector(".title"),
    when: hero.querySelector(".when"),
    until: hero.querySelector(".until"),
  };
  const parts = [els.count, els.until, els.title, els.when];
  parts.forEach((p, i) => { p.classList.add("swap"); p.style.setProperty("--i", i); });
  let k = 0;
  const show = (d) => {
    const date = new Date(today.getTime() + d.off * DAY);
    els.count.textContent = d.off;
    els.until.textContent = d.off === 1 ? "Day until" : "Days until";
    els.title.textContent = d.title;
    els.when.textContent = fmt.format(date).replace(",", "");
    window.cuantoPalette(d.palette);
  };
  show(DATES[0]);
  if (reduce) return;
  setInterval(() => {
    if (window.scrollY > innerHeight * .6) return; // only while seen
    parts.forEach(p => p.classList.add("out"));
    setTimeout(() => {
      k = (k + 1) % DATES.length;
      show(DATES[k]);
      parts.forEach(p => p.classList.remove("out"));
    }, 1100);
  }, 6400);
})();

/* ---------- Today, draining ---------- */
(() => {
  const clock = document.querySelector("[data-today]");
  if (!clock) return;
  const pad = n => String(n).padStart(2, "0");
  const tick = () => {
    const now = new Date();
    const end = new Date(now); end.setHours(24, 0, 0, 0);
    let s = Math.max(0, Math.floor((end - now) / 1000));
    const h = Math.floor(s / 3600); s -= h * 3600;
    const m = Math.floor(s / 60); s -= m * 60;
    clock.innerHTML = `${h}<span class="sep">:</span>${pad(m)}<span class="sep">:</span>${pad(s)}`;
  };
  tick(); setInterval(tick, 1000);
})();
