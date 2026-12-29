/* =====================================================================
   VISITOR MAP  (js/visitor-map.js)  -  "Our research community across India"
   ---------------------------------------------------------------------
   Draws the map of India from js/india-map-shapes.js and fills it with
   REAL figures from the lab's visitor counter (a Cloudflare Worker, see
   cloudflare-worker/visitor-counter.js). Its address goes in
   visitorCounterUrl in data/site-config.js.

   - Each device is counted once per day (the date of the last count is
     remembered in the browser; nothing else is stored).
   - Browsers that send "Do Not Track" or "Global Privacy Control" are
     not counted, but still see the map.
   - The figures refresh every minute while the map is on screen.
   - With no counter address, the map shows no numbers at all (never
     made-up ones) and says that counting is not connected yet.
   ===================================================================== */
(() => {
  'use strict';
  const box = document.querySelector('[data-visitor-map]');
  const Q = window.QSL || {};
  if (!box || !Q.indiaMap) return;
  const esc = (Q.util && Q.util.esc) || (s => String(s));
  const $ = s => box.querySelector(s);
  const map = Q.indiaMap;
  const base = String((Q.config || {}).visitorCounterUrl || '').trim().replace(/\/+$/, '');
  const connected = /^https?:\/\//i.test(base);
  const nf = new Intl.NumberFormat('en-IN');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const TINY = ['CH', 'DL', 'PY', 'LD', 'DH'];   // too small to point at: they also get a dot
  const COLOURS = ['#D3EBED', '#A3D3D7', '#67B3BA', '#2C8C95', '#006D77'];
  const byId = Object.fromEntries(map.states.map(s => [s.id, s]));
  let data = null;

  /* ---------- draw the map ---------- */
  const svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('viewBox', map.viewBox);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Map of India showing website visitors by state. The same figures are listed in the table "All states and union territories".');
  const gStates = document.createElementNS(SVGNS, 'g');
  const gDots = document.createElementNS(SVGNS, 'g');
  map.states.forEach(s => {
    const p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', s.d);
    p.setAttribute('class', 'st');
    p.dataset.id = s.id;
    gStates.appendChild(p);
    if (TINY.includes(s.id)) {
      const c = document.createElementNS(SVGNS, 'circle');
      c.setAttribute('cx', s.cx); c.setAttribute('cy', s.cy); c.setAttribute('r', 9);
      c.setAttribute('class', 'st-dot');
      c.dataset.id = s.id;
      gDots.appendChild(c);
    }
  });
  svg.append(gStates, gDots);
  $('[data-vm-svg]').appendChild(svg);
  const credit = $('[data-vm-credit]');
  if (credit && map.credit) credit.innerHTML = `${esc(map.credit.replace(/^State boundaries:\s*/i, '').replace(/\s*\(CC BY 4\.0\)/, ''))}, <a href="${esc(map.creditUrl)}" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>`;

  /* ---------- colour scale ---------- */
  function breaks(max) {
    if (max <= 0) return [];
    if (max <= 5) return Array.from({ length: max }, (_, i) => i + 1).slice(-5);
    const out = [];
    for (let k = 0; k < 5; k++) out.push(Math.max(1, Math.round(Math.pow(max, k / 5))));
    return [...new Set(out)];
  }
  let steps = [];
  const colourOf = n => {
    if (!n) return '';
    let i = 0;
    while (i + 1 < steps.length && n >= steps[i + 1]) i++;
    return COLOURS[Math.min(COLOURS.length - 1, i + (COLOURS.length - steps.length))];
  };

  /* ---------- tooltip (mouse hover, finger tap) ---------- */
  const tip = $('[data-vm-tip]');
  const mapBox = $('.reach-map');
  let pinned = null;
  const countText = n => `${nf.format(n)} visitor${n === 1 ? '' : 's'}`;
  function showTip(id, x, y) {
    const s = byId[id];
    if (!s) return;
    const n = data ? (data.states[id] || 0) : null;
    tip.innerHTML = `<b>${esc(s.name)}</b><span>${connected && data ? countText(n) : 'Visitor counting not connected yet'}</span>`;
    tip.hidden = false;
    const r = mapBox.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    let left = x - r.left + 14, top = y - r.top - h - 12;
    if (left + w > r.width) left = x - r.left - w - 14;
    if (top < 0) top = y - r.top + 18;
    tip.style.transform = `translate(${Math.max(0, left)}px, ${Math.max(0, top)}px)`;
    svg.querySelectorAll('.is-on').forEach(el => el.classList.remove('is-on'));
    svg.querySelectorAll(`[data-id="${id}"]`).forEach(el => { el.classList.add('is-on'); if (el.tagName === 'path' && el !== gStates.lastChild) gStates.appendChild(el); });
  }
  function hideTip() {
    tip.hidden = true;
    svg.querySelectorAll('.is-on').forEach(el => el.classList.remove('is-on'));
  }
  svg.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || pinned) return;
    const t = e.target.closest('[data-id]');
    if (t) showTip(t.dataset.id, e.clientX, e.clientY); else hideTip();
  });
  svg.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !pinned) hideTip(); });
  svg.addEventListener('click', e => {
    const t = e.target.closest('[data-id]');
    if (!t || pinned === t.dataset.id) { pinned = null; hideTip(); return; }
    pinned = t.dataset.id;
    showTip(pinned, e.clientX, e.clientY);
  });
  document.addEventListener('click', e => { if (pinned && !mapBox.contains(e.target)) { pinned = null; hideTip(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && pinned) { pinned = null; hideTip(); } });

  /* ---------- figures ---------- */
  const totalEl = $('[data-vm-total]');
  let shownTotal = 0;
  function animateTotal(to) {
    if (reduce || !shownTotal) { shownTotal = to; totalEl.textContent = nf.format(to); return; }
    const from = shownTotal, t0 = performance.now(), dur = 900;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      totalEl.textContent = nf.format(v);
      if (k < 1) requestAnimationFrame(step); else shownTotal = to;
    };
    requestAnimationFrame(step);
  }

  function render(d) {
    data = { total: +d.total || 0, india: +d.india || 0, states: d.states || {}, indiaUnknown: +d.indiaUnknown || 0, outsideIndia: +d.outsideIndia || 0, unknown: +d.unknown || 0, updated: d.updated };
    const max = Math.max(0, ...Object.values(data.states).map(Number));
    steps = breaks(max);
    svg.querySelectorAll('[data-id]').forEach(el => { el.style.fill = colourOf(data.states[el.dataset.id] || 0); });

    animateTotal(data.total);
    const when = data.updated ? new Date(data.updated) : new Date();
    $('[data-vm-sub]').textContent = `${nf.format(data.india)} from India · updated ${when.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    // Legend
    const leg = $('[data-vm-legend]');
    if (!steps.length) leg.innerHTML = '<span class="sw" style="--c:#EEF1F5"></span><span>No visits recorded yet</span>';
    else {
      const offset = COLOURS.length - steps.length;
      leg.innerHTML = '<span class="sw" style="--c:#EEF1F5"></span><span>0</span>' + steps.map((b, i) => {
        const hi = i + 1 < steps.length ? steps[i + 1] - 1 : max;
        const label = hi > b ? `${nf.format(b)}–${nf.format(hi)}` : nf.format(b);
        return `<span class="sw" style="--c:${COLOURS[i + offset]}"></span><span>${label}</span>`;
      }).join('');
    }

    // Top states
    const ranked = Object.entries(data.states).filter(([id, n]) => byId[id] && n > 0).sort((a, b) => b[1] - a[1]);
    const top = $('[data-vm-top]');
    top.innerHTML = ranked.length
      ? ranked.slice(0, 6).map(([id, n]) => `<li><span class="vm-nm">${esc(byId[id].name)}</span><span class="vm-bar" aria-hidden="true"><i style="width:${Math.max(4, Math.round(n / ranked[0][1] * 100))}%"></i></span><span class="vm-n">${nf.format(n)}</span></li>`).join('')
      : '<li class="none">No visits from Indian states recorded yet.</li>';

    // Visits that could not be placed on the map
    $('[data-vm-other]').innerHTML = [
      ['India, state not identified', data.indiaUnknown],
      ['Outside India', data.outsideIndia],
      ['Location unknown', data.unknown]
    ].map(([k, v]) => `<div><dt>${k}</dt><dd>${nf.format(v)}</dd></div>`).join('');

    // Full table
    $('[data-vm-table]').innerHTML = map.states.slice().sort((a, b) => a.name.localeCompare(b.name))
      .map(s => `<tr><th scope="row">${esc(s.name)}</th><td>${nf.format(data.states[s.id] || 0)}</td></tr>`).join('');
    if (pinned) { const s = svg.querySelector(`path[data-id="${pinned}"]`); if (s) { const r = s.getBoundingClientRect(); showTip(pinned, r.left + r.width / 2, r.top + r.height / 2); } }
  }

  function notConnected() {
    box.classList.add('is-off');
    const note = $('[data-vm-note]');
    note.hidden = false;
    note.textContent = 'Live visitor figures will appear here once the lab’s visitor counter is connected.';
    totalEl.textContent = '—';
    $('[data-vm-sub]').textContent = '';
    $('[data-vm-top]').innerHTML = '<li class="none">No figures yet.</li>';
    $('[data-vm-legend]').innerHTML = '';
    $('[data-vm-table]').innerHTML = map.states.slice().sort((a, b) => a.name.localeCompare(b.name))
      .map(s => `<tr><th scope="row">${esc(s.name)}</th><td>–</td></tr>`).join('');
  }

  if (!connected) { notConnected(); return; }

  /* ---------- talk to the counter ---------- */
  const today = new Date().toLocaleDateString('en-CA');   // YYYY-MM-DD, local date
  const KEY = 'qsl-visit-day';
  const optOut = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1';
  let countedToday = false;
  try { countedToday = localStorage.getItem(KEY) === today; } catch (e) { /* storage blocked: count anyway */ }

  let failures = 0;
  function load(countThisVisit) {
    const hit = countThisVisit && !countedToday && !optOut;
    return fetch(`${base}${hit ? '/visit' : '/stats'}`, { method: hit ? 'POST' : 'GET', cache: 'no-store', mode: 'cors', credentials: 'omit' })
      .then(r => r.json())
      .then(d => {
        if (!d || d.ok === false) throw new Error((d && d.error) || 'Bad reply');
        if (hit) { countedToday = true; try { localStorage.setItem(KEY, today); } catch (e) { /* ignore */ } }
        failures = 0;
        $('[data-vm-note]').hidden = true;
        render(d);
      })
      .catch(err => {
        failures++;
        console.warn('[QSL] Visitor counter not reachable:', err);
        if (!data) {
          const note = $('[data-vm-note]');
          note.hidden = false;
          note.textContent = 'Visitor figures could not be loaded just now. They will appear when the counter is reachable again.';
          totalEl.textContent = '—';
        }
      });
  }

  load(true);
  // Refresh every minute while the map is visible and the tab is open.
  let inView = false;
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { inView = es[0].isIntersecting; }, { rootMargin: '200px' }).observe(box);
  setInterval(() => { if (inView && !document.hidden && failures < 5) load(false); }, 60000);
})();
