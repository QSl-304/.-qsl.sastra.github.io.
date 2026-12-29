/* =====================================================================
   PROF. SOLOMON'S RESEARCH METRICS  (js/pi-metrics.js)
   ---------------------------------------------------------------------
   Fills in "Research metrics" under the PI details (chapter 05) and the
   H-index and Total Impact Factor boxes in "QSL at a glance".

   Where the figures come from (nothing here is typed in by hand):
   - Publications, citations, h-index, i10-index and g-index: worked out
     from the list of her papers in OpenAlex (a free, open index of
     research papers), found through her ORCID iD (piProfiles.orcid in
     data/site-config.js) and her other OpenAlex profiles
     (researchMetrics.openAlexProfiles), each paper counted once. The list is
     saved in data/pi-metrics.js and refreshed automatically every time the
     website is published and every Monday (GitHub workflow "Publish website").
   - Total Impact Factor, CiteScore, SJR and SNIP: for each paper, the
     value of its journal in data/journal-metrics.js, added up.
   - A figure typed in researchMetrics (data/site-config.js) replaces the
     automatic one, with the source written there.

   h-index:   the largest h such that h papers have at least h citations each.
   i10-index: the number of papers with at least 10 citations.
   g-index:   the largest g such that the g most-cited papers have at least
              g x g citations in total.
   ===================================================================== */
(function () {
  'use strict';
  const Q = window.QSL || {};
  const cfg = Q.config || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const review = /[?&]review\b/.test(location.search);
  const manual = cfg.researchMetrics || {};
  const jm = Q.journalMetrics || {};
  const snap = Q.piMetricsSnapshot || null;
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmtDay = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); return m ? `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}` : ''; };
  const int = n => Number(n).toLocaleString('en-IN');
  const dec = (n, d) => Number(n).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- journal values, looked up by ISSN-L (or by journal name) ---------- */
  const num = v => { const x = parseFloat(String(v == null ? '' : v).replace(/,/g, '')); return isFinite(x) && x >= 0 ? x : null; };
  const byIssn = new Map(), byName = new Map();
  (Array.isArray(jm.journals) ? jm.journals : []).forEach(j => {
    if (!j) return;
    if (j.issn) byIssn.set(String(j.issn).trim().toUpperCase(), j);
    if (j.journal) byName.set(String(j.journal).trim().toLowerCase(), j);
  });
  const journalOf = w => byIssn.get(String(w.issn || '').toUpperCase()) || byName.get(String(w.journal || '').trim().toLowerCase()) || null;

  /* ---------- all figures from one list of papers ---------- */
  const compute = works => {
    const cites = works.map(w => +w.cites || 0).sort((a, b) => b - a);
    let g = 0, sum = 0;
    cites.forEach((c, i) => { sum += c; if (sum >= (i + 1) * (i + 1)) g = i + 1; });
    const journalPapers = works.filter(w => w.issn || w.journal);
    const total = key => {
      let s = 0, n = 0;
      journalPapers.forEach(w => { const j = journalOf(w); const v = j ? num(j[key]) : null; if (v !== null && String(j[key]).trim() !== '') { s += v; n++; } });
      return { sum: s, n, of: journalPapers.length };
    };
    return {
      works: works.length,
      citations: sum,
      hIndex: cites.filter((c, i) => c >= i + 1).length,
      i10Index: cites.filter(c => c >= 10).length,
      gIndex: g,
      impactFactor: total('impactFactor'),
      citeScore: total('citeScore'),
      sjr: total('sjr'),
      snip: total('snip')
    };
  };

  /* ---------- drawing ---------- */
  const TILES = [
    { key: 'works', label: 'Publications', auto: m => int(m.works) },
    { key: 'citations', label: 'Citations', auto: m => int(m.citations) },
    { key: 'hIndex', label: 'h-index', auto: m => int(m.hIndex), manual: 'hIndex' },
    { key: 'i10Index', label: 'i10-index', auto: m => int(m.i10Index), manual: 'i10Index' },
    { key: 'gIndex', label: 'g-index', auto: m => int(m.gIndex), manual: 'gIndex' },
    { key: 'impactFactor', label: 'Total Impact Factor', journal: true, d: 1, manual: 'totalImpactFactor', year: 'impactFactor' },
    { key: 'citeScore', label: 'Total CiteScore', journal: true, d: 1, manual: 'citeScore', year: 'citeScore' },
    { key: 'sjr', label: 'Total SJR', journal: true, d: 2, manual: 'sjr', year: 'sjr' },
    { key: 'snip', label: 'Total SNIP', journal: true, d: 2, manual: 'snip', year: 'snip' }
  ];
  const manualVal = t => (t.manual ? String(manual[t.manual] || '').trim() : '');

  const value = (t, m) => {
    const mv = manualVal(t);
    if (mv) return { text: mv, manual: true };
    if (t.journal) {
      const r = m[t.key];
      return r && r.n ? { text: dec(r.sum, t.d), sub: `${r.n} of ${r.of} papers` } : null;
    }
    return { text: t.auto(m) };
  };

  const render = (m, how) => {
    const list = $('[data-pim]');
    const row = $('[data-pim-row]');
    if (list && row) {
      list.innerHTML = TILES.map(t => {
        const v = value(t, m);
        if (!v && !review) return '';
        const todo = v ? '' : ` data-todo="Add the ${esc(t.label.replace('Total ', ''))} of each journal in data/journal-metrics.js"`;
        return `<li class="pim-${t.journal ? 'j' : 'c'}"${todo}><b>${v ? esc(v.text) : '–'}</b><span>${esc(t.label)}</span>${v && v.sub ? `<small>${esc(v.sub)}</small>` : ''}${v && v.manual ? '<small>see note</small>' : ''}</li>`;
      }).join('');
      row.hidden = !list.children.length;

      const notes = [];
      const autoKeys = TILES.filter(t => !t.journal && !manualVal(t)).map(t => t.label.replace('Publications', 'publications').replace('Citations', 'citations'));
      if (autoKeys.length) {
        notes.push(`${autoKeys.join(', ').replace(/^./, c => c.toUpperCase())}: worked out from Prof. Solomon's papers in <a href="https://openalex.org/" target="_blank" rel="noopener noreferrer">OpenAlex</a>, an open index of research papers${how}. Updated automatically every week. Google Scholar and Scopus count differently, so their figures can be higher or lower.`);
      }
      const shownJ = TILES.filter(t => t.journal && !manualVal(t) && m[t.key] && m[t.key].n);
      if (shownJ.length) {
        const yrs = shownJ.map(t => (jm.years || {})[t.year] ? `${t.label.replace('Total ', '')} ${esc(jm.years[t.year])}` : '').filter(Boolean);
        notes.push(`Totals add up the journal value of each paper${yrs.length ? ` (${yrs.join('; ')})` : ''}.`);
      }
      const manualT = TILES.filter(t => manualVal(t));
      if (manualT.length) {
        const src = [String(manual.source || '').trim(), String(manual.asOf || '').trim()].filter(Boolean);
        notes.push(`${manualT.map(t => t.label).join(', ')}${src.length ? `: ${esc(src[0])}${src[1] ? `, as of ${esc(src[1])}` : ''}` : ''}.`);
      }
      const note = $('[data-pim-note]');
      if (note) { note.innerHTML = notes.join(' '); note.hidden = !notes.length; }
    }

    /* "QSL at a glance": H-index and Total Impact Factor */
    const glance = $('.glance-grid');
    const gl = { hIndex: TILES[2], totalImpactFactor: TILES[5] };
    $$('[data-metric]').forEach(box => {
      const t = gl[box.dataset.metric];
      const v = t && value(t, m);
      if (v) {
        $('dd', box).textContent = v.text;
        box.removeAttribute('data-todo');
        box.hidden = false;
      } else box.hidden = !review;
    });
    if (glance) glance.style.setProperty('--n', String(Math.max(6, $$(':scope > div:not([hidden])', glance).length)));
    const gsrc = $('[data-metric-source]');
    if (gsrc) {
      const shown = $$('[data-metric]').filter(b => !b.hidden && !b.hasAttribute('data-todo'));
      gsrc.innerHTML = shown.length ? `${shown.map(b => $('dt', b).textContent).join(' and ')} of Prof. Solomon: see <a href="#pi">Research metrics</a> under her profile for the sources.` : '';
      gsrc.hidden = !shown.length;
    }
  };

  /* Draw from the list of her papers in data/pi-metrics.js. The page does not ask OpenAlex
     itself: OpenAlex allows only a few requests a day per network without a key, so the
     list is refreshed by the "Publish website" workflow instead (tools/update-pi-metrics.js). */
  if (snap && Array.isArray(snap.works) && snap.works.length) {
    render(compute(snap.works), snap.checked ? `, last updated ${fmtDay(snap.checked)}` : '');
  } else {
    const row = $('[data-pim-row]'); if (row) row.hidden = !review;
  }})();
