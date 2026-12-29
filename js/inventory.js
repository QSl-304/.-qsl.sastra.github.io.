/* =====================================================================
   CHEMICAL AND INSTRUMENT INVENTORY SEARCH  (js/inventory.js)
   ---------------------------------------------------------------------
   The website never holds the inventory. When a visitor searches, this
   script asks the lab's Google Apps Script web app (see
   google-apps-script/inventory-search.gs), which reads the lab's private
   Google Sheets and returns ONLY the items matching that search:
     chemicals:   name + Available / Not Available
     instruments: name + Available / Partly working / Under maintenance / Not available
   (quantity and storage only if the lab switches them on in the script;
   asset numbers, prices and other columns are never sent).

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
  const MIN = 3;

  const KINDS = {
    chemicals: {
      noun: 'chemical', inventory: "the lab's chemical inventory", enquiry: 'Chemical availability enquiry',
      hint: 'Check the spelling or try part of the name (for example "flucon" instead of "fluconazole"). If it is still not found, the lab does not list it at present: please contact the lab to confirm.',
      LABEL: { available: 'Available', unavailable: 'Not Available', unrecorded: 'Not recorded – please check with the lab' }
    },
    instruments: {
      noun: 'instrument', inventory: "the lab's instrument inventory", enquiry: 'Instrument availability enquiry',
      hint: 'Check the spelling or try a shorter word (for example "centri" or "PCR"). If it is still not found, please contact the lab to ask.',
      LABEL: { available: 'Available', partial: 'Partly working – please check with the lab', maintenance: 'Under maintenance', unavailable: 'Not available', unrecorded: 'Status not recorded – please check with the lab' }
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
        const extra = [
          r.quantity !== undefined && r.quantity !== '' ? `<div><dt>Quantity</dt><dd>${esc(r.quantity)}${r.unit ? ' ' + esc(r.unit) : ''}</dd></div>` : '',
          r.location ? `<div><dt>${kind === 'instruments' ? 'Location' : 'Storage'}</dt><dd>${esc(r.location)}</dd></div>` : ''
        ].join('');
        return `<li class="inv-item">
          <div><span class="lbl">${kind === 'instruments' ? 'Instrument' : 'Chemical'}</span><p class="inv-name">${esc(r.name)}</p></div>
          <div><span class="lbl">Availability</span><p><span class="pill ${PILL[st]}">${K.LABEL[st]}</span></p></div>
          ${extra ? `<dl class="inv-extra">${extra}</dl>` : ''}
        </li>`;
      }).join('');
    }

    let seq = 0;
    form.addEventListener('submit', e => {
      e.preventDefault();
      const q = input.value.trim();
      results.innerHTML = '';
      if (q.length < MIN) { status.textContent = `Please type at least ${MIN} letters of the ${K.noun} name.`; input.focus(); return; }
      if (!url) { status.textContent = `The ${K.noun} search is not connected yet.`; return; }
      const mine = ++seq;
      status.textContent = 'Searching the inventory…';
      box.classList.add('is-busy');
      fetchWithTimeout(`${url}${url.includes('?') ? '&' : '?'}kind=${kind}&q=${encodeURIComponent(q)}`, 20000).then(data => {
        if (mine !== seq) return;
        if (!data || data.ok === false) throw new Error((data && data.error) || 'Unexpected reply');
        render(q, data);
      }).catch(err => {
        if (mine !== seq) return;
        console.warn('[QSL] Inventory search failed:', err);
        status.textContent = 'The inventory could not be reached just now. Please try again in a minute, or contact the lab.';
      }).finally(() => { if (mine === seq) box.classList.remove('is-busy'); });
    });
  });
})();
