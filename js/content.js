/* =====================================================================
   CONTENT RENDERER  (js/content.js)
   ---------------------------------------------------------------------
   Builds the data-driven parts of the page from the files in /data:
     - research areas (the items the research map is drawn from)
     - current research scholars, with their team badges and graphical abstracts
     - alumni
     - selected publications, grouped by year
     - books and patents (chapter 08) and honours and awards (chapter 05, data/pi-record.js)
     - technologies and funded projects (data/projects.js)
     - Life in the lab photo gallery
     - every lab email address on the page
   You should not need to edit this file to change content: edit the
   files in /data instead.

   Runs before js/main.js, which then adds the animations and the
   interactive research map on top of what is built here.
   ===================================================================== */
(() => {
  'use strict';
  const Q = window.QSL = window.QSL || {};
  const cfg = Q.config || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Small, safe text helpers ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Like esc(), but keeps a few harmless formatting tags (italic species names etc.)
  const rich = s => esc(s)
    .replace(/&lt;(\/?)(em|i|sub|sup|b|strong)&gt;/g, '<$1$2>')
    .replace(/&amp;(amp|ndash|mdash|nbsp);/g, '&$1;');
  const plain = s => String(s == null ? '' : s).replace(/<[^>]*>/g, '').replace(/&amp;/g, '&');
  const safeUrl = u => (/^https?:\/\/\S+$/i.test(String(u || '').trim()) ? String(u).trim() : '');
  const pad2 = n => String(n).padStart(2, '0');
  const initials = name => {
    const words = plain(name).replace(/\b(Dr|Mr|Ms|Mrs|Prof)\.?\s+/gi, '').replace(/\(.*?\)/g, '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return '?';
    return (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase();
  };
  const icon = id => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
  const todoAttr = o => (o && o.todo ? ` data-todo="${esc(o.todo)}"` : '');
  // Swap a broken or missing photo for the initials underneath it.
  const photoFallback = root => $$('img[data-photo]', root).forEach(img => {
    const fail = () => { img.parentNode.classList.add('no-img'); img.remove(); };
    if (img.complete && img.naturalWidth === 0) fail(); else img.addEventListener('error', fail);
  });
  Q.util = { esc, rich, plain, safeUrl, pad2, initials, icon };

  const FAMILY = Q.FAMILY = { signal: 'Microbial communication', host: 'Pathogens and infections', resist: 'Resistance and therapeutics', data: 'Diagnostics, computation and AI' };

  /* =================================================================
     PUBLICATIONS: one list, used by the research map and chapter 07
     ================================================================= */
  const areaIds = new Set((Q.researchAreas || []).map(a => a.id));
  const cleanDoi = d => String(d || '').trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '');
  const seen = new Set();
  const pubs = (Array.isArray(Q.publications) ? Q.publications : [])
    .filter(p => p && (p.title || p.doi))
    .map((p, i) => {
      const doi = cleanDoi(p.doi);
      const title = p.title || `Publication ${doi} (details are being retrieved)`;
      const areas = (Array.isArray(p.areas) ? p.areas : String(p.areas || '').split(/[\s,]+/)).filter(Boolean);
      areas.filter(a => !areaIds.has(a)).forEach(a => console.warn(`[QSL] Publication "${plain(title).slice(0, 60)}" uses an unknown research area id "${a}". Check data/research-areas.js.`));
      const link = safeUrl(p.link) || (/^10\.\d{4,}\/\S+$/.test(doi) ? 'https://doi.org/' + doi : '');
      return { ...p, i, doi, title, link, journal: String(p.journal || '').trim(), auto: p.status === 'auto' || !p.title,
        year: parseInt(p.year, 10) || 0, areas: areas.filter(a => areaIds.has(a)) };
    })
    // the same DOI (or the same title) twice is listed once
    .filter(p => {
      const key = p.doi ? 'doi:' + p.doi.toLowerCase() : 't:' + plain(p.title).toLowerCase().replace(/\W+/g, '');
      if (seen.has(key)) { console.warn(`[QSL] Duplicate publication skipped: ${p.doi || plain(p.title).slice(0, 60)}`); return false; }
      seen.add(key); return true;
    })
    .sort((a, b) => b.year - a.year || a.i - b.i);

  const linkLabel = url => {
    if (!url) return 'Link to be added';
    if (/doi\.org\//i.test(url)) return 'DOI';
    if (/pubmed|ncbi\.nlm\.nih\.gov/i.test(url)) return 'PubMed';
    return 'Full text';
  };
  const extAttrs = 'target="_blank" rel="noopener noreferrer"';
  const isReview = /[?&]review\b/.test(location.search);

  /* Academic profile links, used on the research scholars' cards: one even row of
     square coloured tiles (the marks are the pf-g-… symbols in index.html; the
     name shows on hover and is read out by screen readers).
     A link is shown only if it is a full https:// link to the right website,
     so a link pasted into the wrong line is left out instead of misleading.
     ORCID may also be given as just the iD, e.g. "0000-0002-1959-0771". */
  const PROFILE_KINDS = [
    { key: 'linkedIn', label: 'LinkedIn', cls: 'pf-in', glyph: 'pf-g-in', host: /(^|\.)linkedin\.com$/i },
    { key: 'researchGate', label: 'ResearchGate', cls: 'pf-rg', glyph: 'pf-g-rg', host: /(^|\.)researchgate\.net$/i },
    { key: 'orcid', label: 'ORCID', cls: 'pf-orcid', glyph: 'pf-g-orcid', host: /(^|\.)orcid\.org$/i },
    { key: 'googleScholar', label: 'Google Scholar', cls: 'pf-scholar', glyph: 'pf-g-scholar', host: /^scholar\.google\.[a-z.]+$/i },
    { key: 'scopus', label: 'Scopus', cls: 'pf-scopus', glyph: 'pf-g-scopus', host: /(^|\.)scopus\.com$/i },
    { key: 'loop', label: 'Loop', cls: 'pf-loop', glyph: 'pf-g-loop', host: /^loop\.frontiersin\.org$/i }
  ];
  const profileUrl = (kind, value) => {
    let v = String(value || '').trim();
    if (kind.key === 'orcid' && /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/i.test(v)) v = `https://orcid.org/${v}`;
    const u = safeUrl(v);
    if (!u) return '';
    try { return kind.host.test(new URL(u).hostname) && /^https:/i.test(u) ? u : ''; } catch (e) { return ''; }
  };
  const profileLinks = (o, who) => {
    const items = PROFILE_KINDS.map(k => ({ k, url: profileUrl(k, o[k.key]) })).filter(x => x.url);
    PROFILE_KINDS.forEach(k => {
      if (String(o[k.key] || '').trim() && !profileUrl(k, o[k.key])) console.warn(`QSL: the ${k.label} link of ${plain(who)} is not a ${k.label} link and is not shown.`);
    });
    if (!items.length) {
      return isReview ? `<p class="pf-todo" data-todo="Add ${esc(plain(who))}'s profile links in data/researchers.js">Profile links to be added</p>` : '';
    }
    // --n: how many tiles; --n2: tiles per row when the card is narrow (two even rows)
    return `<ul class="pf-mini" style="--n:${items.length};--n2:${Math.ceil(items.length / 2)}" aria-label="Profiles of ${esc(plain(who))}">${items.map(({ k, url }) =>
      `<li><a class="pf-tile ${k.cls}" href="${esc(url)}" ${extAttrs} data-label="${k.label}"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#${k.glyph}"/></svg><span class="sr-only">${k.label} profile of ${esc(plain(who))} (opens in a new tab)</span></a></li>`).join('')}</ul>`;
  };
  const titleHTML = (p, cls) => p.link
    ? `<a class="${cls}" href="${esc(p.link)}" ${extAttrs}>${rich(p.title)}<span class="sr-only"> (opens in a new tab)</span></a>`
    : `<span class="${cls}">${rich(p.title)}</span>`;
  const phTag = p => (p.placeholder ? ' <span class="ph-tag">Placeholder</span>'
    : p.auto ? ' <span class="ph-tag auto-tag" title="Title, journal and year were filled in automatically from the DOI and have not been checked yet">Details retrieved automatically</span>' : '');
  const autoTodo = p => (p.auto ? ' data-todo="Check this automatically retrieved publication in data/publications.js, then set status: &quot;verified&quot;"' : '');

  // Compact entry used inside the research map panel and list
  Q.pubsFor = area => pubs.filter(p => p.areas.includes(area));
  Q.pubLineHTML = p => `<li class="ap-item"${autoTodo(p)}>
      <span class="ap-year">${p.year || ''}</span>
      <span class="ap-main">${titleHTML(p, 'ap-title')}${phTag(p)}
        <span class="ap-meta">${p.journal ? `<span class="ap-journal">${rich(p.journal)}</span>` : ''}${p.link ? `<a class="ap-link" href="${esc(p.link)}" ${extAttrs} aria-label="${linkLabel(p.link)} for this paper (opens in a new tab)">${p.doi ? 'DOI ' + esc(p.doi) : linkLabel(p.link)}${icon('i-ext')}</a>` : ''}</span></span>
    </li>`;
  Q.areaEmptyText = 'Research publications in this area will be updated soon.';

  /* ---------- Chapter 03: research area items (the map is drawn from these) ---------- */
  // A theme is shown when it has publications, is the centre theme, or has keep: true.
  const raList = $('[data-research-areas]');
  if (raList && Array.isArray(Q.researchAreas)) {
    const shown = Q.researchAreas.filter(a => a && a.id && (a.hub || a.keep || Q.pubsFor(a.id).length));
    Q.researchAreas.filter(a => a && !shown.includes(a)).forEach(a => console.info(`[QSL] Research area "${a.id}" has no publications yet, so it is not shown (add keep: true to show it anyway).`));
    raList.innerHTML = shown.map(a => `
      <li class="ra-item" id="ra-${esc(a.id)}" data-area="${esc(a.id)}" data-cluster="${esc(a.cluster)}"${a.hub ? ' data-hub' : ''}${(a.related || []).length ? ` data-related="${esc(a.related.join(' '))}"` : ''}${todoAttr(a)}>
        <p class="cl">${esc(FAMILY[a.cluster] || '')}</p><h3>${rich(a.name)}</h3><p>${rich(a.description)}</p>
      </li>`).join('');
  }

  /* ---------- Chapter 07: selected publications, by year ---------- */
  const spBox = $('[data-selected-pubs]');
  if (spBox) {
    const MAX_PER_YEAR = 10;
    const FROM = parseInt(cfg.selectedPublicationsFrom, 10) || 2021;   // first year listed (data/site-config.js)
    const byYear = new Map();
    pubs.filter(p => p.selected === true && p.year >= FROM).forEach(p => {
      if (!byYear.has(p.year)) byYear.set(p.year, []);
      byYear.get(p.year).push(p);
    });
    const years = [...byYear.keys()].sort((a, b) => b - a);
    years.forEach(y => {
      if (byYear.get(y).length > MAX_PER_YEAR) {
        console.warn(`[QSL] ${byYear.get(y).length} selected publications for ${y}; only the first ${MAX_PER_YEAR} are shown.`);
        byYear.set(y, byYear.get(y).slice(0, MAX_PER_YEAR));
      }
    });
    const total = years.reduce((n, y) => n + byYear.get(y).length, 0);

    spBox.innerHTML = years.map(y => `
      <section class="sp-year" id="pubs-${y}" aria-labelledby="pubs-${y}-h" data-sp-year>
        <h3 class="sp-head" id="pubs-${y}-h"><span class="pub-year">${y}</span><span class="sp-label">Selected publications</span><span class="sp-count lbl">${byYear.get(y).length} of up to ${MAX_PER_YEAR}</span></h3>
        <ol class="pubs sp-list">
          ${byYear.get(y).map((p, k) => `
          <li class="pub sp-item" data-sp-item${autoTodo(p)}>
            <p class="sp-n" aria-hidden="true">${pad2(k + 1)}</p>
            <div>
              <h4>${titleHTML(p, 'sp-title')}${phTag(p)}</h4>
              <p class="pub-meta">${p.journal ? `<span class="sp-journal">${rich(p.journal)}</span>` : ''}<span>${p.year}</span>${p.doi ? `<span class="sp-url">doi.org/${esc(p.doi)}</span>` : p.link ? `<span class="sp-url">${esc(p.link.replace(/^https?:\/\/(www\.)?/i, ''))}</span>` : '<span>Link to be added</span>'}</p>
            </div>
            ${p.link ? `<a class="pub-doi" href="${esc(p.link)}" ${extAttrs}>${linkLabel(p.link)}${icon('i-ext')}<span class="sr-only"> (opens in a new tab)</span></a>` : ''}
          </li>`).join('')}
        </ol>
      </section>`).join('');

    const sec = spBox.closest('[data-pubs]');
    const toolbar = $('.toolbar', sec), jump = $('[data-years]', sec), search = $('[data-pub-search]', sec);
    const count = $('[data-pub-count]', sec), empty = $('[data-pub-empty]', sec), none = $('[data-pub-none]', sec);
    if (!total) { if (none) none.hidden = false; if (count) count.textContent = ''; }
    else {
      jump.innerHTML = years.map(y => `<a class="chip" href="#pubs-${y}">${y} <span class="c">${byYear.get(y).length}</span></a>`).join('');
      toolbar.hidden = false;
      const apply = () => {
        const q = search.value.trim().toLowerCase();
        let n = 0;
        $$('[data-sp-year]', spBox).forEach(g => {
          let m = 0;
          $$('[data-sp-item]', g).forEach(li => { const ok = !q || li.textContent.toLowerCase().includes(q); li.hidden = !ok; if (ok) m++; });
          g.hidden = !m; n += m;
        });
        count.textContent = q ? `${n} of ${total} selected publications match "${search.value.trim()}"` : `${total} selected publications from ${years.length} year${years.length === 1 ? '' : 's'}`;
        empty.hidden = n > 0;
      };
      search.addEventListener('input', apply);
      $('[data-pub-reset]', sec).addEventListener('click', () => { search.value = ''; apply(); search.focus(); });
      apply();
    }
  }

  /* =================================================================
     PEOPLE
     ================================================================= */
  const TEAM_COLOURS = ['tm-teal', 'tm-emerald', 'tm-purple', 'tm-blue'];
  // teamIcon in data/researchers.js -> icon in index.html
  const TEAM_ICONS = { detective: 'i-team-detective', shield: 'i-team-shield', sword: 'i-team-sword', key: 'i-team-key' };
  const teamIcon = r => TEAM_ICONS[String(r.teamIcon || '').trim().toLowerCase()] || '';
  const teamBadge = r => {
    const team = String(r.team || '').trim();
    if (!team) return r.mode ? `<span class="scholar-mode">${esc(r.mode)}</span>` : '';
    const ic = teamIcon(r);
    return `<span class="scholar-team">${ic ? `<span class="st-ic">${icon(ic)}</span>` : ''}<span>${esc(team)}</span></span>`;
  };
  // Prof. Solomon's name in bold inside author and inventor lists
  const boldPI = s => s.replace(/(Solomon,\s*A\.\s*P\.|Adline Princy Solomon)/g, '<b>$1</b>');
  /* A picture in the site's own assets folder (or, in the single-file share copy, the same picture built in). */
  const okAsset = f => {
    const s = String(f || '').trim();
    return /^assets\/[\w\-./]+\.(jpe?g|png|webp|svg)$/i.test(s) || /^data:image\/(jpeg|png|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(s);
  };

  /* ---------- Current research scholars ---------- */
  const scholarsBox = $('[data-scholars]');
  if (scholarsBox && Array.isArray(Q.researchers)) {
    const list = Q.researchers.filter(r => r && r.name);
    const head = $('[data-scholar-heading]');
    if (head) head.textContent = `Current Members – ${list.length} Research Scholar${list.length === 1 ? '' : 's'}`;
    scholarsBox.dataset.count = String(list.length);   // lets the CSS lay out 2, 3, 4, 5 or 6 cards evenly
    // Bubble-style cards: a round portrait with soft floating bubbles (animation in css/style.css).
    scholarsBox.innerHTML = list.map((r, i) => {
      const photo = String(r.photo || '').trim();
      return `
      <li class="scholar ${TEAM_COLOURS[i % TEAM_COLOURS.length]}" style="--d:${(i * -2.3).toFixed(1)}s"${todoAttr(r)}>
        <div class="scholar-bubble">
          <span class="sb-bubbles" aria-hidden="true"><i></i><i></i><i></i></span>
          <div class="scholar-photo${photo ? '' : ' no-img'}">
            ${photo ? `<img data-photo src="${esc(photo)}" alt="Photo of ${esc(plain(r.name))}" width="600" height="600" loading="lazy" decoding="async">` : ''}
            <span class="initials" aria-hidden="true">${esc(initials(r.name))}</span>
          </div>
        </div>
        <div class="scholar-body">
          <h4>${rich(r.name)}</h4>
          <dl class="scholar-dl">
            ${r.designation ? `<div><dt class="sr-only">Designation</dt><dd class="scholar-role">${esc(r.designation)}</dd></div>` : ''}
            ${(r.team || r.mode) ? `<div><dt class="sr-only">${r.team ? 'Team' : 'Status'}</dt><dd>${teamBadge(r)}</dd></div>` : ''}
            ${r.joined ? `<div><dt class="sr-only">Joined</dt><dd class="scholar-since">Joined ${esc(r.joined)}</dd></div>` : ''}
          </dl>
          <div class="scholar-foot">
            ${r.email ? `<a class="scholar-mail" href="mailto:${esc(r.email)}">${icon('i-mail')}<span>${esc(r.email)}</span></a>` : ''}
            ${profileLinks(r, r.name)}
          </div>
        </div>
      </li>`;
    }).join('');
    photoFallback(scholarsBox);
  }

  /* ---------- Current work at a glance: one landscape graphical abstract per scholar ---------- */
  const gaBox = $('[data-abstracts]');
  if (gaBox && Array.isArray(Q.researchers)) {
    const list = Q.researchers.filter(r => r && r.name);
    const empty = `<div class="ga-media is-empty"><span class="ga-ph">${icon('i-image')}<b>Graphical abstract to be added</b><small>Landscape image, 16:9</small></span></div>`;
    gaBox.innerHTML = list.map((r, i) => {
      const file = String(r.graphicalAbstract || '').trim();
      const team = String(r.team || '').trim();
      const ic = teamIcon(r);
      const who = esc(plain(r.name));
      const media = okAsset(file)
        ? `<button class="ga-media" type="button" data-ga-open data-ga-cap="${esc(team)}" data-ga-name="${who}" aria-label="Enlarge the graphical abstract of ${who}">
            <img src="${esc(file)}" alt="Graphical abstract of the current research of ${who}${team ? `, ${esc(team)}` : ''}" loading="lazy" decoding="async">
            <span class="ga-zoom" aria-hidden="true">${icon('i-expand')}</span></button>`
        : empty;
      return `
      <li class="ga-item ${TEAM_COLOURS[i % TEAM_COLOURS.length]}">
        <figure class="ga-card">
          <figcaption class="ga-head">
            <span class="ga-team">${ic ? `<span class="st-ic">${icon(ic)}</span>` : ''}${esc(team || 'Current work')}</span>
            <span class="ga-name">${rich(r.name)}</span>
          </figcaption>
          ${media}
        </figure>
      </li>`;
    }).join('');
    // an image that fails to load becomes an empty frame
    $$('img', gaBox).forEach(img => img.addEventListener('error', () => { const b = img.closest('.ga-media'); if (b) b.outerHTML = empty; }));
  }

  /* ---------- Alumni ---------- */
  const alumniBox = $('[data-alumni]');
  if (alumniBox && Array.isArray(Q.alumni)) {
    const list = Q.alumni.filter(a => a && a.name);
    const groups = [];
    list.forEach(a => {
      const g = String(a.group || 'Alumni').trim();
      let grp = groups.find(x => x.name === g);
      if (!grp) groups.push(grp = { name: g, items: [] });
      grp.items.push(a);
    });
    const sum = $('[data-alumni-summary]');
    if (sum) sum.textContent = `${list.length} former QSL members, and where their work has taken them.`;
    const row = (label, value) => (value ? `<div><dt>${label}</dt><dd>${value}</dd></div>` : '');
    alumniBox.innerHTML = groups.map(g => `
      <div class="alumni-group">
        <h4 class="alumni-group-h">${esc(g.name)} <span class="c">${g.items.length}</span></h4>
        <ul class="alumni-grid">
          ${g.items.map(a => {
            const photo = String(a.photo || '').trim();
            const now = [a.currentRole, a.organization].filter(Boolean).map(esc).join(', ');
            const atQsl = [esc(a.qslRole), esc(a.qslYears)].filter(Boolean).join(', ');
            // fellowship may be one title or a list of titles: each gets its own gold badge
            const badges = [].concat(a.fellowship || []).map(b => String(b).trim()).filter(Boolean);
            return `
            <li class="alum-card">
              <div class="alum-photo${photo ? '' : ' no-img'}">
                ${photo ? `<img data-photo src="${esc(photo)}" alt="Photo of ${esc(plain(a.name))}" width="600" height="600" loading="lazy" decoding="async">` : ''}
                <span class="initials" aria-hidden="true">${esc(initials(a.name))}</span>
              </div>
              <div class="alum-body">
                <h5>${rich(a.name)}</h5>
                <div class="alum-badges">${badges.map(b => `<p class="alum-fellow">${icon('i-award')}<span>${esc(b)}</span></p>`).join('')}</div>
                ${now ? `<p class="alum-now"><span class="lbl">Now</span>${now}</p>` : '<p class="alum-now is-empty"><span class="lbl">Now</span>Current position to be added</p>'}
                <dl class="alum-dl">
                  ${row('Thesis', rich(a.thesis))}
                  ${row('At QSL', atQsl)}
                  ${a.thesis ? '' : row('Research at QSL', rich(a.qslResearch))}
                  ${row('Award', esc(a.award))}
                  ${row('Interests', rich(a.interests))}
                </dl>
              </div>
            </li>`;
          }).join('')}
        </ul>
      </div>`).join('');
    photoFallback(alumniBox);
  }

  /* =================================================================
     CHAPTER 08: BOOKS AND PATENTS, plus HONOURS AND AWARDS in chapter 05 (data/pi-record.js)
     ================================================================= */
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmtDate = s => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim());
    return m ? `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}` : esc(s);
  };
  const isEdited = b => /edit|author/i.test(String(b.type || ''));   // edited and authored books: thicker spines
  const isAuthored = b => /author/i.test(String(b.type || ''));       // a book written by Prof. Solomon: its own colour
  const books = (Array.isArray(Q.books) ? Q.books : []).filter(b => b && b.title)
    .map((b, i) => ({ ...b, i, year: parseInt(b.year, 10) || 0 }))
    .sort((a, b) => b.year - a.year || a.i - b.i);
  // Only granted and published patents are shown; applications that are only filed are left out.
  const patKind = s => (/grant/i.test(s) ? 'granted' : /publish/i.test(s) ? 'published' : 'filed');
  const patents = (Array.isArray(Q.patents) ? Q.patents : []).filter(p => p && p.title && patKind(p.status || '') !== 'filed')
    .map((p, i) => ({ ...p, i, status: String(p.status).trim() }))
    .sort((a, b) => String(b.filed || '').localeCompare(String(a.filed || '')) || a.i - b.i);
  const awards = (Array.isArray(Q.awards) ? Q.awards : []).filter(a => a && a.title);

  /* ---------- Numbers at the top of the chapter ---------- */
  const bpStats = $('[data-bp-stats]');
  if (bpStats) {
    const granted = patents.filter(p => /grant/i.test(p.status)).length;
    const items = [
      [books.length, 'Books and book chapters', 'i-book', '#book-shelf'],
      [books.filter(isAuthored).length, 'Book written by Prof. Solomon', 'i-book', '#book-shelf'],
      [patents.length, 'Patents', 'i-seal', '#patents'],
      [granted, granted === 1 ? 'Patent granted' : 'Patents granted', 'i-seal', '#patents']
    ].filter(x => x[0]);
    bpStats.innerHTML = items.map(([n, label, ic, href]) =>
      `<div><dt><a href="${href}">${icon(ic)}${esc(label)}</a></dt><dd>${pad2(n)}</dd></div>`).join('');
    bpStats.hidden = !items.length;
  }

  /* ---------- Books: spines on a shelf, details in the card beside it ---------- */
  const shelf = $('[data-books]');
  if (shelf) {
    const SPINES = ['bk-teal', 'bk-purple', 'bk-emerald', 'bk-blue', 'bk-gold', 'bk-ink', 'bk-plum', 'bk-sea'];
    const HEIGHTS = [100, 92, 97, 88, 99, 90, 95, 86];          // % of the tallest book
    const pubMark = p => {
      const words = String(p || '').trim().split(/\s+/).filter(Boolean);
      if (words.length === 1) return words[0].length <= 4 ? words[0] : words[0].slice(0, 3);
      return words.map(w => w[0]).join('').toUpperCase().slice(0, 3);
    };
    const card = $('[data-book-card]');
    const bookHost = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
    const cardHTML = (b, k) => {
      const link = safeUrl(b.link);
      const cover = okAsset(b.cover) ? String(b.cover).trim() : '';
      const where = /notionpress\./i.test(bookHost(link)) ? 'Notion Press' : (b.publisher || 'the publisher\'s website');
      return `
      <div class="bc-wrap${cover ? ' has-cover' : ''}">
        ${cover ? `<img class="bc-cover" src="${esc(cover)}" alt="Front cover of ${esc(plain(b.title))}" width="400" height="600" loading="lazy" decoding="async">` : ''}
        <div class="bc-text">
          <p class="bc-kind"><span class="bc-type${isAuthored(b) ? ' is-au' : isEdited(b) ? ' is-ed' : ''}">${icon('i-book')}${esc(b.type || 'Book')}</span><span class="bc-year">${b.year || ''}</span></p>
          <h4 class="bc-title">${link ? `<a href="${esc(link)}" ${extAttrs}>${rich(b.title)}${icon('i-ext')}<span class="sr-only"> (opens in a new tab)</span></a>` : rich(b.title)}</h4>
          ${b.subtitle ? `<p class="bc-sub">${rich(b.subtitle)}</p>` : ''}
          ${b.authors ? `<p class="bc-auth">${boldPI(rich(b.authors))}</p>` : ''}
          ${b.publisher || b.genre ? `<p class="bc-pub">${[b.publisher, b.genre].filter(Boolean).map(esc).join(' · ')}</p>` : ''}
          ${link && cover ? `<p class="bc-go"><a class="btn btn-outline btn-sm" href="${esc(link)}" ${extAttrs}>View on ${esc(where)}${icon('i-ext')}<span class="sr-only"> (opens in a new tab)</span></a></p>` : ''}
        </div>
      </div>
      <p class="bc-n" aria-hidden="true"><b>${pad2(k + 1)}</b> / ${pad2(books.length)}</p>`;
    };
    if (!books.length) { shelf.closest('.bp-block').hidden = true; }
    else {
      shelf.innerHTML = books.map((b, k) => `
        <li class="${isEdited(b) ? 'is-ed' : ''}${isAuthored(b) ? ' is-au' : ''}" style="--h:${HEIGHTS[k % HEIGHTS.length]}%">
          <button class="spine ${isAuthored(b) ? 'bk-author' : SPINES[k % SPINES.length]}" type="button" data-book="${k}" aria-pressed="false" aria-label="${esc(plain(b.title))} (${esc(b.type || 'Book')}, ${b.year || 'year not given'})">
            <span class="bk-mark" aria-hidden="true">${/edit/i.test(b.type || '') ? 'Ed.' : esc(pubMark(b.publisher))}</span>
            <span class="bk-title" aria-hidden="true">${rich(b.title)}</span>
            <span class="bk-year" aria-hidden="true">${b.year || ''}</span>
          </button>
        </li>`).join('') + '<li class="bookend" aria-hidden="true"><span>QSL</span></li>';
      const spines = $$('.spine', shelf);
      const show = k => {
        spines.forEach((s, j) => s.setAttribute('aria-pressed', String(j === k)));
        if (card) card.innerHTML = cardHTML(books[k], k);
      };
      shelf.addEventListener('click', e => { const s = e.target.closest('.spine'); if (s) show(+s.dataset.book); });
      shelf.addEventListener('keydown', e => {
        const s = e.target.closest('.spine');
        if (!s || !/^Arrow(Left|Right)$/.test(e.key)) return;
        e.preventDefault();
        const k = (+s.dataset.book + (e.key === 'ArrowRight' ? 1 : -1) + books.length) % books.length;
        show(k); spines[k].focus();
      });
      show(0);
    }
  }

  /* ---------- Patents: one "document" card each, newest filing first ---------- */
  const patBox = $('[data-patents]');
  if (patBox) {
    const kind = patKind;
    if (!patents.length) patBox.closest('.bp-block').hidden = true;
    patBox.innerHTML = patents.map(p => {
      const year = (/^(\d{4})/.exec(String(p.filed || '')) || [])[1] || '';
      return `
      <li class="patent st-${kind(p.status)}" data-pat="${kind(p.status)}">
        <span class="pat-year" aria-hidden="true">${year}</span>
        <span class="pat-stamp" aria-hidden="true"><span>${esc(p.status)}</span></span>
        <p class="pat-no"><span>${/^WO/i.test(p.number) ? 'International publication' : 'Patent application'}</span><code>${esc(p.number)}</code></p>
        <h4 class="pat-title">${rich(p.title)}</h4>
        <dl class="pat-dl">
          <div class="sr-only"><dt>Status</dt><dd>${esc(p.status)}</dd></div>
          ${p.filed ? `<div><dt>Filed</dt><dd>${fmtDate(p.filed)}</dd></div>` : ''}
          ${p.inventors ? `<div><dt>Inventors</dt><dd>${boldPI(rich(p.inventors))}</dd></div>` : ''}
          ${p.note ? `<div><dt>Note</dt><dd>${rich(p.note)}</dd></div>` : ''}
        </dl>
      </li>`;
    }).join('');
    // filter chips: All / Granted / Published (only the ones that occur)
    const chipBox = $('[data-pat-chips]');
    const kinds = ['granted', 'published'].filter(k => patents.some(p => kind(p.status) === k));
    if (chipBox && kinds.length > 1) {
      const name = { all: 'All', granted: 'Granted', published: 'Published' };
      chipBox.innerHTML = ['all'].concat(kinds).map((k, i) =>
        `<button class="chip" type="button" data-pat-filter="${k}" aria-pressed="${i === 0}">${name[k]} <span class="c">${k === 'all' ? patents.length : patents.filter(p => kind(p.status) === k).length}</span></button>`).join('');
      chipBox.hidden = false;
      chipBox.addEventListener('click', e => {
        const b = e.target.closest('[data-pat-filter]'); if (!b) return;
        $$('[data-pat-filter]', chipBox).forEach(c => c.setAttribute('aria-pressed', String(c === b)));
        $$('.patent', patBox).forEach(li => { li.hidden = b.dataset.patFilter !== 'all' && li.dataset.pat !== b.dataset.patFilter; });
      });
    }
  }

  /* ---------- Honours and awards (chapter 05, under the PI details): medals along a ribbon ---------- */
  const awBox = $('[data-awards]');
  if (awBox) {
    if (!awards.length) awBox.closest('.bp-block').hidden = true;
    awBox.innerHTML = awards.map(a => `
      <li class="medal">
        <span class="m-disc" aria-hidden="true">${icon('i-award')}</span>
        <p class="m-year">${esc(a.year)}</p>
        <h4>${rich(a.title)}</h4>
        ${a.by ? `<p class="m-by">${esc(a.by)}</p>` : ''}
        ${a.note ? `<p class="m-note">${esc(a.note)}</p>` : ''}
      </li>`).join('');
  }

  /* =================================================================
     CHAPTER 09: PROJECTS, TECHNOLOGIES AND INNOVATIONS (data/projects.js)
     ================================================================= */
  // Small drawings for the technology cards (colour follows the card)
  const ART = {
    probe: `<svg viewBox="0 0 240 150" class="art art-probe">
      <circle class="a-glow" cx="132" cy="75" r="54" fill="currentColor" opacity=".07"/>
      <circle class="a-glow a-g2" cx="132" cy="75" r="39" fill="currentColor" opacity=".1"/>
      <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="a-lig">
        <path d="M158 75h10M150.4 93.4l7.1 7.1M132 101v10M113.6 93.4l-7.1 7.1M106 75H96M113.6 56.6l-7.1-7.1M132 49V39M150.4 56.6l7.1-7.1"/></g>
      <g fill="currentColor"><circle cx="171" cy="75" r="3"/><circle cx="159.6" cy="102.6" r="3"/><circle cx="132" cy="114" r="3"/><circle cx="104.4" cy="102.6" r="3"/><circle cx="93" cy="75" r="3"/><circle cx="104.4" cy="47.4" r="3"/><circle cx="132" cy="36" r="3"/><circle cx="159.6" cy="47.4" r="3"/></g>
      <circle cx="132" cy="75" r="24" fill="currentColor"/><circle cx="124" cy="67" r="7" fill="#fff" opacity=".35"/>
      <text x="132" y="72" text-anchor="middle" class="a-txt a-sm"><tspan x="132">ZnO/</tspan><tspan x="132" dy="12.5">TiO₂</tspan></text>
      <g class="a-sig" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M22 64l10-7 10 7-4 11H26z"/><path d="M42 64l12 6 10-5 12 6"/></g>
      <g class="a-rays" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M186 44l14-9M190 75h16M186 106l14 9"/></g>
    </svg>`,
    catheter: `<svg viewBox="0 0 240 150" class="art art-cath">
      <path d="M18 122C70 122 78 40 130 40s70 32 94-8" fill="none" stroke="currentColor" stroke-opacity=".16" stroke-width="20" stroke-linecap="round"/>
      <path class="a-flow" d="M18 122C70 122 78 40 130 40s70 32 94-8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-dasharray="2 9" stroke-linecap="round"/>
      <g fill="currentColor" opacity=".32"><ellipse cx="46" cy="60" rx="10" ry="5.5" transform="rotate(-25 46 60)"/><ellipse cx="198" cy="110" rx="10" ry="5.5" transform="rotate(20 198 110)"/><ellipse cx="64" cy="34" rx="8" ry="4.5"/></g>
      <g stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".6"><path d="M37 51l18 18M55 51L37 69M189 101l18 18M207 101l-18 18"/></g>
      <path class="a-shield" d="M132 62l24 10v17c0 16-11 28-24 33-13-5-24-17-24-33V72z" fill="#fff" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>
      <text x="132" y="101" text-anchor="middle" class="a-txt a-dark">Pd</text>
    </svg>`,
    gel: `<svg viewBox="0 0 240 150" class="art art-gel">
      <path d="M0 130q30-12 60 0t60 0 60 0 60 0" fill="none" stroke="currentColor" stroke-width="2" opacity=".5"/>
      <path d="M0 140q30-12 60 0t60 0 60 0 60 0" fill="none" stroke="currentColor" stroke-width="2" opacity=".25"/>
      <g fill="none" stroke="currentColor" stroke-width="2" opacity=".55"><ellipse cx="40" cy="116" rx="9" ry="7"/><circle cx="51.5" cy="109.5" r="4.5"/><ellipse cx="200" cy="116" rx="9" ry="7"/><circle cx="211.5" cy="109.5" r="4.5"/></g>
      <path class="a-drop" d="M120 16s-36 44-36 70a36 36 0 0 0 72 0c0-26-36-70-36-70z" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>
      <g fill="none" stroke="currentColor" stroke-width="1.9"><path d="M104 78l6-3.5 6 3.5v7l-6 3.5-6-3.5z"/><path d="M122 96l6-3.5 6 3.5v7l-6 3.5-6-3.5z"/></g>
      <g fill="currentColor"><circle cx="129" cy="72" r="4"/><circle cx="106" cy="102" r="4"/><circle cx="141" cy="88" r="3.2"/></g>
    </svg>`,
    flask: `<svg viewBox="0 0 240 150" class="art"><path d="M104 22h32M110 22v34l-30 56a10 10 0 0 0 9 15h62a10 10 0 0 0 9-15l-30-56V22" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><path d="M92 92h56" stroke="currentColor" stroke-width="2"/></svg>`
  };
  const ART_COLOUR = { probe: 'tm-blue', catheter: 'tm-teal', gel: 'tm-purple' };

  const techBox = $('[data-tech]');
  if (techBox && Array.isArray(Q.technologies)) {
    techBox.innerHTML = Q.technologies.filter(t => t && t.name).map(t => {
      const pic = String(t.picture || '').trim().toLowerCase();
      return `
      <li class="tech ${ART_COLOUR[pic] || 'tm-emerald'}">
        <div class="tech-art" aria-hidden="true">${ART[pic] || ART.flask}</div>
        <div class="tech-body">
          ${t.tag ? `<p class="tech-tag">${esc(t.tag)}</p>` : ''}
          <h4>${rich(t.name)}</h4>
          ${t.alias ? `<p class="tech-alias">${esc(t.alias)}</p>` : ''}
          ${t.summary ? `<p class="tech-sum">${rich(t.summary)}</p>` : ''}
        </div>
      </li>`;
    }).join('');
  }

  /* ---------- Funded research projects ---------- */
  const fundBox = $('[data-funding]');
  if (fundBox && Array.isArray(Q.funding)) {
    const funds = Q.funding.filter(f => f && f.title);
    const amount = f => { const n = Number(String(f.amount == null ? '' : f.amount).replace(/[^\d.]/g, '')); return n > 0 ? n : 0; };
    const max = Math.max(1, ...funds.map(amount));
    const lakh = n => `₹${(n / 1e5).toFixed(2)} lakh`;
    fundBox.innerHTML = funds.map((f, k) => `
      <li class="fund-item">
        <p class="fund-n" aria-hidden="true">${pad2(k + 1)}</p>
        <div class="fund-main">
          <h4>${rich(f.title)}</h4>
          <p class="fund-meta">${f.agency ? `<span class="fund-agency">${esc(f.agency)}</span>` : ''}${f.duration ? `<span>${esc(f.duration)}</span>` : ''}${f.reference ? `<span class="fund-ref">${esc(f.reference)}</span>` : ''}</p>
        </div>
        ${amount(f) ? `<div class="fund-amt"><span>${lakh(amount(f))}</span><i aria-hidden="true"><b style="--p:${(amount(f) / max * 100).toFixed(1)}%"></b></i></div>` : ''}
      </li>`).join('');
    if (!funds.length) fundBox.closest('.bp-block').hidden = true;
  }

  /* =================================================================
     LIFE IN THE LAB: category buttons and photo tiles from data/gallery.js
     (js/main.js adds the filter and the photo viewer)
     ================================================================= */
  const galGrid = $('[data-gallery-grid]');
  if (galGrid && Q.gallery) {
    const cats = (Q.gallery.categories || []).filter(c => c && c.id);
    // Photos written in data/gallery.js first (with their captions), then photos simply uploaded
    // into assets/images/gallery/<category>/ (listed by tools/build-gallery.js when publishing).
    const same = f => { try { return decodeURIComponent(String(f || '').trim()).toLowerCase(); } catch (e) { return String(f).toLowerCase(); } };
    const listed = (Q.gallery.photos || []).filter(p => p && p.file);
    const extra = (Array.isArray(Q.galleryFiles) ? Q.galleryFiles : []).filter(p => p && p.file && !listed.some(l => same(l.file) === same(p.file)));
    const photos = listed.concat(extra).filter(p => cats.some(c => c.id === p.category));
    const okFile = f => /^assets\/[\w\-./%]+\.(jpe?g|png|webp)$/i.test(String(f || '').trim());
    const tiles = [];
    cats.forEach(c => {
      const mine = photos.filter(p => p.category === c.id && okFile(p.file));
      const cls = `gc-${esc(c.colour || 'teal')}`;
      if (!mine.length) {
        tiles.push(`<li data-cat="${esc(c.id)}"><div class="g-tile ${cls} is-empty"><span class="g-ph"></span><span class="g-cap"><span data-cap>${esc(c.name)}<small>Photos will be added soon</small></span></span></div></li>`);
        return;
      }
      mine.forEach(p => {
        const alt = p.alt || p.caption || c.name;
        tiles.push(`<li data-cat="${esc(c.id)}"><button class="g-tile ${cls}" type="button" data-photo-tile data-cat-name="${esc(c.name)}" data-caption="${esc(p.caption || '')}" data-date="${esc(p.date || '')}" aria-label="${esc(c.name)}: ${esc(alt)}. Open in photo viewer">
          <img src="${esc(p.file.trim())}" alt="${esc(alt)}" loading="lazy" decoding="async"><span class="g-ph"></span>
          <span class="g-cap"><span data-cap>${esc(p.caption || c.name)}<small>${esc((p.caption ? [c.name, p.date] : [p.date]).filter(Boolean).join(' · '))}</small></span><svg class="icon" aria-hidden="true"><use href="#i-expand"/></svg></span></button></li>`);
      });
    });
    galGrid.innerHTML = tiles.join('');
    // a photo that fails to load becomes a placeholder tile
    $$('img', galGrid).forEach(img => img.addEventListener('error', () => { const b = img.closest('.g-tile'); b.classList.add('is-empty'); b.removeAttribute('data-photo-tile'); img.remove(); }));
    const chipsBox = $('[data-gal-chips]');
    if (chipsBox) {
      const n = id => photos.filter(p => id === 'all' || p.category === id).length;
      chipsBox.innerHTML = [{ id: 'all', name: 'All' }].concat(cats).map((c, i) =>
        `<button class="chip" type="button" data-gal-filter="${esc(c.id)}" aria-pressed="${i === 0}">${esc(c.name)} <span class="c">${n(c.id)}</span></button>`).join('');
      chipsBox.hidden = false;
    }
  }

  /* =================================================================
     LAB EMAIL: fill every email link and label from data/site-config.js
     ================================================================= */
  const email = String(cfg.labEmail || '').trim();
  if (email) {
    $$('[data-email-link]').forEach(a => {
      const subject = a.getAttribute('data-email-link');
      a.href = `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
    });
    $$('[data-email-text]').forEach(el => { el.textContent = email; });
  }

  /* =================================================================
     CONTACT DETAILS, PROFILE LINKS AND DOCUMENTS from data/site-config.js
     Empty values are hidden on the live site. With ?review in the address
     they stay visible (outlined in gold) so you can see what is missing.
     ================================================================= */
  const review = /[?&]review\b/.test(location.search);
  const get = path => path.split('.').reduce((o, k) => (o && o[k] !== undefined ? o[k] : ''), cfg);
  // Full https:// links, or a file inside this website's assets/ folder.
  const okLink = u => safeUrl(u) || (/^assets\/[\w\-./]+$/.test(String(u || '').trim()) ? String(u).trim() : '');
  const isEmail = s => /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(String(s || '').trim());

  $$('[data-link]').forEach(a => {
    const key = a.getAttribute('data-link'), val = String(get(key) || '').trim();
    const href = /\.email$/.test(key) ? (isEmail(val) ? `mailto:${val}` : '') : okLink(val);
    const li = a.closest('li') || a;
    if (href) {
      a.href = href;
      a.removeAttribute('data-todo');
      if (!href.startsWith('mailto:')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    } else if (!review) li.hidden = true;
  });
  // Hide a whole row/column when every link in it is hidden.
  $$('.pi-dl .links, [data-link-group]').forEach(ul => {
    if (review || $$('li', ul).some(li => !li.hidden)) return;
    const row = ul.closest('.pi-dl > div') || ul.closest('.footer-col') || ul;
    row.hidden = true;
  });

  const contact = cfg.contact || {};
  const addr = $('[data-contact="address"]');
  if (addr && Array.isArray(contact.address) && contact.address.length) {
    addr.innerHTML = contact.address.map(esc).join('<br>')
      // keep the lab's short name, "(Princy Lab @ SASTRA)", on one line
      .replace(/\(?Princy Lab @ SASTRA\)?/g, m => `<span class="nowrap">${m}</span>`);
  }
  const phone = $('[data-contact="phone"]');
  if (phone) {
    const p = String(contact.phone || '').trim();
    if (p) {
      phone.removeAttribute('data-todo');
      phone.innerHTML = `<a href="tel:${esc(p.replace(/[^\d+]/g, ''))}">${esc(p)}</a>`;
    } else if (!review) $('[data-contact="phone-row"]').hidden = true;
  }
  // Research metrics (chapter 05 and "QSL at a glance") are filled in by js/pi-metrics.js.
})();
