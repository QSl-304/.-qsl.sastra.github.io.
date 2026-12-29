// =====================================================================
// BUILD THE ONE-FILE COPY OF THE WEBSITE  (tools/build-share-file.js)
// ---------------------------------------------------------------------
// Makes QSL-Website-Share.html: the whole website in ONE file (styles,
// scripts and pictures built in), for sending to someone to look at.
// It is NOT what goes on GitHub: the live website is this whole folder.
//
// Needs Node.js (free, https://nodejs.org). In a terminal opened in this
// website folder, type:
//     node tools/build-share-file.js
// The file is written to the folder ABOVE the website folder, so it is
// never uploaded with the website. Another place can be given:
//     node tools/build-share-file.js "C:\path\to\QSL-Website-Share.html"
// =====================================================================
const fs = require('fs');
const path = require('path');
const siteDir = path.join(__dirname, '..');
const page = 'index.html';
const out = process.argv[2] || path.join(siteDir, '..', 'QSL-Website-Share.html');
let html = fs.readFileSync(path.join(siteDir, page), 'utf8');
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
let css = 0, js = 0;

// 1. local stylesheets
html = html.replace(/<link\s+rel="stylesheet"\s+href="(?!https?:)([^"]+)"\s*>/gi, (m, href) => {
  const f = path.join(siteDir, href);
  if (!fs.existsSync(f)) { console.warn('missing stylesheet', href); return m; }
  css++;
  return `<style>\n/* ${href} */\n${fs.readFileSync(f, 'utf8')}\n</style>`;
});

// 2. local scripts
html = html.replace(/<script\s+src="(?!https?:)([^"]+)"\s*><\/script>/gi, (m, src) => {
  const f = path.join(siteDir, src);
  if (!fs.existsSync(f)) { console.warn('missing script', src); return m; }
  js++;
  const code = fs.readFileSync(f, 'utf8').replace(/<\/script/gi, '<\\/script');
  return `<script>\n/* ${src} */\n${code}\n</script>`;
});

// 3. local pictures -> built into the file (only paths that exist)
const seen = new Map();
html = html.replace(/(?<![\w\/.-])assets\/[\w\/.-]+\.(png|jpe?g|svg|webp)\b/gi, p => {
  const f = path.join(siteDir, p);
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) return p;
  if (!seen.has(p)) seen.set(p, `data:${MIME[path.extname(p).toLowerCase()]};base64,${fs.readFileSync(f).toString('base64')}`);
  return seen.get(p);
});

// 4. note at the top
html = html.replace(/<head>/i, `<head>\n<!-- Self-contained copy of the QSL website: styles, scripts and pictures are built in, so this one file can be opened or shared on its own. Fonts load from the internet when available. Generated ${new Date().toISOString().slice(0, 10)}. -->`);

fs.writeFileSync(out, html);
console.log(`Built in ${css} stylesheet(s), ${js} script(s), ${seen.size} picture(s). Output: ${out} (${(fs.statSync(out).size / 1048576).toFixed(2)} MB)`);
