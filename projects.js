/* =====================================================================
   PROJECTS, TECHNOLOGIES AND INNOVATIONS  (data/projects.js)
   ---------------------------------------------------------------------
   Chapter 09. Sources: Patch_V.1 (technologies) and Prof. Solomon's CV
   ("Research Funding").

   Rules for editing this file:
   - Keep the quotation marks "..." around every value.
   - Keep the comma after each block }, except after the last one.
   - Leave a value as "" (empty quotes) if you do not have it yet.
   - <em>...</em> makes text italic (species names).
   ===================================================================== */
window.QSL = window.QSL || {};

/* ---------------------------------------------------------------------
   TECHNOLOGIES AND INNOVATIONS
   name      Name of the technology.
   alias     Other name or code (optional), e.g. "QSL_Pd4A".
   summary   One or two sentences on what it is.
   tag       Short label, e.g. "Diagnostic innovation".
   picture   The small drawing on the card: "probe", "catheter", "gel",
             or "" for a general laboratory flask.
   --------------------------------------------------------------------- */
QSL.technologies = [
  {
    name: "ZnO/TiO₂ Cysteamine Nanoprobe",
    alias: "",
    summary: "Photoluminescence-based detection of quorum-sensing signals for UTI-associated diagnostic applications.",
    tag: "Diagnostic innovation",
    picture: "probe"
  },
  {
    name: "CathGuard",
    alias: "QSL_Pd4A",
    summary: "Palladium-based anti-biofilm catheter technology targeting device-associated infections.",
    tag: "Translational technology",
    picture: "catheter"
  },
  {
    name: "Candida-AC",
    alias: "",
    summary: "Acarbose–fluconazole mucoadhesive gel platform for mucosal candidiasis.",
    tag: "Therapeutic platform",
    picture: "gel"
  }
];

/* ---------------------------------------------------------------------
   FUNDED RESEARCH PROJECTS (from the CV, "Research Funding")
   title      Project title.
   agency     Funding agency.
   reference  Sanction / file number (optional).
   duration   e.g. "3 years".
   amount     Grant amount in rupees, written as a plain number without
              commas (e.g. 1986000 for 19,86,000). Use "" to hide it.
   --------------------------------------------------------------------- */
QSL.funding = [
  {
    title: "Mimic AIP II as a therapeutic tool against <em>S. aureus</em> pathogenesis",
    agency: "DST-Fast Track",
    reference: "",
    duration: "3 years",
    amount: 1986000
  },
  {
    title: "Quorum Sensing Inhibitor from <em>Melia dubia</em>: An interceptor for UTI during pregnancy",
    agency: "DST-SERB",
    reference: "",
    duration: "3 years",
    amount: 2680000
  },
  {
    title: "Synthesis and biological evaluation of a novel quorum quencher, 2[(methylamino)methyl Phenol] in down-regulating <em>Staphylococcus</em> species adhesion in bioimplants",
    agency: "ICMR-Adhoc",
    reference: "",
    duration: "3 years",
    amount: 1674920
  },
  {
    title: "Bioprospecting Rare Marine Actinobacteria (RMA) for anti-infectives to combat <em>Vibrio cholerae</em> pathogenesis by targeting NtrC-family response regulator",
    agency: "DST-SERB",
    reference: "EMR/2016/002296",
    duration: "3 years",
    amount: 3212000
  },
  {
    title: "Nano-titanium-based dental implant functionalized with novel biofilm inhibitors",
    agency: "SPARC, MHRD",
    reference: "",
    duration: "2 years",
    amount: 8129935
  },
  {
    title: "Drug-loaded in situ mucoadhesive gel for the treatment of vaginal candidiasis",
    agency: "DST-NIDHI PRAYAS",
    reference: "",
    duration: "2 years",
    amount: 850000
  }
];
