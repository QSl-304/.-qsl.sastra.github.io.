# QSL Website Handbook

**Quorum Sensing Laboratory (Princy Lab @ SASTRA), SASTRA Deemed University**

Written December 2026. Keep a copy in the lab email account. This handbook explains:

- **Part A**: what to upload, and what must never be uploaded
- **Part B**: how to put the website online, step by step (the guide does the final **Publish** step alone)
- **Part C**: how to put the chemical and equipment list online as a search box
- **Part D**: how changes are made and approved after the website is live
- **Part E**: how to do common changes (papers, people, photos, books, patents…)
- **Part F**: problems and fixes
- **Part G**: notes for whoever looks after the website in future (a person or an AI assistant)

The longer technical notes are in two files in the website folder: **README.md** (editing) and
**DEPLOYMENT-GUIDE.md** (Google Forms, visitor map, Google Search). This handbook is the one to start with.

> **Who does what**
> - **The preparer** (a lab member) does everything in this handbook *except* the steps marked
>   **★ GUIDE ONLY ★**.
> - **The guide (PI)** does only the steps marked **★ GUIDE ONLY ★**: the one-time **Publish**
>   (Part B, step B8) and, later, approving each change (Part D, step D3).
> - If a step is not marked ★ GUIDE ONLY ★, it does **not** make anything visible to the public.

---

## Part A. What to upload, and what never to upload

### A1. The three places the website uses

| Place | What lives there | Who can see it |
|---|---|---|
| **GitHub** (github.com), account made with the lab email | The website files (the `qsl-website` folder) | **Everyone**, once the guide publishes |
| **Google Drive** of the lab Google account | The chemical and equipment list (a Google Sheet), application forms and answers | Only the lab. The website receives only the search answers (name + available or not) |
| **Cloudflare** (optional, later) | The visitor counter for the India map | Only the lab |

### A2. Upload to GitHub: the contents of the `qsl-website` folder

The website is the folder **`qsl-website`** (also packed as **`QSL-Website-Full.zip`**). It holds about
65 files: `index.html`, and the folders `css`, `js`, `data`, `assets`, `tools`, `google-apps-script`,
`cloudflare-worker`, `.github`, plus `README.md`, `DEPLOYMENT-GUIDE.md`, this handbook, `robots.txt` and
`sitemap.xml`. Upload **all of them**, keeping the folders as they are.

### A3. Do NOT upload

| File | Why not |
|---|---|
| `QSL-Website-Share.html` | It is a one-file **copy for viewing** (to send by email or WhatsApp). It is large (about 3.4 MB) and cannot be updated piece by piece. The real website is the folder |
| Any **Excel file** (chemicals, equipment, strains) | Everything on GitHub is public, including quantities, prices and asset numbers. The list goes to **Google Drive** instead (Part C) |
| The PI's **CV**, ID documents, **Patch** Word files, this handbook's Word copy | Private documents |
| Original photos straight from the phone or camera | Too large. Make them smaller first (Part E7) |
| Any **password, API key or private link** | Anything on GitHub becomes public |

---

## Part B. Put the website online (first time)

Everything here takes about an hour. Steps B1 to B7 are done by the **preparer**. **Nothing is visible
to the public until the guide does step B8.**

### B1. Create the GitHub account (preparer, once)

1. Go to <https://github.com/signup>. Sign up with the **lab email** (`quorumsensing@sastra.ac.in`), so
   the website never depends on one person's account.
2. Choose a **username**. The website address is made from it:
   username `qsl-sastra` → website address **`https://qsl-sastra.github.io`**.
   Pick a short name the guide agrees with. It is hard to change later.
3. Choose the **Free** plan.
4. Turn on two-step login: your picture (top right) → **Settings → Password and authentication →
   Enable two-factor authentication**. Save the **recovery codes** with the PI, in a safe place.
   **Never write passwords or recovery codes in this handbook or in an email.**

### B2. Put the website address into three files (preparer, on your computer)

The address must be written into the files before uploading, so that Google and link previews
(WhatsApp etc.) show the right address.

1. Unzip `QSL-Website-Full.zip`, or use the `qsl-website` folder directly.
2. Open `index.html` in **Notepad** (right-click → Open with → Notepad).
3. Press **Ctrl+H**. In **Find what**, type `REPLACE-WITH-YOUR-DOMAIN`. In **Replace with**, type your
   address **without** `https://` and without a final `/`, e.g. `qsl-sastra.github.io`.
4. Click **Replace All** (7 places in `index.html`), then **File → Save**.
5. Do the same in `robots.txt` (2 places) and `sitemap.xml` (2 places).

### B3. Create the repository as PRIVATE (preparer, once)

A "repository" is the website's folder on GitHub.

1. On github.com, click **+** (top right) → **New repository**.
2. **Repository name:** exactly `username.github.io`, using your username, e.g. `qsl-sastra.github.io`.
3. Choose **Private**. ⚠ This keeps everything hidden while you prepare. It becomes public only at
   step B8, by the guide.
4. Leave everything else as it is. Click **Create repository**.

### B4. Upload the website files (preparer)

1. On the new, empty repository page, click the link **uploading an existing file**.
2. On your computer, open the `qsl-website` folder and press **Ctrl+A** to select **everything inside
   it**. Drag the selection onto the GitHub page. Use Chrome or Edge.
   Drag the **contents**, not the `qsl-website` folder itself: `index.html` must be at the top level
   of the repository.
3. Wait until every file is listed. At the bottom, type a short message such as
   `First upload of the website`, then click **Commit changes**.
4. **Check:** the repository's front page must show `index.html` and the folders `assets`, `css`,
   `data`, `js` and the others. Click into **`.github` → `workflows`** and check that
   `update-publications.yml` is there. Folders whose names start with a dot are sometimes skipped. If it is
   missing: **Add file → Create new file**, type the name
   `.github/workflows/update-publications.yml` (the `/` signs make the folders), paste the contents of that
   file from your computer, then **Commit changes**.

### B5. Connect the chemical and equipment search

Do **Part C** now, so the search works from the first day. It does not make anything public.

### B6. Check the site on your computer before publishing (preparer)

1. On your computer, double-click `qsl-website\index.html`. It opens in your browser and works without
   internet (except the fonts and the search box).
2. Go through it: names, photos, papers, books, patents, alumni, contact. Also try it on a narrow window.
3. Add `?review` at the end of the address in the browser bar and press Enter. Any item still waiting
   for information gets a gold outline.
4. If something is wrong, correct it on GitHub (Part E) or on your computer and upload that file again
   (B4: **Add file → Upload files**; a file with the same name is replaced).
5. Tell the guide the website is ready to publish.

### B7. Before publishing: what the guide should know

- After step B8, the address (e.g. `https://qsl-sastra.github.io`) works for **everyone** on any
  computer or phone.
- After publishing, **every change approved by the guide** (Part D) goes live within about two
  minutes.

### B8. ★ GUIDE ONLY ★: PUBLISH THE WEBSITE (once)

> **Preparer: do not do this step.** These two settings are the only things that make the website
> public.

Signed in to github.com with the lab account, open the repository (e.g. `qsl-sastra.github.io`):

**Part 1: make the repository public**
1. Click **Settings** (top of the repository page, gear icon).
2. Stay on **General**. Scroll to the very bottom, to the red **Danger Zone**.
3. Click **Change visibility** → **Change to public**. GitHub asks two or three times to confirm
   ("I want to make this repository public" and so on). Follow the boxes and confirm.

**Part 2: switch on the website**
4. Still in **Settings**, click **Pages** in the left menu.
5. Under **Build and deployment** → **Source**, choose **Deploy from a branch**.
   Under **Branch**, choose **main** and **/ (root)**. Click **Save**.
6. Wait two minutes and refresh the page. It shows **"Your site is live at
   https://qsl-sastra.github.io/"**. Click **Visit site**.

**The website is now live.** Anyone who types the address sees it.

### B9. Straight after publishing (preparer, once)

These steps do not publish anything; they protect and complete the live site.

1. **Safety lock** (so no change can go live without the guide's approval):
   repository → **Settings → Rules → Rulesets → New ruleset → New branch ruleset**.
   - **Ruleset name:** `Protect main`
   - **Enforcement status:** **Active**
   - **Target branches → Add target → Include default branch**
   - Under **Rules**, tick **Require a pull request before merging** (leave "Required approvals" at 0).
     Leave **Restrict deletions** and **Block force pushes** ticked.
   - Click **Create**.
   From now on nobody can change the live website directly. Every change goes through Part D.
2. **Publication helper** (fills in paper details from a DOI):
   **Settings → Actions → General → Workflow permissions → Read and write permissions → Save**.
   Then open the **Actions** tab; if GitHub asks, click **I understand my workflows, go ahead and enable
   them**.
3. **Check the live site** on a computer and a phone: photos show, the research map works, the
   chemical search answers (try "glucose"), "Apply by email" opens an email.
4. **Google Search**: register the site in Google Search Console, so that people find it by searching
   "Quorum Sensing Lab SASTRA": DEPLOYMENT-GUIDE.md, **section 8**. (It needs one small change to
   `index.html`. Make it through Part D, so the guide approves it.) Google usually lists a new site
   within a few days to a few weeks.
5. **Ask for links**: ask the CRID / SASTRA web team to link to the website, and add the address to the
   PI's Google Scholar, ORCID, ResearchGate and LinkedIn profiles. Links from trusted sites help most
   with Google.

### B10. Optional later steps

| Step | Where |
|---|---|
| A shorter, official address such as `qsl.sastra.edu`: ask SASTRA IT for a "CNAME record" pointing to `qsl-sastra.github.io`. Entering it in **Settings → Pages → Custom domain** changes the public address, so that click is **★ GUIDE ONLY ★** | DEPLOYMENT-GUIDE.md section 5 |
| Application form (Google Form) instead of "Apply by email" | DEPLOYMENT-GUIDE.md section 7 |
| Live visitor numbers on the India map (free Cloudflare account) | DEPLOYMENT-GUIDE.md section 9 |

---

## Part C. The chemical and equipment list (one Excel file)

**How it works.** The Excel file goes to the lab's **Google Drive** (private), not to GitHub. A small
Google program ("Apps Script", already written: `google-apps-script/inventory-search.gs`) reads it.
When a visitor types, for example, "glucose" in the website's search box, the program replies with
**only** the matching names and whether they are available. The full list, quantities, prices, suppliers
and asset numbers are **never** sent to the website.

**What a visitor sees**

| Search | Possible answers |
|---|---|
| Chemical | **Available** · **Not Available** · **Not recorded – please check with the lab** |
| Equipment | **Available** · **Under maintenance** · **Not available** · **Status not recorded – please check with the lab** |

A visitor must type at least 3 letters and sees at most 10 results.

### C1. Prepare the Excel file (preparer, on your computer)

Keep **chemicals** and **equipment** on **separate tabs** (sheets) of the same Excel file. If everything
is on one tab today, make a new tab called `Equipment` and move the equipment rows there (filter, then
cut and paste).

**Chemical tab(s)** (you can have several, e.g. one per letter, or `FRIDGE`, `SOLVENT`):
- **Row 1 must be the heading row.**
- The name column's heading must contain **Chemical** or **Name**, e.g. `Chemical name`.
- The amount column's heading must contain **Total**, **Quantity**, **Qty** or **Stock**.
  Amount more than 0 = Available; 0 = Not Available; empty = Not recorded.
  (Instead of an amount you may use a column headed exactly **Availability** with **Yes** / **No**.)
- ⚠ The website takes the **first** matching column from the left. So put the chemical name column to
  the left of any other column with "name" in its heading (e.g. "Supplier name"), and put the amount
  column to the left of any price column with "Total" in its heading (or call that one "Price (Rs)").

**Equipment tab** (call it `Equipment`):
- The heading row can be any of the first 5 rows (a title above it is fine).
- The name column's heading must be **exactly** one of: `Equipment`, `Instrument`, `Equipment name`,
  `Instrument name`, `Name`, `Item`, `Description`.
- The status column's heading must be **exactly** one of: `Status`, `Condition`, `Availability`,
  `Working status`, `Current status`, `Working condition`.
- Status words:

  | Write in Status | Website shows |
  |---|---|
  | Working, Available, Functional, In use, OK, Good, Yes, Operational, In service | **Available** |
  | anything with maintenance, repair, service, servicing, calibration, under AMC | **Under maintenance** |
  | Not working, Out of order, Broken, Faulty, Condemned, Not available, No | **Not available** |
  | empty, or any other word | **Status not recorded** |

- Other columns (make, model, asset number, price, supplier, room) can stay. They are never shown.
- A summary or notes tab: note its name for step C3 (`SKIP_TABS`).

### C2. Put the file in the lab Google Drive (preparer)

1. Go to <https://drive.google.com>, signed in with the **lab Google account**.
2. **New → File upload** → choose the Excel file.
3. Double-click it, then **File → Save as Google Sheets**. A Google Sheet opens. **Use this Google Sheet
   from now on.** You may delete the uploaded Excel copy in Drive.
4. Keep it **private**: do not click Share, or check that **Share → General access** says **Restricted**.
5. Copy the sheet's **ID**: the long part of the address between `/d/` and `/edit`:
   `https://docs.google.com/spreadsheets/d/`**`1AbCdEf...XyZ`**`/edit`

### C3. Create the search program (preparer)

1. Go to <https://script.google.com>, signed in with the **same lab Google account** → **New project**.
2. Delete the few lines already there. Open `google-apps-script/inventory-search.gs` from the website
   folder in Notepad, copy **all** of it, and paste it in.
3. Near the top, in **SETTINGS**, change three things. Use straight quotes `'...'` and keep the square
   brackets:

   ```js
   CHEMICAL_SHEET_IDS: [
     '1AbCdEf...XyZ'
   ],
   INSTRUMENT_SHEET_IDS: [
     '1AbCdEf...XyZ'
   ],
   INSTRUMENT_TABS: ['Equipment'],
   ```

   The **same ID** goes in both lists, because chemicals and equipment are in one file.
   `INSTRUMENT_TABS` holds the name of the equipment tab. Equipment is searched only there, and
   chemicals only on the other tabs. To ignore a summary tab, add its name to `SKIP_TABS`, e.g.
   `SKIP_TABS: ['Overall', 'Summary'],`.
4. Click the project name ("Untitled project") and call it `QSL inventory search`. Press **Ctrl+S**.

### C4. Test it (preparer)

1. In the bar above the code, choose **testSearch** in the function list, then click **Run**.
2. Google asks for permission: **Review permissions** → choose the lab account → Google warns
   "Google hasn't verified this app" (because the lab wrote it) → **Advanced → Go to QSL inventory search
   (unsafe)** → **Allow**. It only reads your sheets.
3. The **Execution log** at the bottom shows "Chemical rows read: …", the results for "glucose",
   "Instrument rows read: …" and one sample equipment search. If a number is 0, check the headings
   (C1) and the IDs (C3).

### C5. Make the search reachable and connect it to the website (preparer)

This makes the search program answer the website. It does not publish the website.

1. **Deploy → New deployment** → click the gear next to "Select type" → **Web app**.
2. Description `v1`. **Execute as: Me**. **Who has access: Anyone**. Click **Deploy**.
   (If "Anyone" is missing, the account is managed by the university and blocks this. Ask SASTRA IT to
   allow Apps Script web apps, or use a lab Gmail account that can view the sheet.)
3. Copy the **Web app URL** (it ends in `/exec`).
4. On GitHub, open `data/site-config.js` → pencil icon (**Edit this file**). Paste the URL between the
   quotes of `inventorySearchUrl: "",`, so it reads `inventorySearchUrl: "https://script.google.com/macros/s/…/exec",`.
   Save it: before publishing (B8), **Commit changes** directly; after publishing, use Part D.
5. After the website is live, search "glucose" and one equipment name. The first search can take a few
   seconds.

### C6. Keeping the list up to date (anyone in the lab)

- **Easiest:** edit the **Google Sheet** directly (it works like Excel). The website shows the change
  within **10 minutes**. No GitHub step and no approval is needed: only availability changes.
- **If you prefer to work in Excel:** open the Google Sheet → **File → Import → Upload** → choose the
  updated Excel file → **Replace spreadsheet** → **Import data**. This keeps the same ID, so the search
  keeps working.
  ⚠ Uploading the Excel file to Drive again as a **new** file does **not** work: it gets a new ID.
- Keep the same headings and the tab name `Equipment`. New chemical tabs are picked up automatically.
- To change the program later (e.g. a new tab name): edit it at script.google.com → **Ctrl+S** →
  **Deploy → Manage deployments → pencil → Version: New version → Deploy**. The URL stays the same.
- Optional: to also show quantities, the storage tab, or the equipment room, set `SHOW_QUANTITY`,
  `SHOW_STORAGE` or `SHOW_INSTRUMENT_LOCATION` to `true` (they are off).

---

## Part D. Changing the live website (with the guide's approval)

After the website is published, changes go in two stages. **Nothing goes live until the guide
approves it.**

```
Preparer makes changes on a DRAFT branch  ──►  "Pull request" (a request to publish)
                                                         │
                         ★ Guide clicks "Merge pull request" ★
                                                         ▼
                                         Live on the website in about 2 minutes
```

### D1. Start a draft (preparer)

1. Open the file to change on github.com, e.g. `data/publications.js`, and click the **pencil icon**
   (**Edit this file**).
2. Make the change (see Part E for each kind).
3. Click **Commit changes…** (green button). In the box:
   - write a short message, e.g. `Add 2 papers from January 2027`;
   - choose **Create a new branch for this commit and start a pull request**;
   - give the branch a simple name, e.g. `jan-2027-updates`;
   - click **Propose changes**.
4. On the next page, click **Create pull request**. **Nothing is live yet.**

### D2. More changes in the same draft (preparer)

To group several changes (e.g. a new paper **and** a new photo) for one approval:

1. On the repository's front page, click the **branch menu** (it says `main`, top left of the file
   list) and choose your draft branch, e.g. `jan-2027-updates`.
2. Edit files (pencil) or upload photos (**Add file → Upload files**). When committing, choose
   **Commit directly to the `jan-2027-updates` branch**.
3. The open pull request includes these changes automatically.
4. **Check the draft on your computer:** with your branch selected, **Code → Download ZIP**, unzip it,
   double-click `index.html`.
5. When the draft is ready, tell the guide.

### D3. ★ GUIDE ONLY ★: approve and publish a change

1. Repository → **Pull requests** tab → click the request.
2. Click the **Files changed** tab to see what changed: red lines are removed, green lines are added.
3. If it is fine: go back to **Conversation** → **Merge pull request** → **Confirm merge**.
   The change is live in about two minutes. (Then **Delete branch**, to keep things tidy.)
4. If it is not fine: write a comment, or click **Close pull request**. Nothing changes on the website.

### D4. Undo a published change

On the merged pull request, click **Revert**. GitHub creates a new pull request that undoes it. The guide
merges it (D3). Every past version is kept forever, so nothing is ever truly lost.

### D5. Seeing that a change is live

Repository → **Actions** tab → newest **pages build and deployment**: yellow dot = publishing,
green tick = live, red cross = failed (the previous version stays online). If the website still shows the
old version, press **Ctrl+F5** (on a phone, close and reopen the page).

---

## Part E. How to make common changes

**Three rules for every data file** (the files in the `data` folder):
1. Change only the text **between the quotation marks** `"..."`.
2. Keep the **commas**: every line inside `{ ... }` ends with `,` and every `}` between two entries is
   followed by `,`.
3. **Check the draft** (D2 step 4) before asking the guide. If a whole section suddenly disappears, a
   quote or comma is missing.

File names of photos: **lower case, hyphens, no spaces**, e.g. `priya-ramesh.jpg` (not `Priya Ramesh.JPG`).

### E1. Add a new paper: `data/publications.js`

**The quick way (only the DOI).** Just below the line `QSL.publications = [`, paste:

```js
  {
    doi: "10.xxxx/xxxxx",
    areas: ["qs"],
    selected: true
  },
```

- `doi`: the paper's DOI, without `https://doi.org/`.
- `areas`: the research area codes (one or more):
  `qs` quorum sensing · `biofilm` biofilms and devices · `oral` oral and dental · `candida` Candida and
  antifungals · `vibrio` Vibrio and enteric · `uti` urinary tract infections · `amr` antimicrobial
  resistance · `natural` natural products and drug repurposing · `metal` metal complexes and metal
  oxides · `nano` nanomedicine and drug delivery · `diag` diagnostics and biosensing · `comp`
  computational biology · `aiamr` AI in AMR diagnosis.
- `selected: true` also lists it under **Selected publications** for its year (keep up to 10 a year);
  `false` = research map only.

After you commit this to your draft branch, the **publication helper** (on GitHub) fills in the title,
journal and year within a few minutes and adds `status: "auto"` to the draft. **Check those details**,
then change `"auto"` to `"verified"` before asking the guide to approve.
To type everything yourself, see README.md section 3 (the "full way").

**New papers found automatically.** Every Monday the helper looks for new QSL papers (in OpenAlex and the
PI's ORCID). See **Actions → Update publications → newest run → Summary**. **Nothing is added by
itself**: copy any real QSL paper into `data/publications.js` as above.

**Remove a paper:** delete its block, from `{` to `},`.

### E2. Research scholars: `data/researchers.js`

- **Add:** copy one whole block `{ ... },` and change name, team, team icon (`detective`, `shield`,
  `sword` or `key`), year joined, email, photo, graphical abstract.
- **Photo:** square, about 600 × 600 pixels, upload to `assets/images/research-scholars/`, e.g.
  `priya-ramesh.jpg`, and write `photo: "assets/images/research-scholars/priya-ramesh.jpg",`.
- **Graphical abstract:** landscape, about 2:1 (e.g. 1600 × 760), JPG under 500 KB, upload to
  `assets/images/graphical-abstracts/`, and write its path in `graphicalAbstract`.
- **Replace a photo or abstract:** upload a new file with **exactly the same name** into the same
  folder. It replaces the old one, and no data file changes.
- The heading "Current Members – N Research Scholars" counts by itself.

### E3. A scholar graduates: move to alumni

1. Delete the scholar's block from `data/researchers.js`.
2. In `data/alumni.js`, copy an existing block and fill in: name with "Dr.", photo
   (`assets/images/alumni/…`, square), `fellowship` (gold badge; for two badges write
   `["Teaching Assistant", "DST NIDHI-PRAYAS Awardee"]`), `thesis`, `qslYears`, `currentRole`,
   `organization`. Leave unknown fields as `""`: they are simply not shown.
3. Cards appear in the order of the blocks.

### E4. Books, chapters, patents, honours and awards: `data/pi-record.js`

Each list starts with a short explanation of its fields. Copy an entry, change it. Newest is shown first
automatically, and the counts at the top of chapter 08 update by themselves. Only **Published** and
**Granted** patents are shown. Honours and awards appear under the PI's details.

### E5. Technologies and funded projects: `data/projects.js`

Same idea. A grant amount can be hidden with `amount: ""`.

### E6. Life in the lab photos: `data/gallery.js`

1. Upload the photo (about 1600 pixels wide, under 300 KB) to its category folder:
   `assets/images/gallery/lab/`, `workshops/`, `conferences/` or `achievements/`.
2. In `data/gallery.js`, add a block to `photos`:

   ```js
       {
         category: "workshops",
         file: "assets/images/gallery/workshops/biofilm-workshop-2027.jpg",
         caption: "Hands-on biofilm workshop",
         date: "March 2027",
         alt: "Students at the bench during the biofilm workshop"
       },
   ```

### E7. Making photos smaller

Open <https://squoosh.app> (free, works in the browser) → drop the photo → **Resize** to the width
needed (600 for people, 1600 for gallery and abstracts) → **MozJPEG**, quality 75–80 → **Download**.
Rename it in lower case with hyphens.

### E8. Contact details, links, email, forms: `data/site-config.js`

| What | Line |
|---|---|
| Lab email (every button at once) | `labEmail` |
| Phone, postal address | `contact` |
| PI's Google Scholar, ORCID, ResearchGate, LinkedIn, Scopus, website, email | `piProfiles` (empty `""` = button hidden) |
| Google Form links for applications | `applicationForms` |
| Chemical and equipment search link | `inventorySearchUrl` |
| India visitor map counter link | `visitorCounterUrl` |
| Footer documents (PDF in `assets/documents/`) | `documents` |

### E9. Fixed text on the page: `index.html`

Text such as the PI's designation, other roles, qualifications, research interests, the About text and
the facilities list is written in `index.html`. Open it on GitHub, press **Ctrl+F** in the browser to
find the words, edit **only the words** between the tags (`<…>`), and keep the tags unchanged.

### E10. Rebuild the one-file copy for sharing (optional)

`QSL-Website-Share.html` does not update by itself. To make a fresh one, you need **Node.js**
(free, <https://nodejs.org>) and the website folder on your computer (D2 step 4 gives a ZIP of the
latest version). Open a terminal in the website folder and type:

```
node tools/build-share-file.js
```

The new `QSL-Website-Share.html` appears in the folder **above** the website folder. Never upload it to
GitHub.

---

## Part F. Problems and fixes

| Problem | Likely cause and fix |
|---|---|
| A photo does not show (blank or initials) | File name differs from what is written in the data file. `Photo.JPG` ≠ `photo.jpg`. Rename the file in lower case, or correct the path |
| A whole section is empty | A quote or comma is missing in the data file just edited. Compare with the block above it, or revert (D4) |
| Change not visible after approval | Wait 2 minutes, check **Actions** (D5), press **Ctrl+F5** |
| Chemical/equipment search says "not connected" | `inventorySearchUrl` in `data/site-config.js` is empty or wrong |
| Search says "could not be read" | The Google Sheet was replaced by a new file (new ID), or a heading was renamed. Fix the ID in the script (C3) and deploy a new version (C6) |
| Search finds nothing in the equipment | The tab name is not the one in `INSTRUMENT_TABS`, or the heading is not one of the exact words (C1) |
| GitHub refuses "Commit directly to the main branch" | Correct: the safety lock (B9) is working. Use a draft branch (D1) |
| Red cross on "Update publications" in Actions | Open it to read why. The website is not affected. Papers can always be typed by hand (README section 3) |
| Someone accidentally published or merged | Revert it (D4). The guide merges the revert |

---

## Part G. For whoever looks after the website in future

### G1. Keep these safe (not in this handbook, not in email)

The lab email account's password; GitHub, Google and Cloudflare passwords; GitHub recovery codes. All
accounts use the **lab email**, so access passes from batch to batch. When a lab member leaves, the PI
changes the passwords.

| Service | Login | Used for |
|---|---|---|
| GitHub | lab email, username `________________` | The website files and publishing |
| Google (lab account) | `________________` | Inventory Google Sheet, Apps Script, Google Forms, Search Console |
| Cloudflare (if set up) | lab email | Visitor counter |
| Website address | `https://________________` | |

### G2. If you ask an AI assistant (such as Claude) to make changes

Give it **this handbook** and the **website folder** (download it from GitHub: **Code → Download ZIP**),
and say exactly what to change. Useful facts for the assistant:

- **Static website, no build step.** `index.html` + `css/style.css` + `js/*.js`. Content is in
  `data/*.js`, which set `window.QSL`; `js/content.js` builds the sections from it and runs before
  `js/main.js` (behaviour, animations). `css/style.css` ends with sections "6. PATCH V.1 ADDITIONS" and
  "7. PATCH V.2 ADDITIONS".
- **Class names:** `sp-` belongs to Selected publications; `bk-` to the bookshelf (chapter 08). Do not
  reuse them elsewhere.
- **Inventory search:** `google-apps-script/inventory-search.gs`, deployed separately at
  script.google.com, reads a private Google Sheet (one workbook; equipment tab listed in
  `INSTRUMENT_TABS`). Only name + availability are returned. Never put the inventory on GitHub.
- **Publication helper:** `.github/workflows/update-publications.yml` runs
  `tools/update-publications.js` (Crossref, OpenAlex, ORCID). It fills DOI-only entries on the branch
  where they were added, and on Mondays lists candidates; it never adds papers to the website by itself.
- **Publishing:** GitHub Pages from `main`, protected by a ruleset; changes arrive by pull request,
  merged only by the PI.
- **One-file copy:** `tools/build-share-file.js`.
- **Lab rules for content:**
  - never invent publications, names, photos, emails or laboratory information;
  - mark anything that cannot be verified;
  - no passwords, API keys or private Drive links anywhere in the files;
  - no generated or stock photographs of people;
  - keep the AI in AMR Diagnosis research category;
  - simple English;
  - keep the existing design unless asked.
- **Private documents** (the PI's ID documents) are never used or published. Only the PI's CV was used,
  for books, patents, awards, funding and qualifications.

### G3. Information still to be confirmed by the lab (December 2026)

These were taken from documents but should be checked. Each has a `check:` note in its data file, which
the website never shows.

- Sapphire Award year (2003) vs. joining SASTRA (2009), in `data/pi-record.js`.
- Dr. Gopalakrishnan's thesis title looks cut short; Dr. Sahana Vasudevan's ANRF host institution is
  empty; Dr. Vinothkannan Ravichandran's and Dr. Rekha Arya's current positions differ between documents
  (`data/alumni.js`).
- PI's Scopus link and personal email (empty, so hidden).
- Gallery photos for Laboratory, Workshops, Conferences and Achievements.
- Compare `data/publications.js` with the lab's ResearchGate page, and add any missing papers by DOI.

### G4. Version history

| Date | What changed |
|---|---|
| Oct–Dec 2026 | Website built; Patch V.1 and V.2 changes (PI details, alumni, books and patents, technologies, graphical abstracts, Publications menu) |
| 20 Dec 2026 | This handbook. Inventory search reads one workbook for chemicals and equipment (`INSTRUMENT_TABS`); publishing by PI only via pull requests; `tools/build-share-file.js` added |
