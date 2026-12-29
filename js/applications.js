/* =====================================================================
   APPLICATION BUTTONS  (js/applications.js)
   ---------------------------------------------------------------------
   Each opportunity card has  data-apply="internship" (or project,
   associate, phd). For each one:
   - If a Google Form link is set in data/site-config.js, the card shows
     "Apply now" (opens the form) and a smaller "or apply by email".
   - If not, it shows "Apply by email". That asks for the applicant's
     name and opens their email app with the subject already filled in,
     e.g. "Summer Internship Application – Priya R".
   Nothing the applicant types is stored or sent by the website itself.
   ===================================================================== */
(() => {
  'use strict';
  const Q = window.QSL || {};
  const cfg = Q.config || {};
  const forms = cfg.applicationForms || {};
  const email = String(cfg.labEmail || '').trim();
  const { esc, safeUrl } = Q.util || { esc: s => String(s), safeUrl: u => u };

  // Email subjects come from applicationSubjects in data/site-config.js (these are the fall-backs).
  const subj = cfg.applicationSubjects || {};
  const ROUTES = {
    internship: { title: subj.internship || 'Summer Internship Application', button: 'Apply now' },
    project:    { title: subj.project || 'B.Tech / M.Tech Project Application', button: 'Apply now' },
    associate:  { title: subj.associate || 'Research Opportunity Enquiry', button: 'Apply now' },
    phd:        { title: subj.phd || 'PhD Admission Enquiry', button: 'Enquire now' }
  };
  const BODY = [
    'Dear QSL team,', '',
    'I would like to apply for: {route}', '',
    'Full name:', 'Programme and year of study:', 'Institution:', 'Preferred start date and duration:', 'Research interests:', '',
    'I have attached my CV (and any supporting documents).', '',
    'Thank you.'
  ].join('\n');

  const icon = id => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
  document.querySelectorAll('[data-apply]').forEach(slot => {
    const key = slot.getAttribute('data-apply');
    const route = ROUTES[key];
    if (!route) return;
    const form = safeUrl(forms[key]);
    slot.innerHTML = form
      ? `<a class="btn btn-primary btn-sm roll" href="${esc(form)}" target="_blank" rel="noopener noreferrer"><span class="roll-text">${route.button}</span>${icon('i-arrow-r')}<span class="sr-only"> (application form opens in a new tab)</span></a>
         <button class="linkish apply-alt-btn" type="button" data-apply-email="${key}">or apply by email</button>`
      : `<button class="btn btn-outline btn-sm roll" type="button" data-apply-email="${key}"><span class="roll-text">Apply by email</span>${icon('i-mail')}</button>`;
  });

  /* ---------- "Apply by email" dialog ---------- */
  const dlg = document.querySelector('[data-apply-dialog]');
  if (!dlg) return;
  const title = dlg.querySelector('[data-apply-title]');
  const nameIn = dlg.querySelector('input[name="applicant"]');
  const subjOut = dlg.querySelector('[data-apply-subject]');
  const copyMsg = dlg.querySelector('[data-copy-msg]');
  let current = null;
  const subject = () => `${current.title} – ${nameIn.value.trim() || '[Your Name]'}`;
  const update = () => { subjOut.textContent = subject(); };

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-apply-email]');
    if (!b) return;
    current = ROUTES[b.getAttribute('data-apply-email')];
    if (!current) return;
    if (!email || /PASTE|EXAMPLE/i.test(email)) { alert('The lab email address has not been set yet.'); return; }
    title.textContent = current.title;
    copyMsg.textContent = '';
    update();
    if (typeof dlg.showModal === 'function') { dlg.showModal(); nameIn.focus(); }
    else location.href = `mailto:${email}?subject=${encodeURIComponent(subject())}`;
  });
  nameIn.addEventListener('input', update);
  dlg.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    if (!nameIn.value.trim()) { nameIn.focus(); nameIn.setAttribute('aria-invalid', 'true'); return; }
    nameIn.removeAttribute('aria-invalid');
    const body = BODY.replace('{route}', current.title.replace(/ (Application|Enquiry)$/, '').replace(/^Research Opportunity$/, 'a research opportunity (research associate)')).replace('Full name:', `Full name: ${nameIn.value.trim()}`);
    location.href = `mailto:${email}?subject=${encodeURIComponent(subject())}&body=${encodeURIComponent(body)}`;
  });
  dlg.querySelector('[data-apply-cancel]').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.querySelectorAll('[data-copy]').forEach(btn => btn.addEventListener('click', () => {
    const text = btn.getAttribute('data-copy') === 'subject' ? subject() : email;
    const done = () => { copyMsg.textContent = `Copied: ${text}`; };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, () => { copyMsg.textContent = text; });
    else copyMsg.textContent = text;
  }));
})();
