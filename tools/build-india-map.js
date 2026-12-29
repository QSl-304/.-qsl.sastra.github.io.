// Converts the DataMeet India state shapefile into a small JS file of SVG paths.
// usage: node build-map.js <dir-with-Admin2.*> <out.js> [toleranceDeg]
const fs = require('fs'), path = require('path');
const [, , dir, out, tolArg] = process.argv;
const TOL = parseFloat(tolArg || '0.02');

/* ---------- DBF ---------- */
const dbf = fs.readFileSync(path.join(dir, 'Admin2.dbf'));
const nRec = dbf.readUInt32LE(4), hLen = dbf.readUInt16LE(8), rLen = dbf.readUInt16LE(10);
const fields = [];
for (let o = 32; dbf[o] !== 0x0D; o += 32) fields.push({ name: dbf.toString('latin1', o, o + 11).replace(/\0.*$/, ''), len: dbf[o + 16] });
const recs = [];
for (let i = 0; i < nRec; i++) {
  let o = hLen + i * rLen + 1; const r = {};
  for (const f of fields) { r[f.name] = dbf.toString('utf8', o, o + f.len).trim(); o += f.len; }
  recs.push(r);
}

/* ---------- SHP ---------- */
const shp = fs.readFileSync(path.join(dir, 'Admin2.shp'));
const shapes = [];
for (let o = 100; o < shp.length;) {
  const len = shp.readInt32BE(o + 4) * 2; const c = o + 8;
  const type = shp.readInt32LE(c);
  if (type === 5) {
    const np = shp.readInt32LE(c + 36), npt = shp.readInt32LE(c + 40);
    const parts = []; for (let k = 0; k < np; k++) parts.push(shp.readInt32LE(c + 44 + k * 4));
    const p0 = c + 44 + np * 4, rings = [];
    for (let k = 0; k < np; k++) {
      const a = parts[k], b = k + 1 < np ? parts[k + 1] : npt, ring = [];
      for (let j = a; j < b; j++) ring.push([shp.readDoubleLE(p0 + j * 16), shp.readDoubleLE(p0 + j * 16 + 8)]);
      rings.push(ring);
    }
    shapes.push(rings);
  } else shapes.push([]);
  o = c + len;
}

/* ---------- bounds check (official outline reaches ~37.1N in the north) ---------- */
let mnX = 1e9, mnY = 1e9, mxX = -1e9, mxY = -1e9;
shapes.flat(2).forEach(([x, y]) => { mnX = Math.min(mnX, x); mxX = Math.max(mxX, x); mnY = Math.min(mnY, y); mxY = Math.max(mxY, y); });
console.log('fields', fields.map(f => f.name).join(','), '| records', nRec, '| bounds lon', mnX.toFixed(2), mxX.toFixed(2), 'lat', mnY.toFixed(2), mxY.toFixed(2));
recs.forEach((r, i) => {
  let a = 1e9, b = -1e9, c = 1e9, d = -1e9; shapes[i].flat().forEach(([x, y]) => { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); });
  console.log(JSON.stringify(r), 'rings', shapes[i].length, 'lon', a.toFixed(2), b.toFixed(2), 'lat', c.toFixed(2), d.toFixed(2));
});

/* ---------- names -> ISO 3166-2:IN codes ---------- */
const CODE = {
  'andaman & nicobar': 'AN', 'andaman and nicobar islands': 'AN', 'andhra pradesh': 'AP', 'arunachal pradesh': 'AR', 'assam': 'AS', 'bihar': 'BR',
  'chandigarh': 'CH', 'chhattisgarh': 'CG', 'dadra and nagar haveli and daman and diu': 'DH', 'dadra & nagar haveli and daman & diu': 'DH', 'delhi': 'DL', 'nct of delhi': 'DL',
  'goa': 'GA', 'gujarat': 'GJ', 'haryana': 'HR', 'himachal pradesh': 'HP', 'jammu and kashmir': 'JK', 'jammu & kashmir': 'JK', 'jharkhand': 'JH',
  'karnataka': 'KA', 'kerala': 'KL', 'ladakh': 'LA', 'lakshadweep': 'LD', 'madhya pradesh': 'MP', 'maharashtra': 'MH', 'manipur': 'MN',
  'meghalaya': 'ML', 'mizoram': 'MZ', 'nagaland': 'NL', 'odisha': 'OD', 'orissa': 'OD', 'puducherry': 'PY', 'pondicherry': 'PY', 'punjab': 'PB',
  'rajasthan': 'RJ', 'sikkim': 'SK', 'tamil nadu': 'TN', 'telangana': 'TG', 'tripura': 'TR', 'uttar pradesh': 'UP', 'uttarakhand': 'UK', 'uttaranchal': 'UK', 'west bengal': 'WB'
};
const NAME = {
  AN: 'Andaman and Nicobar Islands', AP: 'Andhra Pradesh', AR: 'Arunachal Pradesh', AS: 'Assam', BR: 'Bihar', CH: 'Chandigarh', CG: 'Chhattisgarh',
  DH: 'Dadra and Nagar Haveli and Daman and Diu', DL: 'Delhi', GA: 'Goa', GJ: 'Gujarat', HR: 'Haryana', HP: 'Himachal Pradesh', JK: 'Jammu and Kashmir',
  JH: 'Jharkhand', KA: 'Karnataka', KL: 'Kerala', LA: 'Ladakh', LD: 'Lakshadweep', MP: 'Madhya Pradesh', MH: 'Maharashtra', MN: 'Manipur', ML: 'Meghalaya',
  MZ: 'Mizoram', NL: 'Nagaland', OD: 'Odisha', PY: 'Puducherry', PB: 'Punjab', RJ: 'Rajasthan', SK: 'Sikkim', TN: 'Tamil Nadu', TG: 'Telangana',
  TR: 'Tripura', UP: 'Uttar Pradesh', UK: 'Uttarakhand', WB: 'West Bengal'
};
const nameField = fields.map(f => f.name).find(n => /ST_NM|NAME|STATE/i.test(n));

/* ---------- projection: equirectangular, scaled for 23.5N ---------- */
const K = Math.cos(23.5 * Math.PI / 180);
const W = 1000, PAD = 8;
const sx = (W - 2 * PAD) / ((mxX - mnX) * K);
const H = Math.round((mxY - mnY) * sx + 2 * PAD);
const proj = ([x, y]) => [PAD + (x - mnX) * K * sx, PAD + (mxY - y) * sx];

/* ---------- Douglas-Peucker ---------- */
function dp(pts, tol) {
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  // Closed ring (first point == last point): split at the point farthest from the start first.
  let far = 1, fd = 0;
  for (let i = 1; i < pts.length - 1; i++) { const d = Math.hypot(pts[i][0] - pts[0][0], pts[i][1] - pts[0][1]); if (d > fd) { fd = d; far = i; } }
  keep[far] = 1;
  const stack = [[0, far], [far, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(); let md = 0, mi = -1;
    const [x1, y1] = pts[a], [x2, y2] = pts[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1e-12;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / L; if (d > md) { md = d; mi = i; } }
    if (md > tol && mi > 0) { keep[mi] = 1; stack.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const area = r => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return Math.abs(s / 2); };

const merged = new Map();
recs.forEach((r, i) => {
  const raw = String(r[nameField] || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const code = CODE[raw];
  if (!code) { console.warn('NO CODE FOR', raw); return; }
  if (!merged.has(code)) merged.set(code, []);
  merged.get(code).push(...shapes[i]);
});

let totalPts = 0;
const states = [...merged.entries()].map(([code, rings]) => {
  const tiny = ['LD', 'AN', 'PY', 'DH', 'GA'].includes(code);  // keep small islands/enclaves
  let parts = rings.map(r => dp(r.map(proj), TOL * K * sx))
    .filter(r => r.length >= 3 && (tiny ? area(r) > 0.02 : area(r) > 0.6));
  if (!parts.length) parts = rings.map(r => dp(r.map(proj), 0.05)).filter(r => r.length >= 3)
    .sort((a, b) => area(b) - area(a)).slice(0, 12);  // tiny islands: keep the biggest, barely simplified
  totalPts += parts.reduce((n, r) => n + r.length, 0);
  const d = parts.map(r => 'M' + r.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z').join('');
  // label point = centre of the largest part's bounding box
  const big = parts.reduce((m, r) => (area(r) > area(m) ? r : m), parts[0]);
  const xs = big.map(p => p[0]), ys = big.map(p => p[1]);
  return { id: code, name: NAME[code], d, cx: +((Math.min(...xs) + Math.max(...xs)) / 2).toFixed(1), cy: +((Math.min(...ys) + Math.max(...ys)) / 2).toFixed(1) };
}).sort((a, b) => a.name.localeCompare(b.name));

const missing = Object.keys(NAME).filter(c => !merged.has(c));
console.log('states', states.length, 'points', totalPts, 'missing', missing.join(',') || 'none', 'viewBox', `0 0 ${W} ${H}`);

const js = `/* =====================================================================
   INDIA STATE MAP SHAPES  (js/india-map-shapes.js)  -  generated file
   ---------------------------------------------------------------------
   Do not edit by hand. State and union territory outlines as SVG paths,
   simplified for the web from:
     "India - State Boundaries" (States/Admin2.shp) by the DataMeet India
     community, https://github.com/datameet/maps, licensed CC BY 4.0.
   Projection: equirectangular, scaled for 23.5° N. Simplification
   tolerance: ${TOL}°. IDs are ISO 3166-2:IN state codes (TN, KA, DL...).
   ===================================================================== */
window.QSL = window.QSL || {};
QSL.indiaMap = {
  viewBox: "0 0 ${W} ${H}",
  credit: "State boundaries: DataMeet India community (CC BY 4.0)",
  creditUrl: "https://github.com/datameet/maps",
  states: [
${states.map(s => `    { id: "${s.id}", name: "${s.name}", cx: ${s.cx}, cy: ${s.cy}, d: "${s.d}" }`).join(',\n')}
  ]
};
`;
fs.writeFileSync(out, js);
console.log('wrote', out, (js.length / 1024).toFixed(0), 'KB');
