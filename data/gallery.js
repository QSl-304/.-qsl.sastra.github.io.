/* =====================================================================
   LIFE IN THE LAB – PHOTO SLIDESHOW  (data/gallery.js)
   ---------------------------------------------------------------------
   The photos are shown one at a time and slide on by themselves every few
   seconds (visitors can also go back and forth, pause, and enlarge a photo).

   TO ADD A PHOTO (no need to edit this file)
   1. Shrink it (about 1600 pixels wide, JPG, under 300 KB), or use the copy
      sent on WhatsApp, which is already small.
   2. Upload it into the folder   assets/images/gallery/lab/
      (photos in the other folders inside assets/images/gallery/ are shown too).
   That is all: when the website is published (about two minutes), the
   "Publish website" workflow finds the photo and adds it to the slideshow
   (tools/build-gallery.js). To remove a photo, delete it from its folder.

   ORDER AND CAPTION come from the file name:
      01-lab-team-2026.jpg        shown first,  caption "Lab team 2026"
      02-biofilm-workshop.jpg     shown second, caption "Biofilm workshop"
   Photos are shown in the order of their names, so start the names with
   01-, 02-, 03- ... to choose the order. Camera and WhatsApp names
   (IMG_2026..., WhatsApp Image ...) work too, but get no caption.

   OPTIONAL: YOUR OWN CAPTION AND DATE
   Upload the photo as above, then copy one block below into the photos
   list and fill it in. Photos listed here are shown first, in this order:

      {
        file: "assets/images/gallery/lab/01-lab-team-2026.jpg",
        caption: "The QSL team, December 2026",
        date: "December 2026",
        alt: "Members of the lab standing in front of the building"
      },

   file      Path to the photo, exactly as uploaded (capital and small letters must match).
   caption   Optional short text shown under the photo.
   date      Optional, e.g. "March 2026" (shown next to the caption).
   alt       Short description for screen readers. If empty, the caption is used.

   seconds   How long each photo stays before the next one slides in.

   Only use photos the people in them have agreed to share, and check that
   no confidential labels, screens or documents are visible.
   ===================================================================== */
window.QSL = window.QSL || {};

QSL.gallery = {
  seconds: 5,

  photos: [
    // Optional. Add blocks here (see the instructions above).
  ]
};
