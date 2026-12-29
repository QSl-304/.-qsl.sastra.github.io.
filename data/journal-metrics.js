/* =====================================================================
   JOURNAL METRICS  (data/journal-metrics.js)
   ---------------------------------------------------------------------
   Used for Prof. Solomon's "Research metrics" (chapter 05) and the
   "QSL at a glance" strip. For every paper of hers, the website looks up
   its journal here and ADDS UP the values:
     Total Impact Factor   = sum of the journal Impact Factor of every paper
     Total CiteScore       = sum of the journal CiteScore of every paper
     Total SJR             = sum of the journal SJR of every paper
     Total SNIP            = sum of the journal SNIP of every paper
   New papers are counted automatically as soon as they are in
   data/pi-metrics.js, as long as their journal is in this table.

   WHERE TO FIND THE VALUES (check once a year, when new values come out)
     impactFactor  Journal Impact Factor: Clarivate Journal Citation Reports
                   (jcr.clarivate.com, through the SASTRA library), or the journal's own website.
     citeScore     CiteScore: Scopus Sources (www.scopus.com/sources), free to view.
     sjr           SJR: SCImago Journal Rank (www.scimagojr.com), free to view.
     snip          SNIP: Scopus Sources (same page as CiteScore), free to view.
   Type the number only, e.g. "4.6". Leave "" if you do not know it:
   that journal's papers are then left out of that total (the website says
   how many papers each total is based on). Never estimate a value.

   years   Write which year's values you used, e.g. "JCR 2025", "2025".
           It is shown under the figures.

   A NEW JOURNAL? Run  node tools/update-pi-metrics.js  (or see the Summary
   page of the "Publish website" run on GitHub): it prints a ready line for
   every journal of hers that is not yet in this list.
   ===================================================================== */
window.QSL = window.QSL || {};

QSL.journalMetrics = {
  years: {
    impactFactor: "",   // e.g. "JCR 2025"
    citeScore:    "",   // e.g. "2025"
    sjr:          "",   // e.g. "2025"
    snip:         ""    // e.g. "2025"
  },
  journals: [
    { journal: "ACS Applied Bio Materials",                                          issn: "2576-6422", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Antibiotics",                                                        issn: "2079-6382", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Asian Journal of Chemistry",                                         issn: "0970-7077", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Asian Journal of Research in Chemistry",                             issn: "0974-4150", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Biofouling",                                                         issn: "0892-7014", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Bioorganic Chemistry",                                               issn: "0045-2068", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Biotechnology : an Indian journal",                                  issn: "0974-7435", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "ChemistrySelect",                                                    issn: "2365-6549", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Colloids and Surfaces B: Biointerfaces",                             issn: "0927-7765", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Critical Reviews in Microbiology",                                   issn: "1040-841X", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Emergent Materials",                                                 issn: "2522-5731", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "European Journal of Medicinal Chemistry",                            issn: "0223-5234", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Expert Opinion on Drug Delivery",                                    issn: "1742-5247", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Frontiers for Young Minds",                                          issn: "2296-6846", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Frontiers in Bioengineering and Biotechnology",                      issn: "2296-4185", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Frontiers in Cellular and Infection Microbiology",                   issn: "2235-2988", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Frontiers in Microbiology",                                          issn: "1664-302X", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Frontiers in Pharmacology",                                          issn: "1663-9812", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Future Microbiology",                                                issn: "1746-0913", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Indian Journal of Microbiology",                                     issn: "0046-8991", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Industrial Crops and Products",                                      issn: "0926-6690", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "International Journal of Current Microbiology and Applied Sciences", issn: "2319-7692", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "International Journal of Nanoscience",                               issn: "1793-5350", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "International Journal of Pharmacy and Pharmaceutical Sciences",      issn: "0975-1491", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Journal of Antimicrobial Chemotherapy",                              issn: "0305-7453", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Journal of Applied Microbiology",                                    issn: "1364-5072", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Journal of Biomolecular Structure and Dynamics",                     issn: "0739-1102", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Journal of Bionic Engineering",                                      issn: "1672-6529", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Journal of Materials Chemistry B",                                   issn: "2050-750X", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Journal of Microbial & Biochemical Technology",                      issn: "1948-5948", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Life Sciences",                                                      issn: "0024-3205", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Materials Today: Proceedings",                                       issn: "2214-7853", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Medicinal Chemistry Research",                                       issn: "1054-2523", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Medicinal Chemistry",                                                issn: "1573-4064", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Microbial Pathogenesis",                                             issn: "0882-4010", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Microorganisms",                                                     issn: "2076-2607", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Pharmaceutics",                                                      issn: "1999-4923", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Reviews in Aquaculture",                                             issn: "1753-5131", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "RSC Advances",                                                       issn: "2046-2069", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "Scientific Reports",                                                 issn: "2045-2322", impactFactor: "", citeScore: "", sjr: "", snip: "" },
    { journal: "The Lancet Microbe",                                                 issn: "2666-5247", impactFactor: "", citeScore: "", sjr: "", snip: "" }
  ]
};
