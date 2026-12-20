# QSL website: how to update it

This folder is the complete website of the Quorum Sensing Laboratory (Princy Lab @ SASTRA). Everything
that changes often (publications, people, books, patents, technologies, gallery photos, email address,
form links) lives in **plain text files in the `data` folder**. You edit those, not the page itself.

> **Start with [QSL-Website-Handbook.md](QSL-Website-Handbook.md)**: what to upload, how the site goes live (the guide
> alone does the Publish step), the chemical and equipment list, and how changes are approved. Technical details
> (Google Search, Google Forms, the inventory search, the visitor map) are in [DEPLOYMENT-GUIDE.md](DEPLOYMENT-GUIDE.md).

The page has fourteen chapters: 01 About · 02 Why quorum sensing matters · 03 Research areas ·
04 Research journey · 05 Principal investigator · 06 Research team and alumni · 07 Selected publications ·
08 Books and patents · 09 Projects, technologies and innovations · 10 Inside the lab ·
11 Life in the lab · 12 Opportunities · 13 Across India · 14 Contact.
(The former Projects and Weekly Journal Club sections, and the Outreach gallery category, were removed.)

---

## 1. What is where

```text
qsl-website/
├── index.html                  The page itself (layout and fixed text)
├── css/style.css               Colours, fonts, layout
├── js/
│   ├── content.js              Builds research areas, people, publications, books, patents,
│   │                           technologies and the gallery from /data
│   ├── applications.js         "Apply by email" buttons (Opportunities)
│   ├── inventory.js            Chemical and instrument search boxes
│   ├── india-map-shapes.js     India state outlines for the visitor map (generated; do not edit)
│   ├── visitor-map.js          "Our research community across India" map and counter
│   └── main.js                 Animations, research map, photo viewer
├── data/                       <-- THE FILES YOU EDIT
│   ├── site-config.js          Lab email (ONE place for the whole site), email subjects, contact
│   │                           details, profile links, footer documents, Google Form links,
│   │                           inventory search link, visitor counter link
│   ├── publications.js         Every publication (research map + selected publications)
│   ├── research-areas.js       The 13 research areas on the map
│   ├── researchers.js          Current research scholars, their teams and graphical abstracts
│   ├── alumni.js               Alumni (fellowship, thesis title, current position)
│   ├── pi-record.js            Books and patents (chapter 08); honours and awards (chapter 05)
│   ├── projects.js             Technologies and funded projects (chapter 09)
│   └── gallery.js              Life in the lab: categories and photos
├── assets/
│   ├── images/
│   │   ├── principal-investigator/   PI photo
│   │   ├── research-scholars/        Scholar photos
│   │   ├── graphical-abstracts/      Scholars' graphical abstracts (landscape)
│   │   ├── alumni/                   Alumni photos
│   │   ├── gallery/                  Gallery photos, one folder per category:
│   │   │   ├── lab/                  Laboratory images
│   │   │   ├── workshops/            Workshops
│   │   │   ├── conferences/          Conferences
│   │   │   └── achievements/         Achievements
│   │   ├── logo/                     Lab logo and SASTRA logo
│   │   └── og-image.jpg              Picture shown when the link is shared
│   ├── icons/                  Browser tab icons (favicons)
│   └── documents/              PDFs you want to link to (safety manual, SOPs...)
├── google-apps-script/         Code you paste into Google (not part of the website)
│   ├── inventory-search.gs     Chemical AND instrument search
│   └── application-notifications.gs
├── cloudflare-worker/          Code you paste into Cloudflare (not part of the website)
│   └── visitor-counter.js      Counts visitors per state for the India map
├── tools/
│   ├── update-publications.js  Fills in publication details from a DOI (see section 3)
│   ├── publication-candidates.md   Possible new papers found automatically, for review
│   ├── build-share-file.js     Builds QSL-Website-Share.html (the one-file copy for viewing)
│   └── build-india-map.js      How js/india-map-shapes.js was made (for programmers only)
├── .github/workflows/update-publications.yml   Runs the publication tool on GitHub
├── robots.txt, sitemap.xml     For search engines
└── QSL-Website-Handbook.md, README.md, DEPLOYMENT-GUIDE.md
```

## 2. Edit safely: three rules

The data files are JavaScript, but you only ever change the text between quotes.

1. **Keep the quotation marks.** `name: "Swathi Sujith",` — change only what is inside `"..."`.
2. **Keep the commas.** Every line inside `{ ... }` ends with a comma, and every `}` between two
   entries is followed by a comma: `},`
3. **Check your change** by opening the site (see section 9). If a whole section is suddenly
   empty, a quote or comma is missing: press `Ctrl+Z` in VS Code until it works again.

VS Code helps: a missing quote turns the rest of the file the wrong colour.

## 3. Add a publication

**File:** `data/publications.js`. Each paper is written **once**; it then appears under every research
area it belongs to, and (if `selected: true`) under Selected publications for its year.

### The quick way: only the DOI

Paste this just below the line `QSL.publications = [` and commit:

```js
  {
    doi: "10.xxxx/xxxxx",
    areas: ["qs"],
    selected: true
  },
```

On GitHub, the action **Update publications** then looks the DOI up in Crossref, fills in the title,
journal and year, and marks the paper `status: "auto"`. The comment it writes above the block also says
whether OpenAlex lists the PI (with a SASTRA affiliation) as an author. **Check the details, then change
`"auto"` to `"verified"`.** Until you do, the website shows a small "Details retrieved automatically" tag
next to the paper. (Before the action has run, the paper is listed by its DOI.)

You can run the same tool on your own computer (Node.js 18 or newer): `node tools/update-publications.js`

### The full way

```js
  {
    doi: "10.1038/s41598-024-62684-x",
    title: "Full title of the paper",
    journal: "Scientific Reports",
    year: 2024,
    areas: ["qs", "biofilm"],
    selected: false,
    status: "verified"
  },
```

| Field | What to write |
|---|---|
| `doi` | The DOI, without `https://doi.org/`. The title links to `https://doi.org/<doi>` |
| `title` | The full title. Italic species names: `<em>Candida albicans</em>` |
| `journal` | Journal name (or book title for a chapter) |
| `year` | The year of the journal issue, no quotes |
| `link` | Only for a paper with no DOI: its address |
| `areas` | One or more research area codes (list below). `[]` = keep it in the file but not on the map |
| `selected` | `true` = also show it under **Selected publications** (2021 onwards, up to 10 per year). `false` = research map only |
| `status` | `"verified"` = checked by the lab; `"auto"` = filled in automatically, please check |

Research area codes: `qs` Quorum sensing and anti-virulence · `biofilm` Biofilms and device-associated
infections · `oral` Oral and dental biofilms · `candida` Candida and antifungal research · `vibrio`
Vibrio cholerae and enteric pathogens · `uti` Urinary tract infections · `amr` Antimicrobial resistance
and persistence · `natural` Natural products and drug repurposing · `metal` Metal complexes and metal
oxide nanomaterials · `nano` Nanomedicine and drug delivery · `diag` Diagnostics and biosensing ·
`comp` Computational biology and genomics · `aiamr` AI in AMR diagnosis

- The same DOI twice? The website shows it only once (and warns in the browser console).
- Order does not matter: the site sorts by year, newest first.
- **Remove** a paper: delete its block from `{` to `},`.
- The file holds 52 verified papers from 2020–2026 (compiled 7 December 2026 from PubMed, OpenAlex, the
  PI's ORCID record and Crossref; see the top of the file for the method and the records left out).
- **AI in AMR diagnosis** has no papers yet. It is kept on the map (`keep: true` in
  `data/research-areas.js`) and says "Research publications in this area will be updated soon." Other
  areas appear only when at least one paper uses them.

### Finding new papers automatically

Every Monday the GitHub action also lists papers found in **OpenAlex** (PI + SASTRA) and the PI's public
**ORCID** record that are not yet in the file, in `tools/publication-candidates.md`. **Nothing is added to
the website automatically**: open that file, check each candidate is a QSL paper, and paste the ready-made
block into `data/publications.js`.

Why these sources: ResearchGate and Google Scholar have no public API and their terms do not allow
automated scraping, so they cannot be synchronised reliably. Crossref (the DOI registry), OpenAlex and
ORCID are free, official, DOI-based APIs. The lab's own `data/publications.js` stays the master list, so
mistakes in any database can always be corrected by hand.

## 4. Add, change or remove a research scholar

**File:** `data/researchers.js`. Each `{ ... }` block is one card with: name, designation
("Research Scholar"), team name and its small icon ("detective", "shield", "sword" or "key"), year of
joining, email, photo and graphical abstract. Copy a block to
add someone, delete a block to remove someone. The heading ("Current Members – 4 Research Scholars")
counts the cards by itself, and the grid rearranges so the cards always form even rows.

Photo: square head-and-shoulders, about 600 × 600 pixels, saved as
`assets/images/research-scholars/first-last.jpg`; write that path in `photo`. The card shows it in a round
frame, so keep the face near the top-centre. Leave `photo: ""` to show initials instead.

**Graphical abstracts** ("Current work at a glance", under the scholar cards): save each one as a
landscape image (about 2:1, e.g. 1600 × 760 pixels, JPG or PNG, under 500 KB) in
`assets/images/graphical-abstracts/`, e.g. `swathi-sujith.jpg`, and write that path in the scholar's
`graphicalAbstract`. Until then the frame says "Graphical abstract to be added". All four scholars' abstracts are in
place (December 2026). Visitors can click an abstract to see it full size.

When a scholar graduates, move them to `data/alumni.js` (same idea, different fields).

## 5. Add or update an alumnus

**File:** `data/alumni.js`. Copy one block, change the details, leave unknown fields as `""`
(empty fields are not shown). Lines starting with `check:` are reminders for you; the website
never shows them. **The cards appear in the order of the blocks** (left to right, top to bottom, in an
even grid); to move someone, cut their whole block and paste it in the new place.

Photo: square, saved as `assets/images/alumni/first-last.jpg`. `fellowship` is the small gold badge
under the name (e.g. "DST INSPIRE Fellow"); for two badges write both in square brackets, e.g.
`["Teaching Assistant", "DST NIDHI-PRAYAS Awardee"]`; `thesis` is the Ph.D. thesis title (use `<em>...</em>` for
species names).

## 5a. Books, patents, honours, technologies and funding

- **Books, book chapters and patents** (chapter 08) and **honours and awards** (shown under the PI details
  in chapter 05): `data/pi-record.js`.
- **Technologies and funded projects** (chapter 09): `data/projects.js`.

Each file explains its fields above every list. Entries are sorted automatically (newest first), and the
counts at the top of chapter 08 update by themselves. To hide a grant amount, set `amount: ""` in
`data/projects.js`.

## 6. Add a photo to Life in the lab

1. Shrink the photo (about 1600 pixels wide, JPG, under 300 KB) and give it a lower-case name with
   hyphens, e.g. `biofilm-workshop-2026.jpg`.
2. Upload it to the folder of its category: `assets/images/gallery/lab/`, `workshops/`,
   `conferences/` or `achievements/`.
3. In `data/gallery.js`, add one block to `photos`:

```js
    {
      category: "workshops",
      file: "assets/images/gallery/workshops/biofilm-workshop-2026.jpg",
      caption: "Hands-on biofilm workshop",
      date: "March 2026",
      alt: "Students at the bench during the biofilm workshop"
    },
```

The photo appears in its category (with a button to show only that category), and opens in the photo
viewer with its caption and date. A category without photos shows a "Photos will be added soon" tile.

## 7. Photos: the short version

| Where | Shape | Size (pixels) | Format |
|---|---|---|---|
| PI | portrait 4:5 | about 900 × 1125 | JPG |
| Graphical abstracts | landscape, about 2:1 | about 1600 × 760 | JPG or PNG |
| Research scholars | square | about 600 × 600 | JPG |
| Alumni | square | about 600 × 600 | JPG |
| Gallery | any (shown 4:3) | about 1600 wide | JPG |
| Logos, icons | any | as needed | PNG |

- **File names: lower case, hyphens, no spaces.** `priya-ramesh.jpg`, not `Priya Ramesh.JPG`.
  The live web server treats `Photo.jpg` and `photo.jpg` as different files. This is the most
  common cause of broken images.
- **Keep each photo small** (scholars and alumni under about 200 KB, gallery under 300 KB). Shrink big
  photos for free at <https://squoosh.app> (MozJPEG, quality 75–80, resize to the width above).
- **Store photos in this folder, not on Google Drive.** Drive images need public sharing, are
  rate-limited and change their link format from time to time.
- To replace the PI photo, save the new one over
  `assets/images/principal-investigator/adline-princy-solomon.jpg` (same name).

## 8. Other common changes

| Change | Where |
|---|---|
| Lab email address (every button and link at once) | `data/site-config.js` → `labEmail` (now `quorumsensing@sastra.ac.in`) |
| Email subjects of the application buttons | `data/site-config.js` → `applicationSubjects` |
| Phone number, postal address | `data/site-config.js` → `contact` |
| PI's Google Scholar / ORCID / ResearchGate / LinkedIn / Scopus / Princy Lab website / email | `data/site-config.js` → `piProfiles` |
| Lab's online profiles (contact section and footer) | `data/site-config.js` → `labProfiles` |
| Footer documents (safety manual, SOPs…) | PDF into `assets/documents/`, path into `data/site-config.js` → `documents` |
| Google Form links | `data/site-config.js` → `applicationForms` |
| Inventory search link (chemicals and instruments) | `data/site-config.js` → `inventorySearchUrl` |
| Chemical or instrument availability | Edit the lab's private Google Sheets (not GitHub): DEPLOYMENT-GUIDE.md section 6.3 |
| Visitor map counter link | `data/site-config.js` → `visitorCounterUrl` |
| Research area names/descriptions | `data/research-areas.js` |
| Facilities list, PI designation, other roles, qualifications, interests | `index.html` (search for the text with `Ctrl+F`) |

The email address also appears as plain text in a few places in `index.html` (for visitors whose browser
blocks scripts). If it ever changes, use VS Code's **Edit → Replace in Files** to change it everywhere.

**Find unfinished items:** open the site with `?review` at the end of the address
(e.g. `http://127.0.0.1:5500/index.html?review`). Every item still marked TODO gets a gold
outline, and a "Next item" button walks you through them.

## 9. Preview your changes before publishing

1. Install **Visual Studio Code** (free): <https://code.visualstudio.com>
2. In VS Code: **File → Open Folder…** and choose this `qsl-website` folder.
3. Click the Extensions icon (four squares, left bar), search **Live Server** (by Ritwick Dey), click **Install**.
4. Right-click `index.html` in the file list → **Open with Live Server**. The site opens in your browser
   and refreshes every time you save a file.

Then publish: see QSL-Website-Handbook.md, Part D (changes go live only when the guide merges them).
