/* =====================================================================
   CURRENT RESEARCH SCHOLARS  (data/researchers.js)
   ---------------------------------------------------------------------
   Each block { ... } is one profile card in "Current Members", and one
   graphical abstract in "Current work at a glance" just below the cards.
   The heading counts the cards for you ("Current Members – 4 Research Scholars"),
   and the cards rearrange themselves evenly for 2, 3, 4, 5 or 6 scholars.

   TO ADD A SCHOLAR: copy one whole block (from { to },), paste it where
   the card should appear, and change the details.
   TO REMOVE A SCHOLAR: delete the whole block. If they have graduated,
   move their details into data/alumni.js.

   name         Full name.
   designation  "Research Scholar".
   team         The scholar's team name, shown in a small badge on the card
                (e.g. "UTI Detectives"), or "" to hide the badge.
   teamIcon     The small picture beside the team name. One of:
                "detective" (magnifying glass), "shield", "sword", "key".
   joined       Year (or date) of joining, e.g. 2025 or "July 2025", or "" to hide.
   email        Email address, or "" to hide.
   photo        Path to the photo. Put the image file in
                assets/images/research-scholars/ and write
                "assets/images/research-scholars/file-name.jpg".
                Use "" until there is a photo: initials are shown instead.
   graphicalAbstract
                Path to the scholar's graphical abstract (a LANDSCAPE image).
                Put the file in assets/images/graphical-abstracts/ and write
                "assets/images/graphical-abstracts/file-name.jpg".
                Use "" until it is ready: an empty frame is shown instead.

   PROFILE LINKS (shown as small buttons under the scholar's email)
   linkedIn      Full link to the scholar's own LinkedIn profile.
   researchGate  Full link to the scholar's own ResearchGate profile.
   orcid         Full ORCID link, or just the iD, e.g. "0000-0002-1234-5678".
   googleScholar Full link to the scholar's own Google Scholar profile.
   scopus        Full link to the scholar's own Scopus author page.
   loop          Full link to the scholar's own Frontiers Loop profile.
                 Leave "" if the scholar has no profile there: no button is shown.
                 Each link must be the scholar's OWN profile (never copy one
                 scholar's link to another), and must start with https://.
                 A link to the wrong website (e.g. a LinkedIn link in the
                 ORCID line) is not shown.

   Photos: square (or portrait) head-and-shoulders photo, about 600 x 600
   pixels, JPG, under 200 KB, lower-case file name with no spaces. The
   card shows it in a round frame, so keep the face near the top-centre.

   Graphical abstracts: landscape, about 2:1 works best (e.g. 1600 x 760 pixels),
   JPG or PNG, under 500 KB, lower-case file name with no spaces. The whole
   image is always shown (nothing is cropped off).
   ===================================================================== */
window.QSL = window.QSL || {};

QSL.researchers = [
  {
    name: "Swathi Sujith",
    designation: "Research Scholar",
    team: "UTI Detectives",
    teamIcon: "detective",
    joined: 2023,
    email: "swathisujith@scbt.sastra.ac.in",
    photo: "assets/images/research-scholars/swathi-sujith.jpg",
    graphicalAbstract: "assets/images/graphical-abstracts/swathi-sujith.jpg",
    linkedIn:      "https://www.linkedin.com/in/swathi-sujith-861611243",
    researchGate:  "https://www.researchgate.net/profile/Swathi-Sujith",
    orcid:         "https://orcid.org/0009-0004-4292-1091",
    googleScholar: "https://scholar.google.com/citations?user=66wW4psAAAAJ&hl=en",
    scopus:        "https://www.scopus.com/authid/detail.uri?authorId=58638839300",
    loop:          "https://loop.frontiersin.org/people/2513261/overview"
  },
  {
    name: "Soumojit Maji",
    designation: "Research Scholar",
    team: "Wound Warriors",
    teamIcon: "shield",
    joined: 2025,
    email: "dpfi0125012124@sastra.ac.in",
    photo: "assets/images/research-scholars/soumojit-maji.jpg",
    graphicalAbstract: "assets/images/graphical-abstracts/soumojit-maji.jpg",
    linkedIn:      "https://www.linkedin.com/in/soumojit-maji-ba7994237/",
    researchGate:  "https://www.researchgate.net/profile/Soumojit-Maji",
    orcid:         "https://orcid.org/0009-0001-9486-4795",
    googleScholar: "https://scholar.google.com/citations?user=UxebszQAAAAJ",
    scopus:        "https://www.scopus.com/authid/detail.uri?authorId=60727510100",
    loop:          "https://loop.frontiersin.org/people/3833992/overview"
  },
  {
    name: "Joyati Mitra",
    designation: "Research Scholar",
    team: "Candida Crusaders",
    teamIcon: "sword",
    joined: 2025,
    email: "dpfi0125012126@sastra.ac.in",
    photo: "assets/images/research-scholars/joyati-mitra.jpg",
    graphicalAbstract: "assets/images/graphical-abstracts/joyati-mitra.jpg",
    linkedIn:      "https://www.linkedin.com/in/joyati-mitra-6ba30130b",
    researchGate:  "https://www.researchgate.net/profile/Joyati-Mitra",
    orcid:         "https://orcid.org/0009-0002-4238-7410",
    googleScholar: "https://scholar.google.com/citations?user=VMj70mUAAAAJ&hl=en",
    scopus:        "https://www.scopus.com/authid/detail.uri?authorId=60656569300",
    loop:          "https://loop.frontiersin.org/people/3394725/overview"
  },
  {
    name: "Sasvin Paramasivam",
    designation: "Research Scholar",
    team: "CandiCiphers",
    teamIcon: "key",
    joined: 2026,
    email: "dpfi0125022257@sastra.ac.in",
    photo: "assets/images/research-scholars/sasvin-paramasivam.jpg",
    graphicalAbstract: "assets/images/graphical-abstracts/sasvin-paramasivam.jpg",
    linkedIn:      "https://www.linkedin.com/in/sasvinmubd030817",
    researchGate:  "https://www.researchgate.net/profile/Sasvin-Paramasivam",
    orcid:         "https://orcid.org/0009-0008-6100-7464",
    googleScholar: "https://scholar.google.com/citations?user=7On9qhEAAAAJ&hl=en",
    scopus:        "https://www.scopus.com/authid/detail.uri?authorId=60656066900",
    loop:          "https://loop.frontiersin.org/people/3446109/overview"
  }
];
