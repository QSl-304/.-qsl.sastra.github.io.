#!/usr/bin/env node
/* =====================================================================
   FIND THE "LIFE IN THE LAB" PHOTOS  (tools/build-gallery.js)
   ---------------------------------------------------------------------
   Lets the lab add a photo just by uploading it into one of the folders
     assets/images/gallery/lab/           Laboratory images
     assets/images/gallery/workshops/     Workshops
     assets/images/gallery/conferences/   Conferences
     assets/images/gallery/achievements/  Achievements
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

   Caption: made from the file name, e.g. "biofilm-workshop-2026.jpg" ->
   "Biofilm workshop 2026". Camera or WhatsApp names (IMG_2026..., WhatsApp
   Image ...) get no caption. For a caption or date of your own, list the
   photo in data/gallery.js instead (see the instructions there).
   Order: photos listed in data/gallery.js first, then the others by file
   name, newest camera dates first.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path');

const target = path.resolve(process.argv[2] || '.');
const galleryDir = path.join(target, 'assets', 'images', 'gallery');
const galleryJs = path.join(target, 'data', 'gallery.js');
const CATEGORIES = ['lab', 'workshops', 'conferences', 'achievements'];
const PHOTO = /\.(jpe?g|png|webp)$/i;
const BIG = 1024 * 1024;   // 1 MB: warn, the page gets slow on phones
const START = '/* ---- photos found in the gallery folders (added by tools/build-gallery.js) ---- */';

const cameraName = n => /whatsapp|screenshot/i.test(n) || /^(img|dsc|dscn|dcim|pxl|mvimg|photo|image|wa|snapchat)[\s_-]*\d/i.test(n) || /^[\d\s._-]+$/.test(n);
const captionOf = file => {
  const n = file.replace(PHOTO, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return cameraName(file.replace(PHOTO, '')) || !n ? '' : n.charAt(0).toUpperCase() + n.slice(1);
};

if (!fs.existsSync(galleryJs)) { console.error(`No data/gallery.js in ${target}`); process.exit(1); }
const found = [], big = [], skipped = [];
CATEGORIES.forEach(cat => {
  const dir = path.join(galleryDir, cat);
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir).filter(f => fs.statSync(path.join(dir, f)).isFile()).sort().reverse().forEach(f => {
    if (!PHOTO.test(f)) { if (!/^readme\.txt$/i.test(f)) skipped.push(`${cat}/${f}`); return; }
    const size = fs.statSync(path.join(dir, f)).size;
    if (size > BIG) big.push(`${cat}/${f} (${(size / BIG).toFixed(1)} MB)`);
    // encode spaces, brackets etc. (common in phone and WhatsApp names) so the address is always valid
    const safe = encodeURIComponent(f).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
    found.push({ category: cat, file: `assets/images/gallery/${cat}/${safe}`, caption: captionOf(f) });
  });
});

// Replace any earlier list (running the tool twice must not add it twice).
let js = fs.readFileSync(galleryJs, 'utf8');
const at = js.indexOf(START);
if (at !== -1) js = js.slice(0, at).replace(/\s+$/, '\n');
js += `\n${START}\nQSL.galleryFiles = ${JSON.stringify(found, null, 2)};\n`;
fs.writeFileSync(galleryJs, js);

console.log(`Gallery photos found: ${found.length}` + (found.length ? ' (' + CATEGORIES.map(c => `${c} ${found.filter(p => p.category === c).length}`).join(', ') + ')' : ''));
if (big.length) console.log(`Large photos (make them smaller for faster loading, e.g. at squoosh.app, width 1600):\n  ${big.join('\n  ')}`);
if (skipped.length) console.log(`Not photos, ignored (only .jpg, .jpeg, .png and .webp are shown):\n  ${skipped.join('\n  ')}`);
