# QSL website: going live, Google services and Google Search

Plain-English, step-by-step. **Start with [QSL-Website-Handbook.md](QSL-Website-Handbook.md)**: it gives the
whole procedure in order (upload, the guide-only Publish step, the chemical and equipment list, and how
changes are approved). This file holds the technical details it refers to. For content edits see also
[README.md](README.md). (The older Word guide QSL-Website-Content-Guide.docx, 7 December 2026, is out of date.)

---

## 1. What is already done, and what needs you

| Part | Status |
|---|---|
| Website code: layout, research map with 13 areas and 52 verified publications, floating PI portrait, 4 bubble-style scholar cards, alumni cards in an even grid, selected publications by year (2021 onwards), chemical and instrument search boxes, Life in the lab gallery with categories and photo viewer, India visitor map, application buttons, mobile layout | **Done** and tested locally |
| Publication helper (fills in details from a DOI; lists possible new papers) | Script **done** and tested locally. The GitHub Action that runs it (`.github/workflows/update-publications.yml`) has **not yet run on GitHub**: check it after the first upload (section 4.5) |
| SEO built into the page: title, description, link previews, favicon, structured data, `robots.txt`, `sitemap.xml` | **Done**, but the site address must be filled in (section 3) |
| Putting the site on the internet | **Needs you**: GitHub account (section 4) |
| Chemical inventory search answering real searches | **Needs you**: Google Sheet + Apps Script deployment (section 6). Tested locally against your real workbooks |
| Instrument inventory search answering real searches | **Needs you**: the instrument Excel file (not supplied yet) as a Google Sheet, its ID in the same script (section 6.4). Tested locally with made-up sample rows only |
| Application form and email notifications | **Needs you**: Google Form (section 7) |
| Appearing in Google Search | **Needs you**: Google Search Console (section 8), then days to weeks of waiting |
| India visitor map showing real numbers | **Needs you**: free Cloudflare account + Worker (section 9). Tested locally with a copy of the Worker; until connected the map shows no numbers |

Nothing in this project contains a password, API key or private Drive link, and nothing should
ever be added: anything in these files becomes public once the site is live.

---

## 2. The recommended set-up, in one paragraph

Host the website free on **GitHub Pages** (from a GitHub account created with the lab email).
Use the free address it gives (`https://<account>.github.io/`), or later point a custom or
SASTRA sub-domain at it. Collect applications with a **Google Form** owned by the lab Google
account (answers go to a Google Sheet, CVs to the lab's Google Drive, and an email arrives for
each one). Answer chemical and instrument searches with a small **Google Apps Script** that reads the
private inventory Google Sheets. Count visitors for the India map with a small **Cloudflare Worker** (free).
Register the site in **Google Search Console** and submit the sitemap.

**Why GitHub Pages?** Free, no adverts, fast in every country, free HTTPS, works with a custom
domain, and it keeps every past version, so a mistake can always be undone. Lab members can
even edit `data/publications.js` directly on github.com in a browser.
**Netlify** (drag-and-drop upload) is a good alternative; **Vercel** is aimed at apps built with
programming frameworks and offers nothing extra for a site like this.

---

## 3. Before the first upload: fill in the site address

You will know the address after step 4.3. For an account called `qsl-sastra` and a repository
called `qsl-sastra.github.io`, it is `qsl-sastra.github.io`.

1. In VS Code, press **Ctrl+Shift+H** (Replace in Files).
2. Search: `REPLACE-WITH-YOUR-DOMAIN` — Replace with: `qsl-sastra.github.io` (your address, no `https://`, no final `/`).
3. Click **Replace All**. This updates `index.html`, `robots.txt` and `sitemap.xml`.

If you move to a custom domain later, repeat this with the new address.

---

## 4. Put the website online (GitHub Pages)

### 4.1 Create the account (once)
1. Go to <https://github.com/signup> and sign up **with the lab email address**, so the site never
   depends on one person's account. Choose a short username such as `qsl-sastra`.
2. Turn on two-factor authentication (Settings → Password and authentication).
3. Optional: add other lab members later as collaborators on the repository (Settings → Collaborators).

### 4.2 Create the repository and upload the files (once)
1. Click **+** (top right) → **New repository**.
2. Repository name: **`<your-username>.github.io`** (e.g. `qsl-sastra.github.io`). This name puts the
   site at the root address. Visibility: **Private** while preparing; the guide makes it public when
   publishing (handbook, step B8). Click **Create repository**.
3. On the empty repository page, click **uploading an existing file**.
4. Open the `qsl-website` folder on your computer, select **everything inside it** (Ctrl+A) and drag
   it onto the GitHub page. Drag the contents, not the `qsl-website` folder itself: `index.html` must
   end up at the top level. (Chrome and Edge upload sub-folders correctly.)
5. Wait for the uploads to finish, then click **Commit changes**.

### 4.3 Switch on GitHub Pages (once): ★ GUIDE ONLY ★
This is the Publish step, done by the guide alone (handbook, step B8): first **Settings → General → Danger Zone →
Change visibility → Change to public**, then:

1. In the repository: **Settings → Pages**.
2. Under **Build and deployment**: Source **Deploy from a branch**, Branch **main**, folder **/ (root)** → **Save**.
3. Wait one or two minutes and refresh. The page shows **"Your site is live at https://qsl-sastra.github.io/"**.
4. Open it on a computer and a phone. Then do section 3 if you have not, and upload the three changed files again.

### 4.4 Update the live site later
Once the safety lock is on (handbook, step B9), every change goes through a draft branch and a pull request that
the guide merges (handbook, Part D). The options below then commit to a draft branch instead of `main`.
Pick whichever suits the person doing it:

- **Small text change, in the browser:** open the file on github.com (e.g. `data/publications.js`) →
  pencil icon (**Edit this file**) → make the change → **Commit changes**. Live within about a minute.
- **New or replaced files (photos):** open the folder on github.com (e.g. `assets/images/alumni`) →
  **Add file → Upload files** → drag the photo in → **Commit changes**. A file with the same name is replaced.
- **Regular editing in VS Code (recommended for the main maintainer):** install **GitHub Desktop**
  (<https://desktop.github.com>), sign in, **File → Clone repository** → choose the repository and a
  folder. Edit those files in VS Code, preview with Live Server, then in GitHub Desktop type a short
  summary (e.g. "Add 2026 publications") → **Commit to main** → **Push origin**.

From then on, the GitHub copy is the master copy. Keep editing the cloned folder, not the old one.

**How a change reaches the live site (automatic).** With "Deploy from a branch" switched on (4.3), GitHub
rebuilds the site by itself after **every** commit to `main`; there is nothing else to press. To watch it:
repository → **Actions** tab → the newest run called **pages build and deployment**. A yellow dot means
"publishing", a green tick means "live" (usually 1–2 minutes), a red cross means it failed (open it to see
why; the previous version stays live meanwhile). Every commit is kept, so any change can be undone:
open the file → **History** → pick the old version.

Browsers keep old copies: if a change does not show, press **Ctrl+F5** (on a phone, reload or open a private tab).

### 4.5 Switch on the publication helper (once, after the first upload)
The repository contains a GitHub Action, **Update publications**, that fills in a paper's title, journal and
year when you add only its DOI to `data/publications.js`, and every Monday lists possible new papers in
`tools/publication-candidates.md` (details: README.md section 3). To let it save its changes:

1. Repository → **Settings → Actions → General** → under **Workflow permissions** choose
   **Read and write permissions** → **Save**.
2. Repository → **Actions** tab → if asked, click **I understand my workflows, go ahead and enable them**.
3. Test it: **Actions → Update publications → Run workflow → Run workflow**. After a minute the run should
   show a green tick. Open it to read what it did ("0 need details from Crossref" is normal when every paper
   is complete).
4. Real test: add one paper by DOI only (README.md section 3), commit, and check a few minutes later that the
   Action committed the filled-in details marked `status: "auto"`.

If a run fails (red cross), open it to read the message; the website itself is not affected, and papers
can always be typed in by hand. The helper never changes papers marked `"verified"`, and never adds new
papers to the website by itself.

---

## 5. Custom domain (optional)

**Not necessary.** Google indexes `github.io` addresses normally. A custom address mainly looks more official.

| Option | Cost | Notes |
|---|---|---|
| `https://qsl-sastra.github.io` | Free | Works today |
| A SASTRA sub-domain such as `qsl.sastra.edu` | Free | Most credible for an academic lab. Ask the university IT team to add a **CNAME record** pointing `qsl` to `<your-username>.github.io` |
| Your own domain, e.g. `qsl-lab.org` / `qsl-lab.in` | Roughly ₹800–1,500 a year | Buy from any registrar using the lab account; renew every year or the address is lost |

To connect a custom domain:
1. Add the DNS record at the registrar (or ask IT): for a sub-domain, a **CNAME** to `<your-username>.github.io`;
   for a bare domain, the four **A** records listed in GitHub's documentation
   (<https://docs.github.com/pages/configuring-a-custom-domain-for-your-github-pages-site>).
2. GitHub repository → **Settings → Pages → Custom domain** → type the domain → **Save**.
3. When the check passes, tick **Enforce HTTPS**.
4. Repeat section 3 with the new address, and add the new address in Search Console (section 8).

---

## 6. Chemical and instrument inventory search

Chapter 10 (Inside the lab) has two search boxes, **Chemical inventory** and **Instrument inventory**. Both
are answered by the same Google Apps Script, which reads the lab's private Google Sheets. The website
never holds the inventory and never lists all items: a visitor types part of a name and sees only the
matching items with their availability. Asset numbers, prices, purchase details and every other column are
never sent to the website.

### 6.1 Options compared

| Option | Verdict |
|---|---|
| Google Sheets API called from the web page | **Not recommended.** Needs an API key inside the public JavaScript and a publicly readable sheet, so anyone could download the whole inventory |
| "Publish to the web" / public Google Sheet | **Not recommended.** The full sheet becomes readable by anyone with the link |
| JSON file inside the website | Works without Google, but the whole list sits in a public file, and someone must export it after every change |
| **Google Apps Script web app** | **Recommended.** The sheet stays private. The website sends the search word; the script replies with only the matching chemicals and only the fields you allow. Updating the sheet updates the website |

**What a visitor sees.** The chemical name and one of three labels:

| Label | When |
|---|---|
| **Available** | The amount (TOTAL / Quantity column) is more than 0, or an Availability column says Yes / Available |
| **Not Available** | The amount is 0, or an Availability column says No / Not available |
| **Not recorded – please check with the lab** | The chemical is listed but its amount cell is empty (e.g. some FRIDGE rows). The site never guesses |

A chemical that is not in the sheets at all gets "… was not found in the lab's chemical inventory".
Your workbooks have no Availability column today, so the amount decides. If you add a column headed
**Availability** (values Yes / No) to any tab, the script uses it automatically.

**Should the public see the inventory at all?** The script shows only the availability label
by default. Quantities and storage places stay hidden unless you set `SHOW_QUANTITY` or
`SHOW_STORAGE` to `true`. Searches need at least 3 letters and return at most 10 results. Even so,
someone patient could search many words and piece together a list. If that is unacceptable, do not
connect the search; the website then asks visitors to email the lab instead.

### 6.2 Set it up (about 10 minutes, once)
1. **Sheets:** in the lab Google Drive, upload `Chemicals and Solvents 2026.xlsx` and
   `Antibiotics_Dics 2026.xlsx`. Open each one → **File → Save as Google Sheets**. From now on, update
   these Google Sheets instead of the Excel files. Do **not** share them publicly.
2. **Sheet IDs:** open each Google Sheet and copy the long part of its address between `/d/` and `/edit`.
3. **Script:** go to <https://script.google.com> signed in as the lab account → **New project**. Delete
   the sample code, paste the whole of `google-apps-script/inventory-search.gs`, and paste the two IDs
   into `CHEMICAL_SHEET_IDS` (replacing the `PASTE-...` placeholders). Name the project "QSL inventory
   search" and save (Ctrl+S). (Leave `INSTRUMENT_SHEET_IDS` as it is until section 6.4.)
4. **Test:** choose `testSearch` in the function menu → **Run** → **Review permissions** → choose the
   lab account → **Allow**. (Google warns that the app is unverified because you wrote it. Click
   **Advanced → Go to QSL inventory search**.) The Execution log should show the number of rows read
   and the results for "glucose". (In a local test on copies of your current Excel files, the script answered
   "glucose", "tris", "cipro" and "azithromycin" correctly and reported "fluconazole" as not found.)
5. **Deploy:** **Deploy → New deployment** → gear icon → **Web app**.
   Description "v1"; **Execute as: Me**; **Who has access: Anyone** → **Deploy**. Copy the **Web app URL** (ends in `/exec`).
6. **Connect the website:** paste the URL into `inventorySearchUrl` in `data/site-config.js`, then upload that file (section 4.4).
7. **Check:** on the live site, search "glucose". The first search can take a few seconds while Google starts the script.

Notes:
- If **Anyone** is missing in step 5, the lab account is managed by the university (Google Workspace) and
  public web apps are blocked. Ask IT to allow them, or deploy from a regular Gmail account that has view access to the sheets.
- After changing the script: **Deploy → Manage deployments → pencil → Version: New version → Deploy**. The URL stays the same.
- The script reads every tab, including tab names like FRIDGE and SOLVENT. Add tabs to `SKIP_TABS` to hide them.
- Changes in the sheet appear on the website within 10 minutes (`CACHE_MINUTES`).
- At present the ANTIBIOTICS and ANTIFUNGALS tabs of the chemicals workbook are empty, so antifungals such as
  fluconazole will show "not found" until they are entered.
- `Strains 2026.xlsx` is deliberately **not** connected (strain collections are usually kept private).
- **Do not upload the Excel files to GitHub.** Everything in the GitHub repository is public, including
  quantities and storage places.

### 6.3 Updating the inventory later
- **Easiest:** edit the Google Sheet itself (it works like Excel; **File → Download → Microsoft Excel** gives you an
  Excel copy at any time). The website follows within 10 minutes.
- **If you prefer to keep working in Excel:** open the Google Sheet → **File → Import → Upload** → choose the updated
  `.xlsx` → Import location **Replace spreadsheet** → **Import data**. This keeps the same Sheet ID, so the
  script and the website keep working. (Uploading the Excel file to Drive again as a *new* file does **not** work:
  it gets a new ID.)
- Keep the same column headings (CHEMICALS / NAME / Solvents for the name, TOTAL / Quantity for the amount).
  New tabs are picked up automatically.

### 6.4 Add the instrument inventory (when the instrument Excel file is ready)
The instrument search box is already on the website; until it is connected it says "The instrument search is
not connected yet" and offers an email link.

1. **Prepare the sheet.** The script needs, in one of the first five rows, a heading for the instrument name
   (`Instrument`, `Equipment`, `Instrument name`, `Equipment name`, `Name` or `Item`) and, ideally, a status heading
   (`Status`, `Condition`, `Availability`, `Working status`). Other columns (asset ID, make, purchase value, date,
   supplier, room…) can stay in the sheet: **they are never sent to the website.**
2. **Status words** the script understands:

   | Website shows | Words in the Status cell |
   |---|---|
   | **Available** | Working, Available, Functional, In use, OK, Good, Yes, Operational, In service |
   | **Under maintenance** | anything containing maintenance, repair, service/servicing, calibration, under AMC |
   | **Not available** | Not working, Out of order, Broken, Faulty, Condemned, Unavailable, Not available, No, Non-functional |
   | **Status not recorded – please check with the lab** | an empty cell, or any other word |

   If the same instrument appears on several rows (several units), the website shows the best status
   (one working unit = Available).
3. Upload the Excel file to the lab Google Drive → **File → Save as Google Sheets**. Do not share it publicly.
4. Copy its ID (between `/d/` and `/edit`) into `INSTRUMENT_SHEET_IDS` in the script at script.google.com.
   **One workbook for chemicals and equipment?** Put the same ID in both `CHEMICAL_SHEET_IDS` and
   `INSTRUMENT_SHEET_IDS`, and the equipment tab's name in `INSTRUMENT_TABS`, e.g. `['Equipment']` (handbook, Part C).
5. Run `testSearch` once: the log now also shows "Instrument rows read: …" and a sample search.
6. **Deploy → Manage deployments → pencil → Version: New version → Deploy.** The web app URL stays the same,
   so nothing changes in `data/site-config.js`. (If the website's search was never connected, do 6.2 step 5–6.)
7. Optional: to show a Location/Room column, set `SHOW_INSTRUMENT_LOCATION: true` (off by default).

**Important if you deployed the script before December 2026:** the setting `SPREADSHEET_IDS` is now called
`CHEMICAL_SHEET_IDS`. Paste the new script, put your chemical sheet IDs back into `CHEMICAL_SHEET_IDS`, and
deploy a **new version** (step 6); otherwise the chemical search stops finding anything.

---

## 7. Applications (summer internship, B.Tech/M.Tech projects…)

### 7.1 Options compared

| Option | Good | Watch out |
|---|---|---|
| **Google Form + Sheet + Drive** (recommended) | No code; anyone in the lab can edit questions; answers land in a Sheet; uploaded CVs go to the lab Drive, private; email alerts built in | File uploads require the applicant to sign in with any Google account |
| Custom form on the website + Apps Script | Matches the site design; no sign-in for applicants | Code to maintain; must handle file uploads and spam; Gmail sending limits; harder for non-programmers |
| Third-party form service or own server | Polished | Usually paid beyond small volumes; applicant data stored outside the lab's Google account |

Until a form link is added, the website already works: **Apply by email** asks for the applicant's
name and opens their email app with the subject filled in (e.g. "Summer Internship Application – Priya R")
and a short template, plus "copy address" buttons for people using webmail.

### 7.2 Create the Google Form (signed in as the lab account)
1. <https://forms.google.com> → **Blank form**. Title: "QSL Summer Internship Application" (or one form for all routes).
2. **Settings → Responses → Collect email addresses: Verified.**
3. Suggested questions: Full name · Phone · Institution · Programme and year of study · Application type
   (Summer internship / B.Tech–M.Tech project / Research associate / PhD enquiry) · Preferred start date
   and duration · Research areas of interest (checkboxes) · Short statement of interest ·
   **Upload CV** (question type *File upload*: allow PDF only, max 1 file, 10 MB) · Optional supporting documents.
4. **Responses → Link to Sheets → Create a new spreadsheet.** Every application becomes a row.
5. **Responses → ⋮ → Get email notifications for new responses.** The lab inbox now gets an alert for each one.
6. Optional, for the full answers in the email: open the form → **⋮ → Apps Script**, paste
   `google-apps-script/application-notifications.gs`, set `LAB_EMAIL`, choose `installTrigger` → **Run** → allow.
7. Share editing with other lab members (**⋮ → Add collaborators**) so the form never depends on one person.
8. **Send → link icon → Copy.** Paste the link into `data/site-config.js` → `applicationForms`
   (the same link in every line if you use one form). Upload the file. The cards now show **Apply now**,
   with "or apply by email" underneath.

Uploaded files are stored in the lab's Google Drive in a folder named after the form, visible only to the form's owners.

---

## 8. Getting found on Google

### 8.1 What has been built in
- A descriptive page title and description naming the lab, the PI, SASTRA and the research topics.
- Link-preview tags (shared links show the lab logo and name), favicons.
- Structured data telling Google this is a research organisation within SASTRA Deemed University.
- `robots.txt` (allows search engines) and `sitemap.xml` (lists the page).
- Meta keywords are deliberately **not** used: Google ignores them.

### 8.2 Register the site with Google Search Console (once)
1. Go to <https://search.google.com/search-console>, signed in as the lab Google account.
2. **Add property → URL prefix** → type the full address, e.g. `https://qsl-sastra.github.io/` → **Continue**.
3. Choose **HTML tag**. Copy the `<meta name="google-site-verification" ...>` line.
4. In `index.html`, find the commented line `<!-- <meta name="google-site-verification" ...> -->`, replace it with
   the line you copied (without the `<!--` `-->`), and upload `index.html`. Wait a minute, then click **Verify**.
5. **Sitemaps** (left menu) → type `sitemap.xml` → **Submit**. Status should become "Success".
6. **URL inspection** (top search bar) → paste the home page address → **Request indexing**.

### 8.3 Check that Google can see it
- In URL inspection, **Test live URL** should say "URL is available to Google". **View tested page → Screenshot**
  should show the people and publications sections (Google runs the page's JavaScript).
- After a few days, search Google for `site:qsl-sastra.github.io`. If the page is listed, it is indexed.
- Search Console → **Pages** shows indexing status; **Performance** shows which searches find you.

### 8.4 Realistic expectations, and what helps most
New sites usually appear for their own name (e.g. "Quorum Sensing Lab SASTRA") within a few days to a few
weeks. Ranking for general terms such as "quorum sensing" is much harder. What helps most is **links from
trusted sites**:
- Ask the Centre for Research in Infectious Diseases (CRID) / SASTRA web team to link to the lab website from the centre and faculty pages.
- Add the website to the PI's Google Scholar, ORCID, ResearchGate, LinkedIn and Scopus profiles, and to scholars' and alumni profiles.
- Mention the address in email signatures, posters, conference slides and papers' author pages where allowed.
- Keep publications up to date: fresh, relevant content gives Google a reason to visit again.

---

## 9. India visitor map and visitor counter ("Our research community across India")

### 9.1 Why GitHub Pages needs a helper
GitHub Pages only hands out files; it cannot count anything. Something outside the website must
(1) receive "a visit happened", (2) work out the visitor's state, (3) keep the totals, and (4) give the
totals back to the map. The options:

| Option | Live? | State-level for India? | Cost / effort | Verdict |
|---|---|---|---|---|
| Google Analytics 4 alone | Its own dashboard only | Yes ("Region"), on the dashboard | Free | **Cannot feed a public map**: GA4 has no public read-out, and its API needs a secret key that must never be in a public page |
| GA4 + Data API through Google Apps Script | No: standard reports lag 24–48 h; the Realtime API covers only the last 30 minutes | Yes, approximate | Free; Google Cloud project, service set-up, cookie consent banner for EU/UK visitors | Workable but delayed and the most complex |
| GoatCounter (privacy analytics) | Dashboard near-live | Region data is limited; API needs a secret token | Free | Good for the lab's own statistics, not for this map |
| Google Apps Script counter + Sheet | Yes | **No**: Apps Script cannot see the visitor's IP address, so the browser would have to ask a third-party location service (sends the IP elsewhere, rate-limited) | Free | Not recommended |
| **Cloudflare Worker + D1 database** | **Yes, instant** | **Yes**: Cloudflare supplies country + state code with every request | **Free plan** (100,000 requests and 100,000 database writes a day); one file to paste | **Recommended and implemented** |

### 9.2 Live counter vs. periodically updated analytics
- **True live counter** (what is built): each visit adds 1 to the total and to the visitor's state the moment
  the page opens; the map reads the totals again every minute while it is on screen.
- **Periodic analytics** (e.g. GA4 reports): figures are processed in batches, so today's visitors may appear
  tomorrow. Fine for reports, not for a counter that should move as people arrive.

### 9.3 How the location is found, and its limits
Cloudflare compares the visitor's internet (IP) address with its location database and passes on only the
country and state code (e.g. IN / TN). The Worker never reads, stores or logs the IP address, sets no cookie
and keeps only running totals per state, so no individual can be identified. The browser remembers only the
date of its last count, so each device is counted **once per day**. Browsers with "Do Not Track" or "Global
Privacy Control" switched on are not counted.

Limits of IP-based location (stated on the website too):
- Mobile networks often route through a hub in another state, so a phone in Thanjavur may appear as Karnataka or Maharashtra.
- VPNs, office proxies, iCloud Private Relay and Tor hide the real location.
- State accuracy is roughly city-level at best and sometimes only country-level.

So the Worker **never guesses**: India without a known state → "India, state not identified"; another country →
"Outside India"; no country → "Location unknown". Search-engine robots and link-preview bots are not counted.

### 9.4 The map
- State outlines: "India – State Boundaries" by the DataMeet community (CC BY 4.0, credited under the map),
  simplified for the web into `js/india-map-shapes.js`. They show 28 states and 8 union territories, with
  Jammu & Kashmir and Ladakh drawn to the full extent of India's official outline. Do not replace the file with
  a map from an unknown source.
- Hover (computer) or tap (phone) shows "State – N visitors". Tiny territories (Chandigarh, Delhi, Puducherry,
  Lakshadweep, Dadra & Nagar Haveli and Daman & Diu) also get a dot so they can be tapped.
- A table under the map lists every state and union territory with its figure (also read by screen readers).
- Until `visitorCounterUrl` is filled in, the map shows **no numbers** and says that counting is not connected.

### 9.5 Set it up (about 15 minutes, once)
1. Sign up at <https://dash.cloudflare.com/sign-up> with the lab email (free plan; no card needed).
2. **Create the database:** left menu **Storage & Databases → D1 SQL Database → Create** → name `qsl-visitors` → **Create**.
3. **Create the Worker:** left menu **Compute (Workers) → Workers & Pages → Create → Create Worker** (the "Hello World"
   template) → name `qsl-visitor-counter` → **Deploy**. Then **Edit code**, delete everything, paste the whole of
   `cloudflare-worker/visitor-counter.js`, click **Deploy**.
4. **Connect the database:** the Worker's page → **Settings → Bindings → Add → D1 database** → Variable name **`DB`**,
   database **qsl-visitors** → **Save/Deploy**.
5. **Allow only your website:** **Settings → Variables and Secrets → Add** → type *Text*, name **`ALLOWED_ORIGINS`**,
   value your site address without a path, e.g. `https://qsl-sastra.github.io` (add a custom domain after a comma
   later) → **Deploy**.
6. Copy the Worker address shown on its page (e.g. `https://qsl-visitor-counter.<your-account>.workers.dev`).
   Open it in a browser: it should say "QSL visitor counter is running". Add `/stats` to the address: you should see
   `{"ok":true,"total":0,...}`.
7. Paste the Worker address into `visitorCounterUrl` in `data/site-config.js` and commit. Open the live site: the
   total becomes 1 and your state (or "state not identified") gets 1.

Cloudflare's menu names change from time to time; if a label differs, look for the same words nearby.

**Maintenance:** none. To start again from zero: D1 → `qsl-visitors` → **Console** → run `DELETE FROM visit_counts;`.
The free plan's daily limits allow tens of thousands of visits a day; if they were ever exceeded the map
would simply show the last figures until the next day.

### 9.6 Optional: private statistics for the lab
The map shows only totals. For details such as which pages or sources visitors came from, add **GoatCounter**
(free, no cookies): sign up at <https://www.goatcounter.com>, then paste below
`<!-- Visitor statistics (optional)... -->` in `index.html`:

```html
<script data-goatcounter="https://qsl.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>
```

---

## 10. Checklist after going live

- [ ] Home page opens on a computer and on a phone, over `https://`
- [ ] Research map: clicking an area lists its publications; links open in a new tab
- [ ] Scholars and alumni photos all show (if not: check file names are lower case and match exactly)
- [ ] Selected publications appear under the right years
- [ ] Research map: "AI in AMR diagnosis" says "Research publications in this area will be updated soon."
- [ ] Inventory: a search for "glucose" answers (after section 6); an instrument search answers (after section 6.4)
- [ ] Life in the lab: category buttons filter the photos; a photo opens in the viewer with its caption and date
- [ ] Actions tab: "Update publications" ran with a green tick (section 4.5)
- [ ] Apply buttons open the Google Form (after section 7); "apply by email" opens an email with the subject filled in
- [ ] Visitor map: after section 9, the total shows a number and hovering/tapping a state shows its visitors
- [ ] Sharing the link in WhatsApp shows the QSL logo card
- [ ] Search Console: verified, sitemap "Success", indexing requested

---

## 11. Items still needed from the lab

Open the site with `?review` at the end of the address to see each one outlined in gold.

- **Publications:** `data/publications.js` holds 52 verified papers from 2020–2026. ResearchGate could not be read
  automatically (bot check), so **compare the list with the lab's ResearchGate page** and add anything missing by DOI.
  Also check each paper's research areas and the `selected` choices (up to 10 a year), and decide on the one record
  that could not be verified (IJCMAS 2020, described at the top of the file).
- **AI in AMR diagnosis:** no publications yet; add them with `areas: ["aiamr"]` when available.
- **Instrument inventory:** the instrument Excel file (section 6.4).
- **Gallery:** photos for Laboratory images, Workshops, Conferences and Achievements (README.md section 6).
- **Visitor map:** Cloudflare set-up (section 9).
- **Alumni:** check the `check:` notes in `data/alumni.js` (conflicting positions for Dr. Vinothkannan Ravichandran
  and Dr. Rekha Arya, spelling of Dr. Sajal Shrivastava, "Bahrin", "Hema Krishnan", Dr. Sahana Vasudevan's ANRF host
  institution, and Dr. Gopalakrishnan's thesis title, which looks cut short).
- **PI:** Scopus link and a personal email, if wanted → `piProfiles` in `data/site-config.js` (empty ones are hidden).
- **Books, patents, honours, funding:** confirm the details taken from the CV in `data/pi-record.js` and
  `data/projects.js` (only published and granted patents are shown; the Sapphire Award year is 2003).
- **Contact:** phone number (`contact.phone`), lab profile links (`labProfiles`) and footer documents (`documents`),
  all in `data/site-config.js`. Empty ones are hidden on the live site and outlined in `?review` mode.
- **At a glance figures:** the "100+ publications" figure (the old site said both 100+ and 50+).
