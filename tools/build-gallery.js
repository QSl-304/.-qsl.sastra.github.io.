#!/usr/bin/env node
/* =====================================================================
   FIND THE "LIFE IN THE LAB" PHOTOS  (tools/build-gallery.js)
   ---------------------------------------------------------------------
   Lets the lab add a photo to the slideshow just by uploading it into
     assets/images/gallery/lab/
   (or any other folder inside assets/images/gallery/, or that folder itself)
   with no need to edit data/gallery.js.

   The "Publish website" workflow runs it on the copy that is published:
     node tools/build-gallery.js _site
   It adds the list of photos found to _site/data/gallery.js (the published
   copy only; nothing is saved back to GitHub). js/content.js then shows them
   after the photos written in data/gallery.js, which keep their captions.

   To see uploaded photos when opening index.html on your own computer, run
   it on the website folder itself (this adds the list to data/gallery.js;
   run it again after adding photos):
     node tools/build-gallery.js .

   Order: by file name (01-..., 02-..., numbers in their natural order).
   Caption: made from the file name without a leading number, e.g.
   "01-biofilm-workshop-2026.jpg" -> "Biofilm workshop 2026". Camera or
   WhatsApp names (IMG_2026..., WhatsApp Image ...) get no caption. For a
   caption or date of your own, list the photo in data/gallery.js instead.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path');

const target = path.resolve(process.argv[2] || '.');
const galleryDir = path.join(target, 'assets', 'images', 'gallery');
const galleryJs = path.join(target, 'data', 'gallery.js');
const PHOTO = /\.(jpe?g|png|webp)$/i;
const BIG = 1024 * 1024;   // 1 MB: warn, the page gets slow on phones
const START = '/* ---- photos found in the gallery folders (added by tools/build-gallery.js) ---- */';

const cameraName = n => /whatsapp|screenshot/i.test(n) || /^(img|dsc|dscn|dcim|pxl|mvimg|photo|image|wa|snapchat)[\s_-]*\d/i.test(n) || /^[\d\s._-]+$/.test(n);
const withoutNumber = n => n.replace(/^\d{1,3}[\s._-]+(?=\D)/, '');   // "01-lab" -> "lab"; a year such as "2026-..." stays
const captionOf = file => {
  const base = file.replace(PHOTO, '');
  if (cameraName(base)) return '';
  const n = withoutNumber(base).replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return n ? n.charAt(0).toUpperCase() + n.slice(1) : '';
};
// encode spaces, brackets etc. (common in phone and WhatsApp names) so the address is always valid
const safe = f => encodeURIComponent(f).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
const byName = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

if (!fs.existsSync(galleryJs)) { console.error(`No data/gallery.js in ${target}`); process.exit(1); }
const found = [], big = [], skipped = [];
const folders = fs.existsSync(galleryDir)
  ? [''].concat(fs.readdirSync(galleryDir).filter(d => fs.statSync(path.join(galleryDir, d)).isDirectory()).sort(byName.compare))
  : [];
folders.forEach(sub => {
  const dir = path.join(galleryDir, sub);
  fs.readdirSync(dir).filter(f => fs.statSync(path.join(dir, f)).isFile()).forEach(f => {
    const shown = sub ? `${sub}/${f}` : f;
    if (!PHOTO.test(f)) { if (!/^readme\.txt$/i.test(f)) skipped.push(shown); return; }
    const size = fs.statSync(path.join(dir, f)).size;
    if (size > BIG) big.push(`${shown} (${(size / BIG).toFixed(1)} MB)`);
    found.push({ folder: sub || 'gallery', name: f, file: `assets/images/gallery/${sub ? safe(sub) + '/' : ''}${safe(f)}`, caption: captionOf(f) });
  });
});
found.sort((a, b) => byName.compare(a.name, b.name) || byName.compare(a.folder, b.folder));
const list = found.map(p => ({ file: p.file, caption: p.caption }));

// Replace any earlier list (running the tool twice must not add it twice).
let js = fs.readFileSync(galleryJs, 'utf8');
const at = js.indexOf(START);
if (at !== -1) js = js.slice(0, at).replace(/\s+$/, '\n');
js += `\n${START}\nQSL.galleryFiles = ${JSON.stringify(list, null, 2)};\n`;
fs.writeFileSync(galleryJs, js);

console.log(`Slideshow photos found: ${found.length}`);
found.forEach((p, i) => console.log(`  ${String(i + 1).padStart(2)}. ${p.folder}/${p.name}${p.caption ? `  ->  "${p.caption}"` : '  (no caption)'}`));
if (big.length) console.log(`Large photos (make them smaller for faster loading, e.g. at squoosh.app, width 1600):\n  ${big.join('\n  ')}`);
if (skipped.length) console.log(`Not photos, ignored (only .jpg, .jpeg, .png and .webp are shown):\n  ${skipped.join('\n  ')}`);
