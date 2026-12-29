#!/usr/bin/env node
/* =====================================================================
   UPDATE PROF. SOLOMON'S RESEARCH METRICS  (tools/update-pi-metrics.js)
   ---------------------------------------------------------------------
   Writes data/pi-metrics.js: the list of Prof. Solomon's papers with their
   citation counts, from OpenAlex (a free, open index of research papers).
   The website works out publications, citations, h-index, i10-index,
   g-index and the journal totals from this list (js/pi-metrics.js).

   WHICH PAPERS: OpenAlex splits her papers over more than one author
   profile (her recent papers are linked to her ORCID iD; many earlier ones
   are under "S. Adline Princy"). This tool joins:
     - every paper linked to her ORCID iD (piProfiles.orcid), and
     - every paper on the profiles listed in researchMetrics.openAlexProfiles
       (data/site-config.js),
   counts each paper once, and leaves out records that are not papers
   (datasets, errata, peer reviews...) and preprint copies of a paper.

   WHEN IT RUNS: the GitHub workflow "Publish website" runs it every time
   the website is published and every Monday, so new papers and new
   citations are counted automatically. You can also run it yourself from
   the website folder:   node tools/update-pi-metrics.js
   (Needs Node.js 18 or newer.)
   For testing: node tools/update-pi-metrics.js --from saved.json  uses a saved
   OpenAlex download (a JSON list of works) instead of asking OpenAlex.

   OPENALEX KEY (optional, free): without a key OpenAlex allows only a few
   requests a day per network. With a free key from https://openalex.org
   (Settings > API key), saved on GitHub as the repository secret
   OPENALEX_API_KEY, the weekly update always gets through. The key is used
   only here, never in the website files.

   If OpenAlex cannot be reached, data/pi-metrics.js is left unchanged.
   It also lists any journal of hers that is not yet in
   data/journal-metrics.js, so its Impact Factor, CiteScore, SJR and SNIP
   can be added there.
   ===================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const load = file => {
  const c = {}; c.window = c; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), c);
  return c.QSL || {};
};

const cfg = load('data/site-config.js').config || {};
const orcid = (String((cfg.piProfiles || {}).orcid || '').match(/\d{4}-\d{4}-\d{4}-\d{3}[\dX]/i) || [])[0] || '';
const profiles = ((cfg.researchMetrics || {}).openAlexProfiles || [])
  .map(p => (String(p).match(/A\d{6,}/i) || [])[0]).filter(Boolean).map(p => p.toUpperCase());
if (!orcid && !profiles.length) { console.error('No ORCID iD (piProfiles.orcid) and no researchMetrics.openAlexProfiles in data/site-config.js.'); process.exit(1); }

const KEY = String(process.env.OPENALEX_API_KEY || '').trim();
const NOT_PAPERS = new Set(['dataset', 'paratext', 'erratum', 'retraction', 'peer-review', 'supplementary-materials', 'grant', 'standard', 'libguides', 'reference-entry']);
const FIELDS = 'id,doi,title,publication_year,cited_by_count,type,primary_location';
const sleep = ms => new Promise(r => setTimeout(r, ms));

const get = async url => {
  const full = KEY ? `${url}&api_key=${encodeURIComponent(KEY)}` : url;
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(full, { headers: { 'User-Agent': 'qsl-website-metrics/2.0' } });
      if (r.ok) return r.json();
      if (r.status === 429 && !KEY && i === 3) throw new Error('OpenAlex daily limit reached (no OPENALEX_API_KEY set).');
    } catch (e) { if (i === 3) throw e; }
    await sleep(2500 * (i + 1));
  }
  throw new Error('Could not reach OpenAlex.');
};

const listWorks = async filter => {
  const out = [];
  let cursor = '*';
  while (cursor && out.length < 3000) {
    const j = await get(`https://api.openalex.org/works?filter=${filter}&per-page=200&cursor=${encodeURIComponent(cursor)}&select=${FIELDS}`);
    out.push(...j.results);
    cursor = j.meta.next_cursor;
  }
  return out;
};

const normDoi = d => String(d || '').toLowerCase().replace(/^https?:\/\/(dx\.)?doi\.org\//, '').trim();
const normTitle = t => String(t || '').toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]/g, '').slice(0, 90);

(async () => {
  // 1. Collect from every source, one record per OpenAlex work id.
  const byId = new Map();
  const sources = [];
  const fromAt = process.argv.indexOf('--from');
  if (fromAt > 0) {
    const saved = JSON.parse(fs.readFileSync(process.argv[fromAt + 1], 'utf8'));
    saved.forEach(w => byId.set(w.id, w));
    console.log(`saved download: ${saved.length} records`);
  } else {
    if (orcid) sources.push(['ORCID ' + orcid, `author.orcid:${orcid}`]);
    profiles.forEach(p => sources.push(['profile ' + p, `author.id:${p}`]));
    for (const [label, filter] of sources) {
      const ws = await listWorks(filter);
      ws.forEach(w => byId.set(w.id, w));
      console.log(`${label}: ${ws.length} records`);
    }
  }

  // 2. Keep papers only; count each paper once (same DOI or same title).
  let skipped = 0;
  const papers = [];
  const seen = new Map();
  [...byId.values()]
    .filter(w => { if (NOT_PAPERS.has(w.type)) { skipped++; return false; } return true; })
    .sort((a, b) => (a.type === 'preprint') - (b.type === 'preprint') || (b.cited_by_count || 0) - (a.cited_by_count || 0))
    .forEach(w => {
      const keys = [normDoi(w.doi) && 'd:' + normDoi(w.doi), normTitle(w.title).length > 20 && 't:' + normTitle(w.title)].filter(Boolean);
      if (keys.some(k => seen.has(k))) { skipped++; return; }
      keys.forEach(k => seen.set(k, true));
      const s = (w.primary_location && w.primary_location.source) || {};
      papers.push({
        doi: normDoi(w.doi),
        year: w.publication_year || 0,
        cites: w.cited_by_count || 0,
        type: w.type || '',
        journal: s.type === 'journal' ? (s.display_name || '') : '',
        issn: s.type === 'journal' ? (s.issn_l || '') : ''
      });
    });
  if (!papers.length) { console.error('OpenAlex returned no papers. data/pi-metrics.js was not changed.'); process.exit(1); }
  papers.sort((a, b) => b.cites - a.cites || b.year - a.year);

  // 3. Write the saved list.
  const today = new Date().toISOString().slice(0, 10);
  const out = `/* =====================================================================
   PROF. SOLOMON'S PAPERS AND CITATIONS  (data/pi-metrics.js)
   ---------------------------------------------------------------------
   Written by tools/update-pi-metrics.js. Do not edit by hand: it is
   rewritten every time the website is published and every Monday.
   Source: OpenAlex. Her papers linked to her ORCID iD and to the OpenAlex
   profiles in researchMetrics.openAlexProfiles (data/site-config.js),
   each paper counted once.
   One line per paper: DOI, year, citations, type, journal and its ISSN-L.
   ===================================================================== */
window.QSL = window.QSL || {};

QSL.piMetricsSnapshot = {
  source: "OpenAlex",
  orcid: "${orcid}",
  profiles: ${JSON.stringify(profiles)},
  checked: "${today}",
  works: [
${papers.map(w => '    ' + JSON.stringify(w)).join(',\n')}
  ]
};
`;
  fs.writeFileSync(path.join(ROOT, 'data/pi-metrics.js'), out);
  const cites = papers.map(w => w.cites);
  const h = cites.filter((c, i) => c >= i + 1).length;
  console.log(`Saved ${papers.length} papers (${cites.reduce((a, b) => a + b, 0)} citations, h-index ${h}; ${skipped} duplicate or non-paper records left out) to data/pi-metrics.js`);

  // 4. Journals not yet in data/journal-metrics.js
  let known = [];
  try { known = (load('data/journal-metrics.js').journalMetrics || {}).journals || []; } catch (e) { /* file missing */ }
  const knownIssn = new Set(known.map(j => String(j.issn || '').trim().toUpperCase()).filter(Boolean));
  const missing = new Map();
  papers.forEach(w => { if (w.issn && !knownIssn.has(w.issn.toUpperCase())) missing.set(w.issn, w.journal); });
  if (missing.size) {
    console.log(`\n${missing.size} journal(s) are not yet in data/journal-metrics.js. Add a line for each:`);
    missing.forEach((name, issn) => console.log(`    { journal: ${JSON.stringify(name)}, issn: "${issn}", impactFactor: "", citeScore: "", sjr: "", snip: "" },`));
  } else console.log('Every journal is listed in data/journal-metrics.js.');
})().catch(e => { console.error(e.message + ' data/pi-metrics.js was not changed.'); process.exit(1); });
