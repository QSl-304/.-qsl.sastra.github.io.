/* =====================================================================
   SITE BEHAVIOUR  (js/main.js)
   ---------------------------------------------------------------------
   The original website's interactive code: header and index menu, hero
   animation, "why quorum sensing" story, research map, journey line,
   facilities search, gallery filter and viewer, and the
   sideways opportunities strip. Content is NOT stored here: it comes from
   the files in /data, built into the page by js/content.js first.
   Add ?review to the page address to outline every item still marked TODO.
   ===================================================================== */
(() => {
  'use strict';
  /* ================= Helpers ================= */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;
  const wide = q => window.matchMedia(`(min-width: ${q}px)`).matches;
  const header = $('.site-header');
  const headerH = () => header.offsetHeight;
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const pad2 = n => String(n).padStart(2, '0');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rand =(a, b) => a + Math.random() * (b - a);
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };
  if (reduce) root.classList.add('no-anim');
  const flash = el => { if (!el) return; el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); };
  const scrollToEl = (el, offset = 24) => {
    const y = el.getBoundingClientRect().top + window.scrollY - headerH() - offset;
    window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  };

  /* ================= Back to top =================
     Every link to #top (footer "Back to top", the big QSL mark, the logo in the bar)
     scrolls to the very top of the page and moves keyboard focus there. */
  $$('a[href="#top"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    const top = $('#top');
    if (top && top.focus) top.focus({ preventScroll: true });
  }));

  /* ================= Masthead: the small logo appears in the bar once the big one has scrolled away ================= */
  (function masthead() {
    const mast = $('.masthead');
    if (!mast || !hasIO) { header.classList.add('show-brand'); return; }
    new IntersectionObserver(([en]) => header.classList.toggle('show-brand', !en.isIntersecting)).observe(mast);
  })();

  /* ================= Rolling button labels ================= */
  $$('.roll .roll-text').forEach(el => {
    const t = el.textContent.trim();
    el.outerHTML = `<span class="roll-in"><span>${t}</span><span aria-hidden="true">${t}</span></span>`;
  });

  /* ================= Hero headline: split into words for the entrance ================= */
  (function heroWords() {
    let wi = 0;
    $$('.hero-title .s').forEach(s => {
      const words = s.textContent.trim().split(/\s+/);
      s.innerHTML = words.map(w => `<span class="w"><span style="--wi:${wi++}">${w}</span></span>`).join(' ');
    });
  })();

  /* ================= Section index (Index button) ================= */
  (function indexMenu() {
    const btn = $('.header-actions .menu-btn');
    const panel = $('#site-index');
    const close = $('.index-close', panel);
    const open = () => {
      panel.hidden = false;
      document.body.classList.add('no-scroll');
      btn.setAttribute('aria-expanded', 'true');
      requestAnimationFrame(() => panel.classList.add('open'));
      close.focus();
    };
    const shut = (returnFocus = true) => {
      panel.classList.remove('open');
      panel.hidden = true;
      document.body.classList.remove('no-scroll');
      btn.setAttribute('aria-expanded', 'false');
      if (returnFocus) btn.focus();
    };
    btn.addEventListener('click', open);
    close.addEventListener('click', () => shut());
    panel.addEventListener('click', e => { if (e.target.closest('a')) shut(false); });
    document.addEventListener('keydown', e => {
      if (panel.hidden) return;
      if (e.key === 'Escape') { shut(); return; }
      if (e.key === 'Tab') {
        const f = $$('a, button', panel), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  })();

  /* ================= Header: Publications drop-down =================
     The small arrow beside "Publications" opens links to Selected publications,
     Books and book chapters, and Patents. It also opens when the mouse rests on it. */
  $$('[data-nav-drop]').forEach(drop => {
    const btn = $('.nav-caret', drop);
    if (!btn) return;
    const set = open => { drop.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); };
    btn.addEventListener('click', () => set(!drop.classList.contains('is-open')));
    drop.addEventListener('click', e => {
      const a = e.target.closest('.nav-menu a');
      if (!a) return;
      set(false);
      a.blur();
      // Close a menu held open by the mouse until the pointer leaves
      drop.classList.add('no-hover');
      drop.addEventListener('mouseleave', () => drop.classList.remove('no-hover'), { once: true });
    });
    drop.addEventListener('focusout', e => { if (!drop.contains(e.relatedTarget)) set(false); });
    document.addEventListener('click', e => { if (!drop.contains(e.target)) set(false); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && drop.classList.contains('is-open')) { set(false); btn.focus(); }
    });
  });

  /* ================= Current chapter: nav highlight + chapter number ================= */
  (function chapterSpy() {
    if (!hasIO) return;
    const links = $$('.main-nav a[data-sections]');
    const owner = new Map();
    links.forEach(a => a.dataset.sections.split(' ').forEach(id => owner.set(id, a)));
    const badge = $('.header-actions .menu-chap');
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        links.forEach(l => l.removeAttribute('aria-current'));
        const a = owner.get(en.target.id);
        if (a) a.setAttribute('aria-current', 'true');
        if (badge) badge.textContent = en.target.dataset.chap || '00';
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[data-chap]').forEach(s => io.observe(s));
  })();

  /* ================= Headline reveals and highlighter ================= */
  (function reveals() {
    if (reduce || !hasIO) { $$('[data-highlight]').forEach(el => el.classList.add('in')); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -14% 0px' });
    const line = () => { const o = document.createElement('span'); o.className = 'ln'; o.appendChild(document.createElement('span')); return o; };
    $$('main .display').forEach(h => {
      const quiet = h.querySelector('.q');
      const nodes = [...h.childNodes];
      h.textContent = '';
      const l1 = line();
      nodes.filter(n => n !== quiet).forEach(n => l1.firstChild.appendChild(n));
      h.appendChild(l1);
      if (quiet) { const l2 = line(); l2.firstChild.appendChild(quiet); h.appendChild(l2); }
      h.classList.add('rv');
      io.observe(h);
    });
    $$('[data-highlight]').forEach(el => io.observe(el));
  })();

  /* ================= Hero: reticle ticks around the field of view ================= */
  (function reticle() {
    const ring = $('.fov-ring');
    if (!ring) return;
    let h = '';
    for (let i = 0; i < 120; i++) {
      const a = (i * 3 - 90) * Math.PI / 180, long = i % 10 === 0;
      const r1 = long ? 47.9 : 48.6, r2 = 50;
      h += `<line x1="${(50 + Math.cos(a) * r1).toFixed(2)}" y1="${(50 + Math.sin(a) * r1).toFixed(2)}" x2="${(50 + Math.cos(a) * r2).toFixed(2)}" y2="${(50 + Math.sin(a) * r2).toFixed(2)}"/>`;
    }
    ring.innerHTML = `<g stroke="currentColor" stroke-width="${0.22}">${h}</g>`;
  })();

  /* ================= Hero: quorum-sensing model ================= */
  (function heroModel() {
    const fig = $('.hero-fig');
    const dish = fig && $('.fov-dish', fig);
    const canvas = dish && $('canvas', dish);
    const ctx = canvas && canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;
    const fillEl = $('.meter-fill', fig), stateEl = $('.ro-state', fig), countEl = $('[data-cells]', fig);
    const btnAdd = $('[data-sim="add"]', fig), btnDil = $('[data-sim="dilute"]', fig), btnPause = $('[data-sim="pause"]', fig);
    const METER_MAX = 1.6;
    const STATES = {
      off: 'Below threshold: cells act individually.',
      on: 'Above threshold: the population responds together.',
      dilute: 'Culture diluted: the signal falls and the response switches off.'
    };
    const FILL_OFF = [255, 255, 255], FILL_ON = [0, 109, 119], EDGE_OFF = [91, 101, 118], EDGE_ON = [0, 83, 91];
    let S = 0, cx = 0, cy = 0, R = 0, MAX = 34, THRESH = 20, START = 6;
    let cells = [], sigs = [], level = 0, glow = 0, phase = 'grow', phaseT = 0, pending = 0;
    let running = false, paused = false, raf = 0, last = 0, inView = true, stateKey = '';

    const halo = document.createElement('canvas');
    halo.width = halo.height = 64;
    (() => {
      const h = halo.getContext('2d');
      const g = h.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(0,109,119,.30)');
      g.addColorStop(1, 'rgba(0,109,119,0)');
      h.fillStyle = g; h.fillRect(0, 0, 64, 64);
    })();

    const alive = () => { let n = 0; for (const c of cells) if (!c.dying) n++; return n; };
    const mix = (a, b, t, al) => `rgba(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)},${al})`;
    const randPt = () => { const a = rand(0, 6.283), r = Math.sqrt(Math.random()) * (R - 16); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    function keepIn(c) {
      const dx = c.x - cx, dy = c.y - cy, d = Math.hypot(dx, dy), lim = R - 8;
      if (d > lim) { c.x = cx + dx / d * lim; c.y = cy + dy / d * lim; }
    }
    function measure() {
      const r = dish.getBoundingClientRect();
      if (!r.width) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      S = r.width;
      canvas.width = Math.round(S * dpr); canvas.height = Math.round(S * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = cy = S / 2; R = S / 2 - 6;
      MAX = Math.max(22, Math.min(48, Math.round(Math.PI * R * R / 5200)));
      THRESH = Math.round(MAX * 0.6);
      START = Math.max(5, Math.round(MAX * 0.2));
      cells.forEach(keepIn);
    }
    function makeCell(x, y, a) {
      const len = rand(20, 28);
      return { x, y, a: a == null ? rand(0, 6.283) : a, vx: rand(-6, 6), vy: rand(-6, 6), va: 0, len: len * 0.7, target: len, alpha: 0, dying: false, emit: rand(0, 1.6) };
    }
    function seed(n) {
      cells = [];
      for (let i = 0; i < n; i++) { const [x, y] = randPt(); const c = makeCell(x, y); c.alpha = 1; c.len = c.target; cells.push(c); }
    }
    function divide() {
      const live = cells.filter(c => !c.dying);
      if (!live.length) return;
      const p = live[(Math.random() * live.length) | 0];
      const dx = Math.cos(p.a), dy = Math.sin(p.a), d = p.len * 0.4;
      const child = makeCell(p.x + dx * d, p.y + dy * d, p.a + rand(-.3, .3));
      p.x -= dx * d * 0.5; p.y -= dy * d * 0.5; p.len = p.target * 0.7;
      keepIn(child); cells.push(child);
    }
    function dilute(keep) {
      const live = cells.filter(c => !c.dying);
      for (let i = live.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [live[i], live[j]] = [live[j], live[i]]; }
      live.slice(keep).forEach(c => { c.dying = true; });
    }
    function emit(c) {
      if (sigs.length > 360) return;
      const a = rand(0, 6.283), s = rand(10, 24);
      sigs.push({ x: c.x, y: c.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: rand(2.2, 3.6) });
    }
    function step(dt) {
      phaseT += dt;
      if (phase === 'grow') {
        pending += 0.12 * alive() * dt;
        while (pending >= 1) { pending--; if (alive() < MAX) divide(); }
        if (alive() >= MAX) { phase = 'hold'; phaseT = 0; }
      } else if (phase === 'hold') {
        if (phaseT > 5) { phase = 'dilute'; phaseT = 0; dilute(START); }
      } else if (phaseT > 4) { phase = 'grow'; phaseT = 0; pending = 0; }
      level += (alive() / THRESH - level) * Math.min(1, dt * 1.6);
      const on = level >= 1;
      glow += ((on ? 1 : 0) - glow) * Math.min(1, dt * (on ? 1.8 : 1.4));
      for (let i = 0; i < cells.length; i++) {
        const a = cells[i];
        for (let j = i + 1; j < cells.length; j++) {
          const b = cells[j], dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
          if (d2 < 400 && d2 > 0.01) {
            const d = Math.sqrt(d2), k = (20 - d) / 20 * 50 * dt, ux = dx / d, uy = dy / d;
            a.vx -= ux * k; a.vy -= uy * k; b.vx += ux * k; b.vy += uy * k;
          }
        }
      }
      for (const c of cells) {
        c.vx += rand(-1, 1) * 26 * dt; c.vy += rand(-1, 1) * 26 * dt;
        const damp = Math.max(0, 1 - 1.4 * dt); c.vx *= damp; c.vy *= damp;
        const dx = c.x - cx, dy = c.y - cy, d = Math.hypot(dx, dy);
        if (d > R - 22) { c.vx -= dx / d * 70 * dt; c.vy -= dy / d * 70 * dt; }
        c.x += c.vx * dt; c.y += c.vy * dt; keepIn(c);
        c.va += rand(-1, 1) * 1.4 * dt; c.va *= Math.max(0, 1 - 1.6 * dt); c.a += c.va * dt;
        if (c.len < c.target) c.len = Math.min(c.target, c.len + dt * 5);
        if (c.dying) c.alpha -= dt / 1.2; else if (c.alpha < 1) c.alpha = Math.min(1, c.alpha + dt / 0.5);
        if (!c.dying) { c.emit -= dt; if (c.emit <= 0) { c.emit = rand(0.8, 1.7); emit(c); } }
      }
      cells = cells.filter(c => !(c.dying && c.alpha <= 0));
      for (const s of sigs) { s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 1 - 0.4 * dt; s.vy *= 1 - 0.4 * dt; s.life += dt; }
      sigs = sigs.filter(s => s.life < s.max && Math.hypot(s.x - cx, s.y - cy) < R);
    }
    function capsule(len, w) {
      const r = w / 2, h = Math.max(0, len / 2 - r);
      ctx.beginPath();
      ctx.moveTo(-h, -r); ctx.lineTo(h, -r);
      ctx.arc(h, 0, r, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(-h, r);
      ctx.arc(-h, 0, r, Math.PI / 2, Math.PI * 1.5);
      ctx.closePath();
    }
    function draw() {
      ctx.clearRect(0, 0, S, S);
      const hz = Math.min(level, METER_MAX) / METER_MAX;
      if (hz > 0.01) {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
        g.addColorStop(0, `rgba(124,58,237,${(0.17 * hz).toFixed(3)})`);
        g.addColorStop(1, `rgba(124,58,237,${(0.04 * hz).toFixed(3)})`);
        ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
      }
      ctx.fillStyle = '#7C3AED';
      for (const s of sigs) {
        ctx.globalAlpha = (1 - s.life / s.max) * 0.8;
        ctx.beginPath(); ctx.arc(s.x, s.y, 1.7, 0, 6.283); ctx.fill();
      }
      if (glow > 0.02) for (const c of cells) { ctx.globalAlpha = glow * Math.max(0, c.alpha); ctx.drawImage(halo, c.x - 30, c.y - 30, 60, 60); }
      ctx.lineWidth = 1.4;
      ctx.fillStyle = mix(FILL_OFF, FILL_ON, glow, 1);
      ctx.strokeStyle = mix(EDGE_OFF, EDGE_ON, glow, 1);
      for (const c of cells) {
        ctx.globalAlpha = Math.max(0, c.alpha);
        ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a); capsule(c.len, 9); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
    function ui() {
      const n = alive();
      if (countEl.textContent !== String(n)) countEl.textContent = n;
      fillEl.style.width = Math.min(1, level / METER_MAX) * 100 + '%';
      const on = level >= 1;
      fillEl.classList.toggle('on', on);
      const key = phase === 'dilute' && !on ? 'dilute' : on ? 'on' : 'off';
      if (key !== stateKey) { stateKey = key; stateEl.textContent = STATES[key]; stateEl.classList.toggle('on', key === 'on'); }
    }
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now; step(dt); draw(); ui();
      raf = requestAnimationFrame(frame);
    }
    const canRun = () => !reduce && !paused && inView && !document.hidden;
    function start() { if (running || !canRun()) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    function still() {
      cells = cells.filter(c => !c.dying);
      cells.forEach(c => { c.alpha = 1; c.len = c.target; });
      level = alive() / THRESH; glow = level >= 1 ? 1 : 0;
      draw(); ui();
    }

    measure();
    if (reduce) { seed(Math.round(THRESH * 1.3)); still(); btnPause.hidden = true; }
    else { seed(Math.round(THRESH * 0.7)); level = alive() / THRESH; draw(); ui(); }

    btnAdd.addEventListener('click', () => {
      for (let i = 0; i < 6 && alive() < MAX + 18; i++) { const [x, y] = randPt(); cells.push(makeCell(x, y)); }
      if (!running) still();
    });
    btnDil.addEventListener('click', () => {
      dilute(START); phase = 'dilute'; phaseT = 0;
      if (!running) still();
    });
    btnPause.addEventListener('click', () => {
      paused = !paused;
      btnPause.setAttribute('aria-pressed', String(paused));
      btnPause.querySelector('span').textContent = paused ? 'Play' : 'Pause';
      btnPause.querySelector('use').setAttribute('href', paused ? '#i-play' : '#i-pause');
      paused ? stop() : start();
    });
    dish.addEventListener('pointerdown', e => {
      const r = dish.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (Math.hypot(x - cx, y - cy) > R - 10 || alive() >= MAX + 18) return;
      cells.push(makeCell(x, y));
      if (!running) still();
    });
    const remeasure = () => { measure(); if (!running) { draw(); ui(); } };
    if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(dish);
    else window.addEventListener('resize', remeasure);
    if (hasIO) new IntersectionObserver(([en]) => { inView = en.isIntersecting; inView ? start() : stop(); }).observe(dish);
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
    start();
  })();

  /* ================= 02 Why: illustration that follows the steps ================= */
  (function whyStory() {
    const sec = $('[data-why]');
    if (!sec) return;
    const svg = $('.why-svg', sec);
    const steps = $$('.why-step', sec);
    const tabs = $$('.why-tab', sec);
    const visual = $('.why-visual', sec);
    const capNum = $('.why-cap b', sec), capText = $('.why-cap span', sec);
    const CAPTIONS = [
      'Low density: a few cells and little signal.',
      'Each cell releases signal molecules (purple) and carries receptors that detect them.',
      'More cells, more signal: the shared concentration rises.',
      'Threshold crossed: cells switch on a coordinated response (teal).',
      'Coordinated behaviour, such as building a biofilm on a surface.'
    ];
    const W = 520, FLOOR = 312;
    let s = 7;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const far = (pts, p, d) => pts.every(q => (q.x - p.x) ** 2 + (q.y - p.y) ** 2 > d * d);
    const inInset = p => p.x > 300 && p.y < 205;

    const A = [];
    for (let t = 0; A.length < 5 && t < 6000; t++) { const p = { x: 50 + rnd() * (W - 100), y: 90 + rnd() * 200 }; if (!inInset(p) && far(A, p, 120)) A.push(p); }
    const B = A.slice();
    for (let t = 0; B.length < 24 && t < 9000; t++) { const p = { x: 36 + rnd() * (W - 72), y: 78 + rnd() * 222 }; if (far(B, p, 40)) B.push(p); }
    const C = [];
    for (let d = 26; C.length < B.length && d > 10; d -= 2) {
      for (let t = 0; C.length < B.length && t < 6000; t++) {
        const ang = rnd() * Math.PI, rr = Math.sqrt(rnd());
        const p = { x: 260 + Math.cos(ang) * 150 * rr, y: FLOOR - 12 - Math.sin(ang) * 98 * rr };
        if (far(C, p, d)) C.push(p);
      }
    }
    const bo = B.map((_, i) => i).sort((i, j) => B[i].x - B[j].x);
    const co = C.map((_, i) => i).sort((i, j) => C[i].x - C[j].x);
    const toC = [];
    bo.forEach((bi, k) => { toC[bi] = C[co[k]] || { x: 260, y: FLOOR - 30 }; });

    const defs = svgEl('defs', {}, svg);
    const rg = svgEl('radialGradient', { id: 'ws-hz', cx: '50%', cy: '55%', r: '60%' }, defs);
    svgEl('stop', { offset: '0', 'stop-color': '#7C3AED', 'stop-opacity': '.55' }, rg);
    svgEl('stop', { offset: '1', 'stop-color': '#7C3AED', 'stop-opacity': '0' }, rg);
    svgEl('rect', { class: 'ws-haze', x: 0, y: 40, width: W, height: 300, fill: 'url(#ws-hz)' }, svg);
    svgEl('path', { class: 'ws-matrix', d: `M100 ${FLOOR} A160 112 0 0 1 420 ${FLOOR} Z` }, svg);
    svgEl('line', { class: 'ws-surface', x1: 20, y1: FLOOR, x2: W - 20, y2: FLOOR }, svg);

    const g = svgEl('g', {}, svg);
    B.forEach((p, i) => {
      const c = svgEl('g', { class: 'ws-cell' + (i < A.length ? ' early' : '') }, g);
      const tc = toC[i], r = Math.round(rnd() * 180), cr = Math.round(-30 + rnd() * 60);
      const a = A[i] || p;
      c.setAttribute('style', `--ax:${a.x.toFixed(1)};--ay:${a.y.toFixed(1)};--bx:${p.x.toFixed(1)};--by:${p.y.toFixed(1)};--cx:${tc.x.toFixed(1)};--cy:${tc.y.toFixed(1)};--r:${r};--cr:${cr}`);
      for (let k = 0; k < 3; k++) {
        const ang = rnd() * 6.283, dist = 24 + rnd() * 22;
        const sg = svgEl('circle', { class: 'ws-sig' + (k === 0 ? ' lone' : ''), cx: 0, cy: 0, r: 2.3 }, c);
        sg.setAttribute('style', `--sx:${(Math.cos(ang) * dist).toFixed(1)}px;--sy:${(Math.sin(ang) * dist).toFixed(1)}px;--d:${(-rnd() * 2.6).toFixed(2)}s`);
      }
      svgEl('rect', { class: 'ws-body', x: -13, y: -5, width: 26, height: 10, rx: 5 }, c);
    });

    // meter
    const m = svgEl('g', {}, svg);
    svgEl('text', { class: 'ws-meter-label', x: 20, y: 24 }, m).textContent = 'Signal concentration';
    svgEl('rect', { class: 'ws-meter-track', x: 20, y: 32, width: 160, height: 6, rx: 3 }, m);
    svgEl('rect', { class: 'ws-meter-fill', x: 20, y: 32, width: 160, height: 6, rx: 3 }, m);
    svgEl('rect', { class: 'ws-meter-tick', x: 20 + 160 * 0.62, y: 28, width: 2, height: 14, rx: 1 }, m);
    svgEl('text', { class: 'ws-meter-label', x: 20 + 160 * 0.62 + 6, y: 54 }, m).textContent = 'Threshold';

    // annotation: zoomed view of one cell (step 2)
    const a1 = svgEl('g', { class: 'ws-ann ws-ann-1 ws-inset' }, svg);
    svgEl('circle', { class: 'ring', cx: 432, cy: 100, r: 66 }, a1);
    svgEl('rect', { class: 'cellbig', x: 384, y: 98, width: 96, height: 34, rx: 17 }, a1);
    [404, 432, 460].forEach(x => svgEl('path', { class: 'rec', d: `M${x - 7} 98 v-7 a7 7 0 0 0 14 0 v7 z` }, a1));
    svgEl('circle', { class: 'mol', cx: 432, cy: 88, r: 4 }, a1);
    [[404, 68], [462, 62], [418, 52], [448, 80]].forEach(([x, y]) => svgEl('circle', { class: 'mol', cx: x, cy: y, r: 4 }, a1));
    svgEl('text', { x: 404, y: 26 }, a1).textContent = 'Zoomed in';
    svgEl('path', { d: 'M399 92 L378 70' }, a1);
    svgEl('text', { x: 374, y: 66, 'text-anchor': 'end' }, a1).textContent = 'Receptor';
    svgEl('text', { x: 440, y: 186, 'text-anchor': 'middle' }, a1).textContent = 'Autoinducer (purple)';

    // annotation: coordinated response (step 4)
    const a3 = svgEl('g', { class: 'ws-ann ws-ann-3' }, svg);
    svgEl('text', { x: W - 20, y: 24, 'text-anchor': 'end' }, a3).textContent = 'Shared genes switched on';
    svgEl('text', { x: W - 20, y: 40, 'text-anchor': 'end' }, a3).textContent = 'across the population';

    // annotation: biofilm (step 5)
    const a4 = svgEl('g', { class: 'ws-ann ws-ann-4' }, svg);
    svgEl('path', { d: 'M360 214 L420 160' }, a4);
    svgEl('text', { x: 424, y: 156 }, a4).textContent = 'Biofilm matrix';
    svgEl('text', { x: W - 22, y: FLOOR + 20, 'text-anchor': 'end' }, a4).textContent = 'Surface';

    let current = -1;
    function setState(i) {
      if (i === current) return;
      current = i;
      svg.dataset.state = String(i);
      tabs.forEach((t, k) => t.setAttribute('aria-pressed', String(k === i)));
      steps.forEach((st, k) => st.classList.toggle('is-active', k === i));
      capNum.textContent = `Step ${i + 1}`;
      capText.textContent = CAPTIONS[i];
    }
    setState(0);
    tabs.forEach((t, k) => t.addEventListener('click', () => {
      setState(k);
      const st = steps[k];
      const offset = wide(960) ? window.innerHeight * 0.4 : headerH() + visual.offsetHeight + 12;
      const y = st.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    }));
    if (hasIO) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(en => { if (en.isIntersecting) setState(+en.target.dataset.step); });
      }, { rootMargin: wide(960) ? '-48% 0px -42% 0px' : '-66% 0px -30% 0px' });
      steps.forEach(st => io.observe(st));
    } else steps.forEach(st => st.classList.add('is-active'));
  })();

  /* ================= 03 Research map + related work ================= */
  const areaApi = { select: null };
  (function researchMap() {
    const ra = $('[data-ra]');
    if (!ra) return;
    const items = $$('.ra-item', ra);
    const byArea = new Map(items.map(it => [it.dataset.area, it]));
    const hubItem = items.find(i => i.hasAttribute('data-hub')) || items[0];
    const orbit = items.filter(i => i !== hubItem);
    // Dashed links between themes come from "related" in data/research-areas.js
    const LINKS = [];
    items.forEach(it => (it.dataset.related || '').split(/\s+/).filter(Boolean).forEach(b => LINKS.push([it.dataset.area, b])));
    const QSL = window.QSL || {};
    const FAMILY = QSL.FAMILY || {};

    // Publications for each area come from data/publications.js (via js/content.js)
    const relFor = area => (QSL.pubsFor ? QSL.pubsFor(area) : []);
    const relHTML = list => list.map(p => QSL.pubLineHTML(p)).join('');
    const NONE = QSL.areaEmptyText || 'Research publications in this area will be updated soon.';
    const countText = n => `${n} publication${n === 1 ? '' : 's'}`;

    // list view (phones and tablets): a collapsible publication list under each theme
    items.forEach(it => {
      const list = relFor(it.dataset.area);
      it.insertAdjacentHTML('beforeend', list.length
        ? `<details class="ap-details"><summary>Show publications <span class="c">${list.length}</span></summary><ol class="ap-list">${relHTML(list)}</ol></details>`
        : `<p class="rel-none">${NONE}</p>`);
    });

    // map view
    const R = 37, N = orbit.length;
    const pos = {};
    orbit.forEach((it, i) => {
      const deg = -90 + i * 360 / N;
      const a = deg * Math.PI / 180;
      pos[it.dataset.area] = { x: 50 + R * Math.cos(a), y: 50 + R * Math.sin(a), deg };
    });
    const map = document.createElement('div');
    map.className = 'ra-map';
    const svg = svgEl('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
    map.appendChild(svg);
    svgEl('circle', { class: 'orbit', cx: 50, cy: 50, r: R }, svg);
    // family arcs
    const groups = [];
    orbit.forEach(it => {
      const cl = it.dataset.cluster, last = groups[groups.length - 1];
      if (last && last.cl === cl) last.items.push(it); else groups.push({ cl, items: [it] });
    });
    const pt = deg => { const a = deg * Math.PI / 180; return [50 + R * Math.cos(a), 50 + R * Math.sin(a)]; };
    const arcs = groups.map(gp => {
      const d0 = pos[gp.items[0].dataset.area].deg - 11, d1 = pos[gp.items[gp.items.length - 1].dataset.area].deg + 11;
      const [x0, y0] = pt(d0), [x1, y1] = pt(d1);
      return svgEl('path', { class: 'arc', 'data-cluster': gp.cl, 'data-fam': gp.cl, d: `M${x0.toFixed(2)} ${y0.toFixed(2)} A${R} ${R} 0 ${d1 - d0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}` }, svg);
    });
    const spokes = {};
    orbit.forEach(it => {
      const p = pos[it.dataset.area];
      spokes[it.dataset.area] = svgEl('line', { class: 'spoke', 'data-cluster': it.dataset.cluster, x1: 50, y1: 50, x2: p.x.toFixed(2), y2: p.y.toFixed(2) }, svg);
    });
    const chords = LINKS.filter(([a, b]) => pos[a] && pos[b]).map(([a, b]) => {
      const p = pos[a], q = pos[b];
      const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
      const c = { x: 50 + (mx - 50) * 0.35, y: 50 + (my - 50) * 0.35 };
      const path = svgEl('path', { class: 'chord', d: `M${p.x.toFixed(2)} ${p.y.toFixed(2)} Q${c.x.toFixed(2)} ${c.y.toFixed(2)} ${q.x.toFixed(2)} ${q.y.toFixed(2)}` }, svg);
      return { a, b, path };
    });
    const nodes = [];
    const makeNode = (it, cls, x, y) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'node' + (cls ? ' ' + cls : '');
      b.dataset.area = it.dataset.area;
      b.dataset.cluster = it.dataset.cluster;
      b.setAttribute('aria-pressed', 'false');
      b.style.left = x + '%'; b.style.top = y + '%';
      b.innerHTML = `<span class="pt" aria-hidden="true"></span><span class="nm">${it.querySelector('h3').innerHTML}</span>`;
      map.appendChild(b);
      nodes.push(b);
      return b;
    };
    makeNode(hubItem, 'hub', 50, 50);
    orbit.forEach(it => { const p = pos[it.dataset.area]; makeNode(it, '', p.x.toFixed(2), p.y.toFixed(2)); });

    const panel = document.createElement('div');
    panel.className = 'ra-panel';
    panel.innerHTML = `<p class="cl"><span class="dot"></span><span data-p-cl></span></p><p class="cnt lbl" data-p-cnt></p><h3 data-p-title></h3><p class="desc" data-p-desc></p>
      <div class="ap-head"><p class="rel-head" data-p-pubhead aria-live="polite">Publications</p>
        <label class="search ap-filter" data-p-filterwrap hidden><span class="sr-only">Filter the publications in this area</span><svg class="icon" aria-hidden="true"><use href="#i-search"/></svg><input type="search" placeholder="Filter these publications" data-p-filter></label></div>
      <ol class="ap-list ap-scroll" data-p-rel></ol>
      <p class="rel-none" data-p-none>${NONE}</p>
      <p class="ra-hint">Select any theme in the map to list its publications. Keyboard: Tab to a theme, then Enter.</p>`;
    const filterWrap = $('[data-p-filterwrap]', panel), filterIn = $('[data-p-filter]', panel), pubHead = $('[data-p-pubhead]', panel);
    let current = { name: '', list: [] };
    filterIn.addEventListener('input', () => {
      const q = filterIn.value.trim().toLowerCase();
      let n = 0;
      $$('.ap-item', panel).forEach(li => { const ok = !q || li.textContent.toLowerCase().includes(q); li.hidden = !ok; if (ok) n++; });
      pubHead.textContent = q ? `${n} of ${countText(current.list.length)} in ${current.name}` : `${countText(current.list.length)} in ${current.name}`;
    });

    function select(area) {
      const it = byArea.get(area);
      if (!it) return;
      nodes.forEach(n => n.setAttribute('aria-pressed', String(n.dataset.area === area)));
      const cl = it.dataset.cluster;
      Object.entries(spokes).forEach(([k, l]) => l.classList.toggle('on', area === hubItem.dataset.area ? false : k === area));
      chords.forEach(ch => {
        const on = ch.a === area || ch.b === area;
        ch.path.classList.toggle('on', on);
        ch.path.setAttribute('data-cluster', cl);
      });
      panel.dataset.cluster = cl;
      $('[data-p-cl]', panel).textContent = FAMILY[cl];
      $('[data-p-cnt]', panel).textContent = `Theme ${pad2(items.indexOf(it) + 1)} of ${pad2(items.length)}`;
      $('[data-p-title]', panel).innerHTML = it.querySelector('h3').innerHTML;
      $('[data-p-desc]', panel).innerHTML = it.querySelector('h3 + p').innerHTML;
      const list = relFor(area);
      current = { name: it.querySelector('h3').textContent.trim(), list };
      $('[data-p-rel]', panel).innerHTML = relHTML(list);
      $('[data-p-rel]', panel).hidden = !list.length;
      $('[data-p-rel]', panel).scrollTop = 0;
      $('[data-p-none]', panel).hidden = !!list.length;
      pubHead.textContent = `${countText(list.length)} in ${current.name}`;
      filterIn.value = '';
      filterWrap.hidden = list.length <= 5;
    }
    nodes.forEach(n => {
      n.addEventListener('click', () => select(n.dataset.area));
      n.addEventListener('mouseenter', () => {
        chords.forEach(ch => { if (ch.a === n.dataset.area || ch.b === n.dataset.area) ch.path.style.stroke = 'var(--ink-3)'; });
      });
      n.addEventListener('mouseleave', () => chords.forEach(ch => { ch.path.style.stroke = ''; }));
    });

    // family filter chips
    const legend = $('.legend');
    if (legend) {
      legend.hidden = false;
      const chips = $$('.chip', legend);
      chips.forEach(ch => ch.addEventListener('click', () => {
        const fam = ch.dataset.family;
        chips.forEach(c => c.setAttribute('aria-pressed', String(c === ch)));
        nodes.forEach(n => n.classList.toggle('is-dim', fam !== 'all' && n.dataset.cluster !== fam && !n.classList.contains('hub')));
        items.forEach(it => it.classList.toggle('is-dim', fam !== 'all' && it.dataset.cluster !== fam));
        map.classList.toggle('dim-mode', fam !== 'all');
        arcs.forEach(a => a.classList.toggle('keep', a.dataset.fam === fam));
        if (fam !== 'all') {
          const first = items.find(it => it.dataset.cluster === fam && it !== hubItem);
          if (first) select(first.dataset.area);
        }
      }));
    }

    ra.append(map, panel);
    ra.classList.add('ra--map');
    select(hubItem.dataset.area);

    areaApi.select = area => {
      if (wide(1000)) { select(area); scrollToEl($('#research'), 0); }
      else { const it = byArea.get(area); if (it) { scrollToEl(it, 20); setTimeout(() => flash(it), reduce ? 0 : 650); } }
    };
    areaApi.name = area => { const it = byArea.get(area); return it ? it.querySelector('h3').innerHTML : area; };
    areaApi.cluster = area => { const it = byArea.get(area); return it ? it.dataset.cluster : 'signal'; };
  })();

  /* 07 Selected publications are built and filtered in js/content.js */

  /* ================= 04 Journey: the route draws itself as you scroll ================= */
  const journey = (function () {
    const jw = $('[data-journey]');
    if (!jw) return null;
    const path = $('.j-wave .draw', jw);
    const stations = $$('.station', jw);
    const line = $('.j-line', jw);
    let fracs = stations.map((_, i) => i / stations.length);
    try {
      const total = path.getTotalLength();
      fracs = stations.map((_, i) => {
        const x = i * 200;
        let best = 0, bd = Infinity;
        for (let k = 0; k <= 400; k++) { const l = total * k / 400, p = path.getPointAtLength(l); const d = Math.abs(p.x - x); if (d < bd) { bd = d; best = l; } }
        return best / total;
      });
    } catch (e) {}
    return function update() {
      const vh = window.innerHeight, r = jw.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const desk = wide(960);
      const p = reduce ? 1 : desk ? clamp01((vh * 0.85 - r.top) / (vh * 0.5)) : clamp01((vh * 0.78 - r.top) / Math.max(1, r.height - vh * 0.1));
      jw.style.setProperty('--p', p.toFixed(3));
      if (desk) stations.forEach((st, i) => st.classList.toggle('lit', p >= fracs[i] - 0.004 || p >= 0.999));
      else {
        const lr = line.getBoundingClientRect(), y = lr.top + p * lr.height;
        stations.forEach(st => st.classList.toggle('lit', y >= st.getBoundingClientRect().top + 12 || p >= 0.999));
      }
    };
  })();

  /* 06 Team and alumni are built in js/content.js (a grid, no carousel) */

  /* ================= 06 Current work: enlarge a graphical abstract =================
     The frames are built from data/researchers.js by js/content.js. */
  (function abstracts() {
    const box = $('[data-abstracts]'), dlg = $('[data-ga-dialog]');
    if (!box || !dlg || typeof dlg.showModal !== 'function') return;
    const media = $('.lb-media', dlg), cap = $('figcaption', dlg), cnt = $('[data-lb-count]', dlg);
    let list = [], idx = 0;
    const render = i => {
      idx = (i + list.length) % list.length;
      const b = list[idx], img = $('img', b);
      media.className = 'lb-media lb-ga';
      media.innerHTML = '';
      if (img) { const im = new Image(); im.src = img.src; im.alt = img.alt; media.appendChild(im); }
      cap.innerHTML = `${esc(b.dataset.gaCap || 'Current work')}<span>${esc(b.dataset.gaName || '')}</span>`;
      cnt.innerHTML = `<b>${pad2(idx + 1)}</b> / ${pad2(list.length)}`;
      $$('[data-lb-prev], [data-lb-next]', dlg).forEach(x => { x.hidden = list.length < 2; });
    };
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-ga-open]');
      if (!b) return;
      list = $$('[data-ga-open]', box).filter(x => $('img', x));
      const i = list.indexOf(b);
      if (i < 0) return;
      render(i); dlg.showModal();
    });
    $('[data-lb-prev]', dlg).addEventListener('click', () => render(idx - 1));
    $('[data-lb-next]', dlg).addEventListener('click', () => render(idx + 1));
    $('[data-lb-close]', dlg).addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') render(idx - 1);
      if (e.key === 'ArrowRight') render(idx + 1);
    });
  })();

  /* ================= 08 and 09: medals and funding bars grow in when scrolled into view ================= */
  (function growIn() {
    const els = $$('.medals, .fund');
    if (reduce || !hasIO) { els.forEach(el => el.classList.add('in')); return; }
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -12% 0px' });
    els.forEach(el => { el.classList.add('will-grow'); io.observe(el); });
  })();

  /* ================= 10 Inside the lab: facilities search ================= */
  (function labDirectory() {
    const lab = $('[data-lab]');
    if (!lab) return;
    const search = $('[data-lab-search]', lab);
    const blocks = $$('[data-block]', lab).map(el => {
      const items = $$('[data-item]', el);
      const chipsBox = $('[data-status-filter]', el);
      const chips = chipsBox ? $$('.chip', chipsBox) : [];
      const state = { el, items, chips, filter: 'all', empty: $('[data-empty]', el), counter: $(`[data-count-for="${el.dataset.block}"]`, lab) };
      chips.forEach(c => {
        const f = c.dataset.filter;
        $('.c', c).textContent = f === 'all' ? items.length : items.filter(i => i.dataset.status === f).length;
        c.addEventListener('click', () => { state.filter = f; chips.forEach(x => x.setAttribute('aria-pressed', String(x === c))); apply(); });
      });
      if (chipsBox) chipsBox.hidden = false;
      return state;
    });
    function apply() {
      const q = search.value.trim().toLowerCase();
      blocks.forEach(b => {
        let n = 0;
        b.items.forEach(it => {
          const ok = (b.filter === 'all' || it.dataset.status === b.filter) && (!q || it.textContent.toLowerCase().includes(q));
          it.hidden = !ok; if (ok) n++;
        });
        if (b.empty) b.empty.hidden = n > 0;
        if (b.counter) b.counter.textContent = n;
      });
    }
    search.addEventListener('input', apply);
    apply();
  })();

  /* ================= 11 Life in the lab: slideshow + photo viewer =================
     The slides are built by js/content.js. A new photo slides in every
     QSL.gallery.seconds (5 by default, data/gallery.js). It waits while the
     visitor points at the photo, uses the keyboard in it, opens the viewer,
     or has paused it, and while the section is off screen. Each photo is
     loaded only shortly before it is shown. */
  (function gallery() {
    const sec = $('[data-gallery]');
    if (!sec) return;
    const box = $('[data-slideshow]', sec), frame = $('[data-ss-frame]', sec);
    const slides = $$('[data-ss-slide]', sec);
    if (!box || !slides.length) return;
    const dlg = $('.lightbox', sec);
    const capEl = $('[data-ss-cap]', box), countEl = $('[data-ss-count]', box), dotsBox = $('[data-ss-dots]', box);
    const playBtn = $('[data-ss-play]', box), prog = $('[data-ss-prog]', box);
    const G = (window.QSL && window.QSL.gallery) || {};
    const secs = Math.min(60, Math.max(2, Number(G.seconds) || 5));
    const n = slides.length;
    box.style.setProperty('--ss-t', secs + 's');
    let cur = 0, timer = 0, userPaused = false, onScreen = !('IntersectionObserver' in window);
    const hold = new Set();

    function load(i) {
      const s = slides[(i + n) % n];
      if (s.dataset.loaded) return;
      s.dataset.loaded = '1';
      const bg = new Image(), im = new Image();
      bg.className = 'ss-bg'; bg.alt = ''; bg.setAttribute('aria-hidden', 'true');
      im.className = 'ss-img'; im.alt = s.dataset.alt || '';
      bg.decoding = im.decoding = 'async';
      im.addEventListener('load', () => s.classList.add('is-ready'));
      im.addEventListener('error', () => { s.classList.add('is-broken'); bg.remove(); im.remove(); });
      bg.src = im.src = s.dataset.src;
      s.append(bg, im);
    }
    const running = () => n > 1 && !userPaused && !hold.size && onScreen && !document.hidden;
    function restart() {
      clearTimeout(timer);
      if (prog) { prog.classList.remove('run'); void prog.offsetWidth; }
      const go = running();
      if (go) { timer = setTimeout(() => show(cur + 1, 1), secs * 1000); if (prog) prog.classList.add('run'); }
      box.classList.toggle('is-paused', !go);
    }
    const setHold = (key, on) => { if (on) hold.add(key); else hold.delete(key); restart(); };

    function show(i, dir) {
      i = (i + n) % n;
      const old = slides[cur], nu = slides[i];
      if (nu !== old) {
        // place the new photo at the side it comes from, then let it slide in
        nu.classList.add('ss-notrans');
        nu.classList.remove('is-left', 'is-right');
        nu.classList.add(dir < 0 ? 'is-left' : 'is-right');
        void nu.offsetWidth;
        nu.classList.remove('ss-notrans', 'is-left', 'is-right');
        nu.classList.add('is-on');
        old.classList.remove('is-on');
        old.classList.add(dir < 0 ? 'is-right' : 'is-left');
        const hadFocus = document.activeElement === old;
        old.setAttribute('aria-hidden', 'true'); old.tabIndex = -1;
        nu.removeAttribute('aria-hidden'); nu.tabIndex = 0;
        if (hadFocus) nu.focus({ preventScroll: true });
      }
      cur = i;
      load(i); load(i + 1);
      const t = [nu.dataset.caption, nu.dataset.date].filter(Boolean).map(esc);
      capEl.innerHTML = t.length ? `${t[0]}${t[1] ? `<span>${t[1]}</span>` : ''}` : '';
      if (countEl) countEl.innerHTML = `<b>${pad2(i + 1)}</b> / ${pad2(n)}`;
      $$('button', dotsBox).forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
      restart();
    }

    if (n > 1) {
      $('[data-ss-controls]', box).hidden = false;
      if (n <= 20) {
        dotsBox.innerHTML = slides.map((s, k) => `<button type="button" aria-label="Show photo ${k + 1}" aria-current="${k === 0}"></button>`).join('');
        dotsBox.hidden = false;
        dotsBox.addEventListener('click', e => { const d = e.target.closest('button'); if (d) { const k = $$('button', dotsBox).indexOf(d); show(k, k < cur ? -1 : 1); } });
      }
      $('[data-ss-prev]', box).addEventListener('click', () => show(cur - 1, -1));
      $('[data-ss-next]', box).addEventListener('click', () => show(cur + 1, 1));
      playBtn.addEventListener('click', () => {
        userPaused = !userPaused;
        playBtn.setAttribute('aria-label', userPaused ? 'Play the slideshow' : 'Pause the slideshow');
        $('use', playBtn).setAttribute('href', userPaused ? '#i-play' : '#i-pause');
        restart();
      });
      // wait while a mouse is over the photo, or the keyboard is used inside the slideshow
      frame.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') setHold('hover', true); });
      frame.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') setHold('hover', false); });
      box.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) setHold('focus', true); });
      box.addEventListener('focusout', e => { if (!box.contains(e.relatedTarget)) setHold('focus', false); });
      box.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1, -1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1, 1); }
      });
      // swipe on phones
      let x0 = null;
      frame.addEventListener('pointerdown', e => { x0 = e.clientX; });
      frame.addEventListener('pointerup', e => {
        if (x0 === null) return;
        const dx = e.clientX - x0; x0 = null;
        if (Math.abs(dx) > 40) { frame.dataset.swiped = '1'; show(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }
      });
      if (!onScreen) new IntersectionObserver(es => { onScreen = es[0].isIntersecting; restart(); }, { threshold: 0.25 }).observe(frame);
      document.addEventListener('visibilitychange', restart);
    }

    // photo viewer: opens on the photo shown, and the slideshow follows the last photo viewed
    if (dlg && typeof dlg.showModal === 'function') {
      const media = $('.lb-media', dlg), cap = $('#lb-title', dlg), cnt = $('[data-lb-count]', dlg);
      let idx = 0;
      const render = i => {
        idx = (i + n) % n;
        const s = slides[idx];
        media.innerHTML = '';
        const im = new Image(); im.src = s.dataset.src; im.alt = s.dataset.alt || ''; media.appendChild(im);
        cap.innerHTML = `${esc(s.dataset.caption || 'Life in the lab')}<span>${esc(s.dataset.date || (s.dataset.caption ? '' : s.dataset.alt || ''))}</span>`;
        cnt.innerHTML = `<b>${pad2(idx + 1)}</b> / ${pad2(n)}`;
      };
      frame.addEventListener('click', e => {
        const s = e.target.closest('[data-ss-slide]');
        if (!s) return;
        if (frame.dataset.swiped) { delete frame.dataset.swiped; return; }
        render(cur); setHold('viewer', true); dlg.showModal();
      });
      const one = n < 2;
      $('[data-lb-prev]', dlg).hidden = one; $('[data-lb-next]', dlg).hidden = one;
      $('[data-lb-prev]', dlg).addEventListener('click', () => render(idx - 1));
      $('[data-lb-next]', dlg).addEventListener('click', () => render(idx + 1));
      $('[data-lb-close]', dlg).addEventListener('click', () => dlg.close());
      dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft') render(idx - 1);
        if (e.key === 'ArrowRight') render(idx + 1);
      });
      dlg.addEventListener('close', () => { if (idx !== cur) show(idx, idx > cur ? 1 : -1); setHold('viewer', false); });
    }
    show(0, 1);
  })();

  /* ================= 12 Opportunities: routes move sideways while pinned ================= */
  const hs = $('[data-hscroll]');
  const hsState = { on: false, max: 0 };
  function setupHS() {
    if (!hs) return;
    const track = $('.hs-track', hs), viewport = $('.hs-viewport', hs), pin = $('.hs-pin', hs);
    const want = !reduce && wide(960);
    hs.classList.toggle('hs-on', want);
    hsState.on = want;
    if (!want) { hs.style.height = ''; track.style.transform = ''; return; }
    hsState.max = Math.max(0, track.scrollWidth - viewport.clientWidth);
    hs.style.height = (pin.offsetHeight + hsState.max) + 'px';
  }
  function updateHS() {
    if (!hs || !hsState.on) return;
    const r = hs.getBoundingClientRect();
    const x = Math.min(Math.max(headerH() - r.top, 0), hsState.max);
    $('.hs-track', hs).style.transform = `translate3d(${-x}px,0,0)`;
    hs.style.setProperty('--hp', hsState.max ? (x / hsState.max).toFixed(3) : 0);
  }
  if (hs) {
    const viewport = $('.hs-viewport', hs);
    $('.hs-track', hs).addEventListener('focusin', e => {
      if (!hsState.on) return;
      viewport.scrollLeft = 0;
      const card = e.target.closest('.opp');
      const x = Math.min(Math.max(card.offsetLeft - 60, 0), hsState.max);
      window.scrollTo({ top: hs.getBoundingClientRect().top + window.scrollY - headerH() + x, behavior: 'auto' });
    });
  }

  /* ================= One scroll loop ================= */
  const prog = $('.progress');
  let ticking = false;
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 8);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    prog.style.setProperty('--sp', max > 0 ? (window.scrollY / max).toFixed(4) : 0);
    if (journey) journey();
    updateHS();
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', () => { setupHS(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { setupHS(); onScroll(); });
  window.addEventListener('load', () => { setupHS(); onScroll(); });
  setupHS();
  onScroll();

  /* ================= Placeholder links + review mode ================= */
  $$('a[href="#"]').forEach(a => {
    a.setAttribute('aria-disabled', 'true');
    a.title = 'Link to be added';
    a.addEventListener('click', e => e.preventDefault());
  });
  if (/[?&]review\b/.test(location.search)) {
    root.classList.add('review');
    const todos = $$('[data-todo]');
    const panel = document.createElement('div');
    panel.className = 'review-panel';
    panel.innerHTML = `<p><b>Review mode:</b> ${todos.length} items need your input<small data-r-msg>Gold outlines mark each one.</small></p><button class="btn btn-primary btn-sm" type="button">Next item</button>`;
    document.body.appendChild(panel);
    let k = -1;
    $('button', panel).addEventListener('click', () => {
      k = (k + 1) % todos.length;
      const el = todos[k];
      el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      $('[data-r-msg]', panel).textContent = `${k + 1} of ${todos.length}: ${el.dataset.todo}`;
      flash(el);
    });
  }
})();
