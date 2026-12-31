/* =====================================================================
   CHEMICAL AND INSTRUMENT INVENTORY SEARCH  (js/inventory.js)
   ---------------------------------------------------------------------
   The website never holds the inventory. When a visitor types, this
   script asks the lab's Google Apps Script web app (see
   google-apps-script/inventory-search.gs), which reads the lab's private
   Google Sheet and returns ONLY the items matching what was typed:
     chemicals:   name + Available / Not Available
     instruments: name, make, model number + Working / Partly working /
                  Under maintenance / Not working
   (quantity and storage only if the lab switches them on in the script;
   asset numbers, serial numbers, prices and other columns are never sent).

   Results appear while the visitor types (from 2 letters, shortly after
   they stop typing); the Search button and the Enter key also work.

   Each search box has  data-inventory="chemicals"  or  "instruments".
   Connect both by pasting the web app URL into inventorySearchUrl in
   data/site-config.js. Until then each box says it is not connected yet.
   ===================================================================== */
(() => {
  'use strict';
  const Q = window.QSL || {};
  const { esc } = Q.util || { esc: s => String(s) };
  const cfg = Q.config || {};
  const url = String(cfg.inventorySearchUrl || '').trim();
  const email = String(cfg.labEmail || '').trim();
  const MIN = 2;          // letters before searching (the Google program has the same limit)
  const WAIT = 450;       // milliseconds after the last key press before searching

  const KINDS = {
    chemicals: {
      noun: 'chemical', inventory: "the lab's chemical inventory", enquiry: 'Chemical availability enquiry',
      hint: 'Check the spelling or try part of the name (for example "flucon" instead of "fluconazole"). If it is still not found, the lab does not list it at present: please contact the lab to confirm.',
      LABEL: { available: 'Available', unavailable: 'Not Available', unrecorded: 'Not recorded – please check with the lab' }
    },
    instruments: {
      noun: 'instrument', inventory: "the lab's instrument inventory", enquiry: 'Instrument availability enquiry',
      hint: 'Check the spelling or try a shorter word, a make or a model number (for example "centri", "PCR" or "Eppendorf"). If it is still not found, please contact the lab to ask.',
      LABEL: { available: 'Working', partial: 'Partly working – please check with the lab', maintenance: 'Under maintenance', unavailable: 'Not working', unrecorded: 'Status not recorded – please check with the lab' }
    }
  };
  const PILL = { available: 'pill-ok', unavailable: 'pill-bad', partial: 'pill-warn', maintenance: 'pill-warn', unrecorded: 'pill-warn' };

  function fetchWithTimeout(u, ms) {
    const ctrl = 'AbortController' in window ? new AbortController() : null;
    const t = setTimeout(() => ctrl && ctrl.abort(), ms);
    return fetch(u, { signal: ctrl ? ctrl.signal : undefined, redirect: 'follow' })
      .then(r => { clearTimeout(t); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }

  document.querySelectorAll('[data-inventory]').forEach(box => {
    const kind = KINDS[box.getAttribute('data-inventory')] ? box.getAttribute('data-inventory') : 'chemicals';
    const K = KINDS[kind];
    const form = box.querySelector('form');
    const input = box.querySelector('input[type="search"]');
    const status = box.querySelector('[data-inv-status]');
    const results = box.querySelector('[data-inv-results]');
    const note = box.querySelector('[data-inv-note]');
    const answers = new Map();   // replies already received, so typing back and forth does not ask again

    if (!url) {
      note.hidden = false;
      note.innerHTML = `The ${K.noun} search is not connected yet. Meanwhile, please <a href="#contact">email the lab</a> to ask about ${K.noun === 'instrument' ? 'an instrument' : 'a chemical'}.`;
      if (email) note.querySelector('a').href = `mailto:${email}?subject=${encodeURIComponent(K.enquiry)}`;
    }

    function render(q, data) {
      const list = Array.isArray(data.results) ? data.results : [];
      if (!list.length) {
        status.textContent = `"${q}" was not found in ${K.inventory}.`;
        results.innerHTML = `<li class="inv-none">${esc(K.hint)}</li>`;
        return;
      }
      status.textContent = `${list.length} match${list.length === 1 ? '' : 'es'} for "${q}"${data.truncated ? ' (showing the closest matches; type more of the name to narrow it down)' : ''}.`;
      results.innerHTML = list.map(r => {
        const st = K.LABEL[r.status] ? r.status : 'unrecorded';
        const pill = `<span class="pill ${PILL[st]}">${K.LABEL[st]}</span>`;
        if (kind === 'instruments') {
          const cell = (label, v) => `<div><dt>${label}</dt><dd>${v ? esc(v) : '<span class="inv-dash">Not recorded</span>'}</dd></div>`;
          return `<li class="inv-item inv-instr">
            <div><span class="lbl">Instrument</span><p class="inv-name">${esc(r.name)}</p></div>
            <div><span class="lbl">Current status</span><p>${pill}</p></div>
            <dl class="inv-extra">${cell('Make', r.make)}${cell('Model number', r.model)}${r.location ? cell('Location', r.location) : ''}</dl>
          </li>`;
        }
        const extra = [
          r.quantity !== undefined && r.quantity !== '' ? `<div><dt>Quantity</dt><dd>${esc(r.quantity)}${r.unit ? ' ' + esc(r.unit) : ''}</dd></div>` : '',
          r.location ? `<div><dt>Storage</dt><dd>${esc(r.location)}</dd></div>` : ''
        ].join('');
        return `<li class="inv-item">
          <div><span class="lbl">Chemical</span><p class="inv-name">${esc(r.name)}</p></div>
          <div><span class="lbl">Availability</span><p>${pill}</p></div>
          ${extra ? `<dl class="inv-extra">${extra}</dl>` : ''}
        </li>`;
      }).join('');
    }

    let seq = 0, waitTimer = 0, lastQ = '';
    function search(q, typed) {
      const mine = ++seq;
      if (q.length < MIN) {
        lastQ = '';
        results.innerHTML = '';
        status.textContent = typed && !q ? '' : `Please type at least ${MIN} letters of the ${K.noun} name.`;
        box.classList.remove('is-busy');
        return;
      }
      if (!url) { results.innerHTML = ''; status.textContent = `The ${K.noun} search is not connected yet.`; return; }
      const key = q.toLowerCase();
      if (answers.has(key)) { lastQ = key; render(q, answers.get(key)); return; }
      status.textContent = 'Searching the inventory…';
      box.classList.add('is-busy');
      fetchWithTimeout(`${url}${url.includes('?') ? '&' : '?'}kind=${kind}&q=${encodeURIComponent(q)}`, 20000).then(data => {
        if (!data || data.ok === false) throw new Error((data && data.error) || 'Unexpected reply');
        if (answers.size > 60) answers.clear();
        answers.set(key, data);
        if (mine !== seq) return;   // the visitor has typed something else meanwhile
        lastQ = key;
        render(q, data);
      }).catch(err => {
        if (mine !== seq) return;
        console.warn('[QSL] Inventory search failed:', err);
        status.textContent = 'The inventory could not be reached just now. Please try again in a minute, or contact the lab.';
      }).finally(() => { if (mine === seq) box.classList.remove('is-busy'); });
    }

    // search while typing, shortly after the visitor stops
    input.addEventListener('input', () => {
      clearTimeout(waitTimer);
      const q = input.value.trim();
      if (q.toLowerCase() === lastQ) return;
      waitTimer = setTimeout(() => search(q, true), q.length < MIN ? 0 : WAIT);
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      clearTimeout(waitTimer);
      const q = input.value.trim();
      search(q, false);
      if (q.length < MIN) input.focus();
    });
  });
})();
