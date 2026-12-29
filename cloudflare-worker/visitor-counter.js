/**
 * =====================================================================
 * QSL VISITOR COUNTER  (Cloudflare Worker + D1 database)
 * ---------------------------------------------------------------------
 * This is NOT part of the website files. It runs on Cloudflare (free plan)
 * and powers the "Our research community across India" map.
 *
 * What it does
 *   POST /visit  The website calls this once per visitor per day.
 *                The Worker adds 1 to the total and 1 to the visitor's
 *                Indian state, then replies with the latest figures.
 *   GET  /stats  Replies with the figures only (the map refreshes with it).
 *
 * How the state is found
 *   Cloudflare looks up the visitor's IP address in its own location
 *   database and gives this Worker request.cf.country (e.g. "IN") and
 *   request.cf.regionCode (e.g. "TN" for Tamil Nadu). This Worker never
 *   reads, stores or logs the IP address, uses no cookies, and keeps only
 *   running totals per state. Nobody can be identified from what it stores.
 *   - Country is India but the state is not known -> "India, state unknown"
 *   - Country is not India                         -> "Outside India"
 *   - Country not known (VPN, Tor, private relay)  -> "Location unknown"
 *   It never guesses a state.
 *
 * Set-up (about 15 minutes, once). Full steps: DEPLOYMENT-GUIDE.md section 9
 * and the Word guide.
 *   1. Create a free account at https://dash.cloudflare.com
 *   2. Storage & Databases > D1 > Create database, name it  qsl-visitors
 *   3. Workers & Pages > Create > Worker ("Hello World"), name it
 *      qsl-visitor-counter > Deploy > Edit code. Delete what is there,
 *      paste this whole file, Deploy.
 *   4. The Worker > Settings > Bindings > Add > D1 database:
 *        Variable name: DB      Database: qsl-visitors      > Save
 *   5. Settings > Variables and Secrets > Add (type Text):
 *        ALLOWED_ORIGINS = https://YOUR-USERNAME.github.io
 *      (your website's address, without a path; several addresses can be
 *       separated by commas). Save and deploy.
 *   6. Copy the Worker address (https://qsl-visitor-counter.<you>.workers.dev)
 *      into visitorCounterUrl in data/site-config.js on the website.
 *   The table is created automatically on the first visit.
 *
 * To start the count again from zero: D1 > qsl-visitors > Console, run
 *   DELETE FROM visit_counts;
 * =====================================================================
 */

// ISO 3166-2:IN codes of the 28 states and 8 union territories.
const STATES = new Set([
  'AN', 'AP', 'AR', 'AS', 'BR', 'CH', 'CG', 'DH', 'DL', 'GA', 'GJ', 'HR', 'HP', 'JK', 'JH', 'KA', 'KL', 'LA',
  'LD', 'MP', 'MH', 'MN', 'ML', 'MZ', 'NL', 'OD', 'PY', 'PB', 'RJ', 'SK', 'TN', 'TG', 'TR', 'UP', 'UK', 'WB'
]);
// Older or alternative codes that location databases still use.
const ALIASES = { TS: 'TG', CT: 'CG', OR: 'OD', UL: 'UK', UT: 'UK', DN: 'DH', DD: 'DH' };
// Search-engine crawlers and link previews are not people: they are not counted.
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|embedly|headless|lighthouse|pingdom|monitor|curl|wget|python|scrapy|httpclient/i;

function placeOf(cf) {
  const country = cf && cf.country;
  if (!country || country === 'XX' || country === 'T1') return 'unknown';
  if (country !== 'IN') return 'outside';
  let region = String((cf && cf.regionCode) || '').toUpperCase();
  region = ALIASES[region] || region;
  return STATES.has(region) ? 'IN-' + region : 'IN-unknown';
}

function corsFor(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = String(env.ALLOWED_ORIGINS || '*').split(',').map(s => s.trim().replace(/\/+$/, '')).filter(Boolean);
  const any = allowed.includes('*');
  const ok = any || allowed.includes(origin);
  return {
    ok,
    headers: {
      'Access-Control-Allow-Origin': any ? '*' : (ok ? origin : allowed[0] || ''),
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin'
    }
  };
}

async function ensureTable(db) {
  await db.prepare('CREATE TABLE IF NOT EXISTS visit_counts (place TEXT PRIMARY KEY, visits INTEGER NOT NULL DEFAULT 0)').run();
}

async function readStats(db) {
  const { results } = await db.prepare('SELECT place, visits FROM visit_counts').all();
  const out = { total: 0, india: 0, states: {}, indiaUnknown: 0, outsideIndia: 0, unknown: 0 };
  for (const r of results || []) {
    const n = Number(r.visits) || 0;
    if (r.place === 'TOTAL') out.total = n;
    else if (r.place === 'IN-unknown') out.indiaUnknown = n;
    else if (r.place === 'outside') out.outsideIndia = n;
    else if (r.place === 'unknown') out.unknown = n;
    else if (r.place.startsWith('IN-')) out.states[r.place.slice(3)] = n;
  }
  out.india = Object.values(out.states).reduce((a, b) => a + b, 0) + out.indiaUnknown;
  out.updated = new Date().toISOString();
  return out;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = corsFor(request, env);
    const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
      status,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors.headers }
    });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors.headers });
    if (url.pathname === '/' && request.method === 'GET') {
      return new Response('QSL visitor counter is running. Figures: /stats', { headers: { 'Content-Type': 'text/plain; charset=utf-8', ...cors.headers } });
    }
    if (!env.DB) return json({ ok: false, error: 'Database not connected: add a D1 binding with the variable name DB.' }, 500);

    try {
      await ensureTable(env.DB);

      if (url.pathname === '/visit' && request.method === 'POST') {
        if (!cors.ok) return json({ ok: false, error: 'This website address is not in ALLOWED_ORIGINS.' }, 403);
        const ua = request.headers.get('User-Agent') || '';
        if (ua && !BOT.test(ua)) {
          const add = 'INSERT INTO visit_counts (place, visits) VALUES (?1, 1) ON CONFLICT(place) DO UPDATE SET visits = visits + 1';
          await env.DB.batch([env.DB.prepare(add).bind('TOTAL'), env.DB.prepare(add).bind(placeOf(request.cf))]);
        }
        return json({ ok: true, ...(await readStats(env.DB)) });
      }

      if (url.pathname === '/stats' && request.method === 'GET') {
        return json({ ok: true, ...(await readStats(env.DB)) });
      }

      return json({ ok: false, error: 'Not found' }, 404);
    } catch (err) {
      console.error(err);
      return json({ ok: false, error: 'The counter could not be read.' }, 500);
    }
  }
};
