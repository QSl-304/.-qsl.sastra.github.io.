/* =====================================================================
   LIFE IN THE LAB – PHOTO GALLERY  (data/gallery.js)
   ---------------------------------------------------------------------
   CATEGORIES: the four groups shown as buttons above the photos.
   PHOTOS: one block { ... } per photo, shown in the order listed here.

   TO ADD A PHOTO, THE SIMPLE WAY (no need to edit this file)
   1. Shrink it (about 1600 pixels wide, JPG, under 300 KB). A name with
      small letters and hyphens, e.g. "biofilm-workshop-2026.jpg", becomes
      its caption ("Biofilm workshop 2026"). Camera and WhatsApp names
      (IMG_2026..., WhatsApp Image ...) work too, but get no caption.
   2. Upload it into the folder of its category:
         assets/images/gallery/lab/           Laboratory images
         assets/images/gallery/workshops/     Workshops
         assets/images/gallery/conferences/   Conferences
         assets/images/gallery/achievements/  Achievements
   That is all: when the website is published (about two minutes), the
   "Publish website" workflow finds the photo and shows it
   (tools/build-gallery.js). To remove a photo, delete it from its folder.

   TO GIVE A PHOTO YOUR OWN CAPTION AND DATE (optional)
   Upload it as above, then copy one block below, paste it into the photos
   list and fill it in. Photos listed here are shown first, in this order:

      {
        category: "workshops",
        file: "assets/images/gallery/workshops/biofilm-workshop-2026.jpg",
        caption: "Short description of the photo",
        date: "March 2026",
        alt: "What the photo shows, for visitors who cannot see it"
      },

   category  One of the ids below: "lab", "workshops", "conferences", "achievements".
   file      Path to the photo, exactly as uploaded (capital and small letters must match).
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
    // No photos yet. Add blocks here (see the instructions above).
  ]
};
