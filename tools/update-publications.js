#!/usr/bin/env node
/* =====================================================================
   UPDATE PUBLICATIONS  (tools/update-publications.js)
   ---------------------------------------------------------------------
   Needs Node.js 18 or newer. No other installation.

   What it does
   1. FILL IN DOI-ONLY ENTRIES in data/publications.js.
      For every block that has a DOI but no title, journal or year, it asks
      Crossref (the official DOI registry, free public API) for the
      details, fills them in and marks the block  status: "auto".
      It also checks OpenAlex to see whether the PI (Adline Princy Solomon,
      OpenAlex author A5080312010) is an author of that DOI, and writes the
      answer in the comment above the block. A person must then check the
      details and change "auto" to "verified".
      Your own fields (areas, selected) are kept.

   2. FIND NEW PAPERS (only with --discover).
      Lists works from 2020 onwards found in OpenAlex (PI + SASTRA) and the
      PI's public ORCID record whose DOI is not yet in the file, and writes
      them to tools/publication-candidates.md for the lab to review.
      Candidates are NEVER added to the website automatically: the lab
      decides what is a QSL paper.

   It never uses ResearchGate or Google Scholar: neither offers a public
   API, and their terms do not allow automated scraping.

   Usage
     node tools/update-publications.js              fill in DOI-only entries
     node tools/update-publications.js --discover   also list new candidates
     node tools/update-publications.js --dry-run    show what would change, change nothing

   The GitHub Action .github/workflows/update-publications.yml runs this
   for you when data/publications.js changes, and once a week.
   ===================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const FILE = path.join(ROOT, 'data', 'publications.js');
const CANDIDATES = path.join(__dirname, 'publication-candidates.md');
const OPENALEX_AUTHOR = 'A5080312010';          // Adline Princy Solomon, SASTRA
const ORCID = '0000-0002-1959-0771';
const FROM_YEAR = 2020;
const UA = 'QSL-website-publication-updater/1.0 (static lab website; DOI lookups only)';
// DOIs already looked at and deliberately left out (see the header of data/publications.js).
const IGNORE = [
  '10.20546/ijcmas.2020.907.128',               // could not be verified as a QSL paper
  '10.2139/ssrn.7553587', '10.21203/rs.3.rs-3982260/v1',
  '10.1101/2021.07.03.451022', '10.1101/2021.01.24.428017', '10.20944/preprints202008.0259.v1'
];

const args = new Set(process.argv.slice(2));
const DRY = args.has('--dry-run');
const DISCOVER = args.has('--discover');
const today = new Date().toISOString().slice(0, 10);

const cleanDoi = d => String(d || '').trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '').toLowerCase();
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function getJson(url, tries = 3) {
  for (let i = 1; i <= tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch (e) {
      if (i === tries) throw new Error(`${url}: ${e.message}`);
      await sleep(1500 * i);
    }
  }
}

/* ---------- read the current list (exactly as the website does) ---------- */
function loadList(src) {
  const ctx = { window: {} };
  ctx.QSL = ctx.window.QSL = {};
  vm.createContext(ctx);
  vm.runInContext(src.replace(/^\s*window\.QSL\s*=\s*window\.QSL\s*\|\|\s*\{\};/m, ''), ctx, { filename: 'publications.js' });
  const list = ctx.window.QSL.publications || ctx.QSL.publications;
  if (!Array.isArray(list)) throw new Error('QSL.publications was not found in data/publications.js');
  return list;
}

/* ---------- find the text of the { ... } block that holds a DOI ---------- */
function findBlock(src, doi) {
  const re = new RegExp(`doi\\s*:\\s*["'\`]\\s*(https?://(dx\\.)?doi\\.org/)?${doi.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}\\s*["'\`]`, 'i');
  const m = re.exec(src);
  if (!m) return null;
  let a = m.index;
  while (a > 0 && src[a] !== '{') a--;
  let depth = 0, q = null;
  for (let i = a; i < src.length; i++) {
    const c = src[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') q = c;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return { start: a, end: i + 1 };
  }
  return null;
}

/* ---------- Crossref details ---------- */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function cleanTitle(t) {
  return String(t || '')
    .replace(/<\/?(i|em)>/gi, m => (m[1] === '/' ? '</em>' : '<em>'))
    .replace(/<(?!\/?em>)[^>]+>/g, '')
    .replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(parseInt(e.slice(1).replace(/^x/i, ''), /^#x/i.test(e) ? 16 : 10)) : (ENT[e.toLowerCase()] || m))
    .replace(/\s+/g, ' ').trim();
}
// Italicise species names that the publisher record gives in plain text (e.g. "Vibrio cholerae").
const GENERA = 'Candida|Vibrio|Pseudomonas|Staphylococcus|Escherichia|Streptococcus|Klebsiella|Acinetobacter|Enterococcus|Salmonella|Proteus|Serratia|Chromobacterium|Mycobacterium|Aspergillus|Cryptococcus|Porphyromonas|Enterobacter|Shigella|Bacillus|Lactobacillus|Helicobacter|Clostridioides|Aggregatibacter|Fusobacterium|[A-Z]\\.';
const SPECIES_RE = new RegExp(`(^|[^>\\w])((?:${GENERA}) (?:spp?\\.|[a-z]{3,}))(?![^<]*<\\/em>)`, 'g');
const italics = t => t.replace(SPECIES_RE, (m, pre, name) => (/ (in|and|the|for|with|from|of)$/.test(name) ? m : `${pre}<em>${name}</em>`));
const yearOf = w => ((w['published-print'] || w.issued || w['published-online'] || {})['date-parts'] || [[null]])[0][0];

async function crossref(doi) {
  const j = await getJson('https://api.crossref.org/works/' + encodeURIComponent(doi));
  if (!j || !j.message) return null;
  const w = j.message;
  return {
    title: italics(cleanTitle((w.title || [])[0])),
    journal: cleanTitle((w['container-title'] || [])[0] || w.publisher || ''),
    year: yearOf(w),
    type: w.type || ''
  };
}

async function piIsAuthor(doi) {
  try {
    const w = await getJson('https://api.openalex.org/works/doi:' + encodeURIComponent(doi));
    if (!w) return 'not found in OpenAlex';
    const a = (w.authorships || []).find(x => x.author && String(x.author.id).endsWith(OPENALEX_AUTHOR));
    if (!a) return 'no';
    const sastra = (a.institutions || []).some(i => /sastra/i.test(i.display_name || ''));
    return sastra ? 'yes, with SASTRA affiliation' : 'yes (affiliation not recorded as SASTRA)';
  } catch (e) { return 'could not check (' + e.message + ')'; }
}

const str = s => JSON.stringify(String(s));
function blockText(p, d, indent) {
  const i2 = indent + '  ';
  const lines = [
    `doi: ${str(p.doi)}`,
    `title: ${str(d.title)}`,
    `journal: ${str(d.journal)}`,
    `year: ${d.year || '""'}`,
    `areas: [${(Array.isArray(p.areas) ? p.areas : []).map(str).join(', ')}]`,
    `selected: ${p.selected === true}`,
    `status: "auto"`
  ];
  if (p.link) lines.splice(4, 0, `link: ${str(p.link)}`);
  return `{\n${lines.map(l => i2 + l).join(',\n')}\n${indent}}`;
}

/* ---------- 1. fill in DOI-only entries ---------- */
async function fillIn() {
  let src = fs.readFileSync(FILE, 'utf8');
  const list = loadList(src);
  const seen = new Map();
  list.forEach(p => { const d = cleanDoi(p && p.doi); if (d) seen.set(d, (seen.get(d) || 0) + 1); });
  for (const [d, n] of seen) if (n > 1) console.warn(`! DOI listed ${n} times: ${d} (the website shows it once; please delete the extra block)`);

  const todo = list.filter(p => p && cleanDoi(p.doi) && (!p.title || !p.journal || !p.year));
  console.log(`${list.length} publications in the file; ${todo.length} need details from Crossref.`);
  let changed = 0;
  for (const p of todo) {
    const doi = cleanDoi(p.doi);
    let d;
    try { d = await crossref(doi); } catch (e) { console.warn(`! ${doi}: Crossref lookup failed (${e.message}); left unchanged.`); continue; }
    if (!d || !d.title) { console.warn(`! ${doi}: not found in Crossref; check the DOI. Left unchanged.`); continue; }
    // keep anything the lab already typed in
    d.title = p.title || d.title; d.journal = p.journal || d.journal; d.year = p.year || d.year;
    const who = await piIsAuthor(doi);
    const b = findBlock(src, doi);
    if (!b) { console.warn(`! ${doi}: block not found in the file text; left unchanged.`); continue; }
    const lineStart = src.lastIndexOf('\n', b.start) + 1;
    const indent = src.slice(lineStart, b.start).match(/^\s*/)[0];
    const note = `// ${d.journal || 'Journal not given'} · ${d.type || 'work'} · auto-filled from Crossref on ${today} · PI in author list (OpenAlex): ${who} · PLEASE CHECK, then set status to "verified"\n${indent}`;
    src = src.slice(0, b.start) + note + blockText({ ...p, doi }, d, indent) + src.slice(b.end);
    changed++;
    console.log(`+ ${doi}: ${d.year} · ${d.journal} · ${d.title.slice(0, 70)}${d.title.length > 70 ? '…' : ''}`);
    if (!/^yes/.test(who)) console.warn(`  ! PI authorship: ${who}. Make sure this is a QSL paper.`);
    await sleep(300);
  }
  if (changed) {
    loadList(src);   // make sure the file still works before saving
    if (DRY) console.log(`(dry run) ${changed} block(s) would be updated.`);
    else { fs.writeFileSync(FILE, src, 'utf8'); console.log(`Saved data/publications.js (${changed} block(s) updated).`); }
  }
  return new Set([...seen.keys()]);
}

/* ---------- 2. list candidate new papers ---------- */
async function discover(known) {
  const found = new Map();
  // OpenAlex: works by the PI with a SASTRA affiliation
  let cursor = '*';
  do {
    const j = await getJson(`https://api.openalex.org/works?filter=author.id:${OPENALEX_AUTHOR},from_publication_date:${FROM_YEAR}-01-01&per-page=100&cursor=${encodeURIComponent(cursor)}&select=doi,title,publication_year,type,primary_location,authorships`);
    for (const w of (j && j.results) || []) {
      const doi = cleanDoi(w.doi);
      if (!doi) continue;
      const a = (w.authorships || []).find(x => x.author && String(x.author.id).endsWith(OPENALEX_AUTHOR));
      const sastra = a && (a.institutions || []).some(i => /sastra/i.test(i.display_name || ''));
      const src = (w.primary_location && w.primary_location.source) || {};
      found.set(doi, { doi, title: cleanTitle(w.title), year: w.publication_year, journal: src.display_name || '', type: w.type, from: ['OpenAlex' + (sastra ? ' (SASTRA)' : ' (affiliation not SASTRA)')], sastra });
    }
    cursor = j && j.meta && j.meta.next_cursor;
  } while (cursor);
  // ORCID: the PI's public record
  try {
    const j = await getJson(`https://pub.orcid.org/v3.0/${ORCID}/works`);
    for (const g of (j && j.group) || []) {
      const ids = ((g['external-ids'] || {})['external-id'] || []).filter(x => x['external-id-type'] === 'doi');
      const s = (g['work-summary'] || [])[0] || {};
      const year = +(((s['publication-date'] || {}).year || {}).value || 0);
      for (const x of ids) {
        const doi = cleanDoi(x['external-id-value']);
        if (!doi || (year && year < FROM_YEAR)) continue;
        const f = found.get(doi);
        if (f) f.from.push('ORCID');
        else found.set(doi, { doi, title: cleanTitle(((s.title || {}).title || {}).value), year, journal: ((s['journal-title'] || {}).value) || '', type: s.type || '', from: ['ORCID'], sastra: null });
      }
    }
  } catch (e) { console.warn('! ORCID could not be read: ' + e.message); }

  const ignore = new Set(IGNORE.map(cleanDoi));
  const PREPRINT = /preprint|posted-content|peer-review|dataset|paratext|erratum|retraction/i;
  const cands = [...found.values()]
    .filter(c => !known.has(c.doi) && !ignore.has(c.doi) && !PREPRINT.test(c.type) && !/^10\.(1101|21203|2139|20944)\//.test(c.doi))
    .sort((a, b) => (b.year || 0) - (a.year || 0));

  const md = [
    '# Publication candidates',
    '',
    `Generated ${today} by tools/update-publications.js --discover.`,
    '',
    'These DOIs were found in OpenAlex and/or the PI\'s public ORCID record but are **not** in data/publications.js.',
    'Nothing here is shown on the website. For each one: check that it is a QSL paper (PI as author with a SASTRA',
    'affiliation, peer reviewed), then paste its block into data/publications.js. If it should never be added, add',
    'the DOI to the IGNORE list at the top of tools/update-publications.js.',
    ''
  ];
  if (!cands.length) md.push('**No new candidates.** Every DOI found is already in the list (or deliberately ignored).');
  cands.forEach(c => {
    md.push(`## ${c.year || 'Year unknown'} · ${c.title || '(no title)'}`, '',
      `- Journal: ${c.journal || '–'}`, `- Type: ${c.type || '–'}`, `- Found in: ${c.from.join(', ')}`,
      c.sastra === false ? '- **Check:** OpenAlex does not record a SASTRA affiliation for the PI on this work.' : '',
      '', '```js', `  {\n    doi: "${c.doi}",\n    areas: [],\n    selected: false\n  },`, '```', '');
  });
  const text = md.filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n') + '\n';
  console.log(`${found.size} works found in OpenAlex/ORCID since ${FROM_YEAR}; ${cands.length} not yet in the list.`);
  if (DRY) { console.log('(dry run) candidates file not written.'); cands.forEach(c => console.log(`  ? ${c.year} ${c.doi} ${c.title.slice(0, 60)}`)); return; }
  const old = fs.existsSync(CANDIDATES) ? fs.readFileSync(CANDIDATES, 'utf8') : '';
  // only rewrite when the list itself changed (not just the date), so the Action makes no empty commits
  const body = s => s.replace(/^Generated .*$/m, '');
  if (body(old) !== body(text)) { fs.writeFileSync(CANDIDATES, text, 'utf8'); console.log('Wrote tools/publication-candidates.md'); }
  else console.log('Candidates unchanged.');
}

(async () => {
  try {
    const known = await fillIn();
    if (DISCOVER) await discover(known);
  } catch (e) {
    console.error('Error: ' + e.message);
    process.exit(1);
  }
})();
