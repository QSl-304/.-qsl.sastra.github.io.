/* =====================================================================
   LIFE IN THE LAB – PHOTO GALLERY  (data/gallery.js)
   ---------------------------------------------------------------------
   CATEGORIES: the four groups shown as buttons above the photos.
   PHOTOS: one block { ... } per photo, shown in the order listed here.

   TO ADD A PHOTO
   1. Shrink it (about 1600 pixels wide, JPG, under 300 KB) and give it a
      lower-case name with hyphens, e.g. "biofilm-workshop-2026.jpg".
   2. Upload it to the folder of its category:
         assets/images/gallery/lab/           Laboratory images
         assets/images/gallery/workshops/     Workshops
         assets/images/gallery/conferences/   Conferences
         assets/images/gallery/achievements/  Achievements
   3. Copy one block below, paste it into the photos list and fill it in:

      {
        category: "workshops",
        file: "assets/images/gallery/workshops/biofilm-workshop-2026.jpg",
        caption: "Short description of the photo",
        date: "March 2026",
        alt: "What the photo shows, for visitors who cannot see it"
      },

   category  One of the ids below: "lab", "workshops", "conferences", "achievements".
   file      Path to the photo (exactly as uploaded, lower case).
   caption   Optional short text shown in the photo viewer.
   date      Optional, e.g. "March 2026" (shown next to the caption).
   alt       Short description for screen readers. If empty, the caption is used.

   A category with no photos yet shows a "Photos will be added soon" tile.
   Only use photos the people in them have agreed to share, and check that
   no confidential labels, screens or documents are visible.
   ===================================================================== */
window.QSL = window.QSL || {};

QSL.gallery = {
  categories: [
    { id: "lab",          name: "Laboratory images", colour: "teal" },
    { id: "workshops",    name: "Workshops",         colour: "emerald" },
    { id: "conferences",  name: "Conferences",       colour: "blue" },
    { id: "achievements", name: "Achievements",      colour: "gold" }
  ],

  photos: [
    {
    category: "Conferences",
    file: "assets/images/gallery/conferences/Conference_01.jpg",
    caption: "PreCID Conference in NCBS",
    date: "October 2026",
    alt: "Photos in front of Instem Building during the conference"
  },

