#!/usr/bin/env node
/* =====================================================================
   CHECK THE CHEMICAL AND INSTRUMENT EXCEL FILE  (tools/check-inventory.js)
   ---------------------------------------------------------------------
   Before uploading a new version of the inventory Excel file to the lab
   Google Drive, run this on your computer to see what the website's search
   will make of it. It uses the SAME rules and settings as the Google program
   (google-apps-script/inventory-search.gs), so a heading or tab-name problem
   shows up here first.

     node tools/check-inventory.js "C:\path\to\QSL_Instruments & Solvents_2026.xlsx"
     node tools/check-inventory.js "file.xlsx" glucose centrifuge     (also try searches)

   It only reads the file and prints counts on screen. Nothing is uploaded
   or saved. Do NOT put the Excel file in the website folder.
   Needs Node.js only (no packages).
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), vm = require('vm');

/* ---- a small .xlsx reader: { tabName: [[cell text, ...], ...] } in workbook order ---- */
function unzip(buf) {
  let e = buf.length - 22; while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Not an .xlsx file. Save it from Excel as "Excel Workbook (*.xlsx)".');
  const n = buf.readUInt16LE(e + 10); let p = buf.readUInt32LE(e + 16); const files = {};
  for (let i = 0; i < n; i++) {
    const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), xl = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), off = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nl);
    const lnl = buf.readUInt16LE(off + 26), lxl = buf.readUInt16LE(off + 28), data = buf.subarray(off + 30 + lnl + lxl, off + 30 + lnl + lxl + csize);
    files[name] = () => (method === 8 ? zlib.inflateRawSync(data) : data).toString('utf8');
    p += 46 + nl + xl + cl;
  }
  return files;
}
const unxml = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (m, c) => String.fromCodePoint(+c)).replace(/&#x([0-9a-f]+);/gi, (m, c) => String.fromCodePoint(parseInt(c, 16))).replace(/&amp;/g, '&');
const textOf = x => unxml((x.replace(/<rPh[\s\S]*?<\/rPh>/g, '').match(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g) || []).map(t => t.replace(/<t(?:\s[^>]*)?>|<\/t>/g, '')).join(''));
const colNum = ref => ref.replace(/\d+/g, '').split('').reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0) - 1;
function readXlsx(file) {
  const z = unzip(fs.readFileSync(file));
  const shared = z['xl/sharedStrings.xml'] ? (z['xl/sharedStrings.xml']().match(/<si>[\s\S]*?<\/si>/g) || []).map(textOf) : [];
  const rels = {}; (z['xl/_rels/workbook.xml.rels']().match(/<Relationship [^>]*>/g) || []).forEach(r => { rels[(r.match(/Id="([^"]+)"/) || [])[1]] = (r.match(/Target="([^"]+)"/) || [])[1]; });
  const out = {};
  (z['xl/workbook.xml']().match(/<sheet [^>]*>/g) || []).forEach(s => {
    const name = unxml((s.match(/name="([^"]*)"/) || [])[1] || ''), rid = (s.match(/r:id="([^"]+)"/) || [])[1];
    const target = rels[rid].replace(/^\/?(xl\/)?/, ''), xml = z['xl/' + target]();
    const rows = [];
    (xml.match(/<row[^>]*>[\s\S]*?<\/row>|<row[^>]*\/>/g) || []).forEach(rx => {
      const r = +(rx.match(/ r="(\d+)"/) || [])[1] - 1, row = [];
      (rx.match(/<c [^>]*\/>|<c [^>]*>[\s\S]*?<\/c>/g) || []).forEach(cx => {
        const ref = (cx.match(/ r="([A-Z]+\d+)"/) || [])[1], t = (cx.match(/ t="([^"]+)"/) || [])[1], v = (cx.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
        const val = t === 's' ? shared[+v] : t === 'inlineStr' ? textOf(cx) : v !== undefined ? unxml(v) : '';
        if (ref) row[colNum(ref)] = val == null ? '' : String(val);
      });
      rows[r] = Array.from(row, x => x || '');
    });
    out[name] = Array.from(rows, x => x || []);
    while (out[name].length && !out[name][out[name].length - 1].some(c => String(c).trim())) out[name].pop();
  });
  return out;
}

/* ---- run the Google program's own reading and search rules ---- */
const [file, ...queries] = process.argv.slice(2);
if (!file) { console.error('Usage: node tools/check-inventory.js "path\\to\\file.xlsx" [search words...]'); process.exit(1); }
const wb = readXlsx(file);
const tabs = Object.entries(wb).map(([name, rows]) => ({ getName: () => name, getDataRange: () => ({ getDisplayValues: () => rows }) }));
const ctx = { console, SpreadsheetApp: { openById: () => ({ getSheets: () => tabs }) }, CacheService: { getScriptCache: () => ({ get: () => null, put() {} }) } };
vm.createContext(ctx);
const gs = fs.readFileSync(path.join(__dirname, '..', 'google-apps-script', 'inventory-search.gs'), 'utf8')
  .replace(/(CHEMICAL_SHEET_IDS|INSTRUMENT_SHEET_IDS):\s*\[[\s\S]*?\]/g, "$1: ['LOCAL-FILE']");
vm.runInContext(gs + '\n;globalThis.__x = { CONFIG, readInventory_, readInstruments_, search_, searchInstruments_ };', ctx);
const X = ctx.__x;
const chem = X.readInventory_(), instr = X.readInstruments_();
const low = s => String(s).trim().toLowerCase();
const instrTabs = X.CONFIG.INSTRUMENT_TABS.map(low), skip = X.CONFIG.SKIP_TABS.map(low);

console.log(`\nFile: ${path.basename(file)}  (${Object.keys(wb).length} tabs)`);
console.log(`Settings in inventory-search.gs: INSTRUMENT_TABS ${JSON.stringify(X.CONFIG.INSTRUMENT_TABS)}, SKIP_TABS ${JSON.stringify(X.CONFIG.SKIP_TABS)}\n`);
const perTab = {}; chem.forEach(r => { perTab[r.t] = (perTab[r.t] || 0) + 1; });
Object.keys(wb).forEach(t => {
  const role = skip.includes(low(t)) ? 'skipped' : instrTabs.includes(low(t)) ? 'instruments' : 'chemicals';
  const n = role === 'chemicals' ? (perTab[t] || 0) : role === 'instruments' ? instr.length : '-';
  console.log(`  ${t.padEnd(20)} ${role.padEnd(12)} ${n}${role === 'chemicals' && !n ? '   <- nothing read: check the heading row (handbook C1)' : ''}`);
});
if (instrTabs.length && !Object.keys(wb).some(t => instrTabs.includes(low(t)))) console.log(`\n  <- no tab is called ${X.CONFIG.INSTRUMENT_TABS.join(' or ')}: rename the equipment tab, or change INSTRUMENT_TABS`);

const st = { available: 0, unavailable: 0, unrecorded: 0 };
chem.forEach(r => { st[r.a === true || (r.a === null && r.q > 0) ? 'available' : r.a === false || r.q === 0 ? 'unavailable' : 'unrecorded']++; });
console.log(`\nChemicals: ${chem.length} rows  ->  Available ${st.available}, Not Available ${st.unavailable}, not recorded ${st.unrecorded}`);
const unrec = chem.filter(r => r.a === null && r.q === null);
if (unrec.length) console.log('  No amount (shown as "Not recorded"):\n' + unrec.slice(0, 15).map(r => `    ${r.t}: ${r.n}`).join('\n') + (unrec.length > 15 ? `\n    ...and ${unrec.length - 15} more` : ''));
const is = {}; instr.forEach(r => { is[r.s] = (is[r.s] || 0) + 1; });
console.log(`Instruments: ${instr.length} rows  ->  ${Object.entries(is).map(([k, v]) => `${k} ${v}`).join(', ') || 'none'}`);
const odd = instr.filter(r => r.s === 'unrecorded');
if (odd.length) console.log('  Status empty or not understood (shown as "Status not recorded"):\n' + odd.map(r => `    ${r.n}`).join('\n'));
queries.forEach(q => {
  const c = X.search_(q, chem).results || [], i = X.searchInstruments_(q, instr).results || [];
  console.log(`\nSearch "${q}":\n  chemicals:   ${c.length ? c.map(r => `${r.name} (${r.status})`).join('; ') : 'none'}\n  instruments: ${i.length ? i.map(r => `${r.name} (${r.status})`).join('; ') : 'none'}`);
});
console.log('');
