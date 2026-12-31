/* =====================================================================
   SITE SETTINGS  (data/site-config.js)
   ---------------------------------------------------------------------
   The few settings that appear in many places on the website live here,
   so you only ever change them once.

   Rules for editing this file:
   - Keep the quotation marks "..." around every value.
   - Keep the comma at the end of each line, except the last line in a block.
   - Leave a value as "" (empty quotes) if you do not have it yet.
   ===================================================================== */
window.QSL = window.QSL || {};

QSL.config = {

  /* The lab's official email address. Change it here ONCE: every "Email"
     button, every "Apply by email" button and the contact section use it. */
  labEmail: "quorumsensing@sastra.ac.in",

  /* SUBJECT LINES of the "Apply by email" emails (Opportunities chapter).
     The applicant's name is added at the end, e.g.
     "Summer Internship Application – Priya R". */
  applicationSubjects: {
    internship: "Summer Internship Application",
    project:    "B.Tech / M.Tech Project Application",
    associate:  "Research Opportunity Enquiry",
    phd:        "PhD Admission Enquiry"
  },

  /* APPLICATION FORMS (optional)
     Paste the link of each Google Form here (Form > Send > link icon > Copy).
     While a link is empty, the website asks applicants to apply by email instead.
     You can use one form for everything: paste the same link in each line. */
  applicationForms: {
    internship: "",   // Summer internship
    project:    "",   // B.Tech / M.Tech projects
    associate:  "",   // Research associate
    phd:        ""    // PhD enquiries
  },

  /* SELECTED PUBLICATIONS start from this year (chapter 07, "Selected publications"). */
  selectedPublicationsFrom: 2021,

  /* CHEMICAL AND INSTRUMENT INVENTORY SEARCH (Inside the lab)
     Paste the "Web app URL" you get after deploying
     google-apps-script/inventory-search.gs (it ends in /exec).
     The same link answers both the chemical and the instrument search.
     While this is empty, the search boxes explain that the service is not yet connected. */
  inventorySearchUrl: "https://script.google.com/macros/s/AKfycbxySa0lnRicLAZSQBEntuIZUFhpqjkYEJLeS2ifsWFkjgTv2Ec2EmY5PM3DTeXB4rWNdQ/exec",

  /* VISITOR MAP ("Our research community across India")
     Paste the address of your Cloudflare Worker, for example
     "https://qsl-visitor-counter.your-name.workers.dev" (see cloudflare-worker/visitor-counter.js).
     While this is empty, the map is shown without numbers and says counting is not connected yet. */
  visitorCounterUrl: "https://qsl-visitor-counter.quorumsensing.workers.dev/",

  /* LAB CONTACT DETAILS (Contact chapter). Leave phone "" to hide it. */
  contact: {
    phone: "",
    address: [
      "Quorum Sensing Laboratory (Princy Lab @ SASTRA)",
      "Centre for Research in Infectious Diseases (CRID)",
      "SASTRA Deemed University",
      "Thanjavur, Tamil Nadu, India"
    ]
  },

  /* RESEARCH METRICS (Prof. Solomon's "Research metrics" in chapter 05, and
     the H-index and Total Impact Factor boxes in "QSL at a glance").
     These figures are worked out AUTOMATICALLY, so normally leave the
     figures in this block empty:
       - publications, citations, h-index, i10-index and g-index come from
         her papers in OpenAlex (data/pi-metrics.js, refreshed by the
         "Publish website" workflow every time the site is published and
         every Monday);
       - Total Impact Factor, CiteScore, SJR and SNIP are added up from the
         journal values in data/journal-metrics.js.
     openAlexProfiles: OpenAlex splits her papers over two author profiles
       ("Adline Princy Solomon" A5080312010, linked to her ORCID iD, and
       "S. Adline Princy" A5113557273, with most of her papers up to 2022).
       Both are listed here so that all her papers are counted. Checked
       22 Dec 2026: every paper on both profiles has her at SASTRA. If
       OpenAlex ever shows another profile with her papers, add its ID
       (from its address, e.g. https://openalex.org/A5113557273).
     Only if you want to show a figure from another source instead (for
     example the h-index from Google Scholar), type it here exactly as it
     should appear, e.g. "38", and say where it comes from in source and
     when you checked it in asOf. A figure typed here replaces the automatic
     one everywhere. Do not estimate. Empty "" = use the automatic figure. */
  researchMetrics: {
    openAlexProfiles:  ["A5080312010", "A5113557273"],
    hIndex:            "",
    i10Index:          "",
    gIndex:            "",
    totalImpactFactor: "",
    citeScore:         "",
    sjr:               "",
    snip:              "",
    source:            "",   // e.g. "Google Scholar"
    asOf:              ""    // e.g. "December 2026"
  },

  /* PRINCIPAL INVESTIGATOR'S ONLINE PROFILES (chapter 05, "Principal investigator")
     Paste each full link (starting with https://). Empty "" = the button is hidden.
     Source of these links and the email: Prof. Solomon's CV. */
  piProfiles: {
    googleScholar: "https://scholar.google.com/citations?user=WglIGPwAAAAJ&hl=en",
    orcid:         "https://orcid.org/0000-0002-1959-0771",
    researchGate:  "https://www.researchgate.net/profile/Adline-Princy-Solomon",
    linkedIn:      "https://www.linkedin.com/in/adline-princy-solomon-b04232267/",
    scopus:        "",
    email:         "adlineprinzy@sastra.ac.in"     // just the address, e.g. "name@sastra.ac.in"
  },

  /* LAB'S ONLINE PROFILES (Contact chapter and footer). Empty "" = hidden. */
  labProfiles: {
    googleScholar: "",
    researchGate:  "",
    linkedIn:      "",
    orcid:         ""
  },

  /* DOCUMENTS IN THE FOOTER ("Resources").
     Put the PDF in assets/documents/ and write its path, e.g.
     "assets/documents/lab-safety-manual.pdf", or paste a full https:// link.
     Empty "" = hidden. Only use documents that anyone may read. */
  documents: {
    safetyManual:  "",
    sops:          "",
    thesisFormats: ""
  }
};
