/* =====================================================================
   PUBLICATIONS  (data/publications.js)
   ---------------------------------------------------------------------
   ONE list for every publication on the website. Each paper is written
   once, here. The website uses it in two places:

   1. Research areas (chapter 03): click a theme to see its papers.
      Controlled by "areas". A paper can belong to several themes.
   2. Selected publications (chapter 07): grouped by year from 2021,
      newest first, up to 10 a year. Controlled by "selected".

   ---------------------------------------------------------------------
   TO ADD A PUBLICATION, the quick way (only the DOI):

  {
    doi: "10.xxxx/xxxxx",
    areas: ["qs"],
    selected: true
  },

   Paste it just below "QSL.publications = [" and commit. The GitHub
   Action "Update publications" (.github/workflows/update-publications.yml)
   then looks the DOI up in Crossref and fills in title, journal and year
   for you, marked status: "auto". Check them, then change "auto" to
   "verified". (Until the details arrive, the website lists the paper by
   its DOI.) You can also run it yourself: node tools/update-publications.js

   FIELDS
   doi       The DOI, without https://doi.org/ (e.g. "10.1038/s41598-024-62684-x").
             The website links each title to https://doi.org/<doi>.
   title     Full title. Italic species names: <em>Candida albicans</em>.
             If the title contains a double quote, write \" .
   journal   Journal name (or book title for a chapter).
   year      Publication year (the year of the journal issue), a number.
   link      Optional: another address if the paper has no DOI.
   areas     Theme ids from data/research-areas.js, each in quotes:
                 qs       Quorum sensing and anti-virulence
                 biofilm  Biofilms and device-associated infections
                 oral     Oral and dental biofilms
                 candida  Candida and antifungal research
                 vibrio   Vibrio cholerae and enteric pathogens
                 uti      Urinary tract infections
                 amr      Antimicrobial resistance and persistence
                 natural  Natural products and drug repurposing
                 metal    Metal complexes and metal oxide nanomaterials
                 nano     Nanomedicine and drug delivery
                 diag     Diagnostics and biosensing
                 comp     Computational biology and genomics
                 aiamr    AI in AMR diagnosis
             Use [] to keep a record without showing it on the research map.
   selected  true  = also list it under "Selected publications" (2021 onwards).
             false = research map only.
   status    "verified" = checked against the publisher record by the lab.
             "auto"     = details filled in automatically; please check.
                          The website marks these "Details retrieved automatically".

   TO REMOVE a publication: delete its whole block, from { to },

   ---------------------------------------------------------------------
   HOW THIS LIST WAS COMPILED (7 December 2026)
   - ResearchGate could not be read automatically (it shows a bot check),
     so the list was built from PubMed (author Solomon AP / Princy SA with a
     SASTRA affiliation), OpenAlex (author A5080312010, SASTRA), the PI's
     public ORCID record (0000-0002-1959-0771) and Crossref (journal names).
     Please compare it with the lab's ResearchGate page.
   - Years follow the journal issue (PubMed); online-first dates can be a
     year earlier.
   - Not included, could not be verified as a QSL paper:
       "Comparative Evaluation of Different Phenotypic Methods for Biofilm
       Formation among Uropathogenic E. coli (UPEC)", IJCMAS 2020,
       doi 10.20546/ijcmas.2020.907.128 (author "Adline princy" listed
       without an affiliation). Add it if it is a QSL paper.
   - Not included, preprints (not peer reviewed, or later published):
       10.2139/ssrn.7553587 (2026), 10.21203/rs.3.rs-3982260/v1 (2024),
       10.1101/2021.07.03.451022 and 10.1101/2021.01.24.428017 (2021),
       10.20944/preprints202008.0259.v1 (2020).
   - Each paper's themes were assigned from its title and abstract.
     Please check them.
   ===================================================================== */
window.QSL = window.QSL || {};

QSL.publications = [
  // The Lancet Microbe · PMID 42925879 · checked in Crossref, PubMed
  {
    doi: "10.1016/j.lanmic.2026.101575",
    title: "Antimicrobial selection is only part of the story: from resistance to persistence",
    journal: "The Lancet Microbe",
    year: 2026,
    areas: ["amr"],
    selected: false,
    status: "verified"
  },
  // The Lancet Microbe · PMID 41391471 · checked in Crossref, PubMed, ORCID
  {
    doi: "10.1016/j.lanmic.2025.101296",
    title: "Bridging microbial physiology and diagnostic interpretation in cholera surveillance",
    journal: "The Lancet Microbe",
    year: 2026,
    areas: ["vibrio", "diag"],
    selected: true,
    status: "verified"
  },
  // Microbial Pathogenesis · PMID 42727742 · checked in Crossref, PubMed
  {
    doi: "10.1016/j.micpath.2026.108832",
    title: "di(1H-Indol-3-yl)methane: A promising antibiofilm and anti-virulence agent against <em>Vibrio cholerae</em>",
    journal: "Microbial Pathogenesis",
    year: 2026,
    areas: ["vibrio", "qs", "biofilm"],
    selected: true,
    status: "verified"
  },
  // RSC Advances · PMID 41695415 · checked in Crossref, PubMed
  {
    doi: "10.1039/d5ra05777a",
    title: "Exploring the anti-virulent potential of pyridine derivatives against <em>Vibrio cholerae</em>",
    journal: "RSC Advances",
    year: 2026,
    areas: ["vibrio", "qs"],
    selected: true,
    status: "verified"
  },
  // The Lancet Microbe · PMID 41285136 · checked in Crossref, PubMed, ORCID
  {
    doi: "10.1016/j.lanmic.2025.101291",
    title: "Genomics to function: integrating rapid metagenomics with quorum-sensing biosensing for precision infectious disease management",
    journal: "The Lancet Microbe",
    year: 2026,
    areas: ["diag", "qs", "comp"],
    selected: true,
    status: "verified"
  },
  // Expert Opinion on Drug Delivery · Review · PMID 42381547 · checked in Crossref, PubMed
  {
    doi: "10.1080/17425247.2026.2697993",
    title: "Mechanism-guided metal complex therapeutics for biofilm-driven wound infections and transdermal delivery",
    journal: "Expert Opinion on Drug Delivery",
    year: 2026,
    areas: ["metal", "biofilm", "nano"],
    selected: true,
    status: "verified"
  },
  // Microbial Pathogenesis · Review · PMID 41740655 · checked in Crossref, PubMed
  {
    doi: "10.1016/j.micpath.2026.108402",
    title: "Metal oxide nanoparticles in infectious disease management: Antimicrobial mechanisms, applications, and future perspectives",
    journal: "Microbial Pathogenesis",
    year: 2026,
    areas: ["metal", "nano"],
    selected: true,
    status: "verified"
  },
  // Scientific Reports · PMID 42380207 · checked in Crossref, PubMed
  {
    doi: "10.1038/s41598-026-59550-3",
    title: "Palladium(II) complexes suppress biofilm formation and virulence in multidrug-resistant <em>Staphylococcus aureus</em>",
    journal: "Scientific Reports",
    year: 2026,
    areas: ["metal", "biofilm", "amr"],
    selected: true,
    status: "verified"
  },
  // Bioorganic Chemistry · PMID 42837738 · checked in Crossref, PubMed
  {
    doi: "10.1016/j.bioorg.2026.110626",
    title: "Synthesis of indole-derived heterocycles with antibacterial and antibiofilm activity against methicillin-resistant <em>Staphylococcus aureus</em>: Biological evaluation, and computational investigations",
    journal: "Bioorganic Chemistry",
    year: 2026,
    areas: ["amr", "biofilm", "comp"],
    selected: true,
    status: "verified"
  },
  // Scientific Reports · PMID 42230678 · checked in Crossref, PubMed
  {
    doi: "10.1038/s41598-026-52764-5",
    title: "Thermoresponsive carbohydrate polymer mucoadhesive gel for synergistic delivery of acarbose and fluconazole against <em>Candida</em> biofilms",
    journal: "Scientific Reports",
    year: 2026,
    areas: ["candida", "nano", "biofilm"],
    selected: true,
    status: "verified"
  },
  // Frontiers in Microbiology · Review · PMID 42052383 · checked in Crossref, PubMed
  {
    doi: "10.3389/fmicb.2026.1812644",
    title: "α-Glucosidase-driven metabolism as a potential therapeutic vulnerability in <em>Candida albicans</em>",
    journal: "Frontiers in Microbiology",
    year: 2026,
    areas: ["candida"],
    selected: true,
    status: "verified"
  },
  // Critical Reviews in Microbiology · Review · PMID 38441045 · checked in Crossref, PubMed
  {
    doi: "10.1080/1040841x.2024.2320823",
    title: "<em>Vibrio cholerae</em> virulence and its suppression through the quorum-sensing system",
    journal: "Critical Reviews in Microbiology",
    year: 2025,
    areas: ["vibrio", "qs"],
    selected: true,
    status: "verified"
  },
  // Bioorganic Chemistry · Review · PMID 39874908 · checked in Crossref, PubMed, ORCID
  {
    doi: "10.1016/j.bioorg.2025.108192",
    title: "Bioorganic compounds in quorum sensing disruption: strategies, Mechanisms, and future prospects",
    journal: "Bioorganic Chemistry",
    year: 2025,
    areas: ["qs", "natural"],
    selected: true,
    status: "verified"
  },
  // The Lancet Microbe · PMID 40513598 · checked in Crossref, PubMed, ORCID
  {
    doi: "10.1016/j.lanmic.2025.101172",
    title: "Breaking bacterial communication: the future of next-generation antibiotics",
    journal: "The Lancet Microbe",
    year: 2025,
    areas: ["qs"],
    selected: true,
    status: "verified"
  },
  // ACS Applied Bio Materials · PMID 40690791 · checked in Crossref, PubMed, ORCID
  {
    doi: "10.1021/acsabm.5c00559",
    title: "Exploring the Potential of Covalent Organic Frameworks to Combat <em>Candida albicans</em> Biofilm Formation and Persistence",
    journal: "ACS Applied Bio Materials",
    year: 2025,
    areas: ["candida", "biofilm", "nano"],
    selected: true,
    status: "verified"
  },
  // Microbial Pathogenesis · PMID 39667638 · checked in Crossref, PubMed
  {
    doi: "10.1016/j.micpath.2024.107220",
    title: "Genomic analysis of colistin and carbapenem resistant <em>Klebsiella pneumoniae</em> GC29",
    journal: "Microbial Pathogenesis",
    year: 2025,
    areas: ["amr", "comp"],
    selected: true,
    status: "verified"
  },
  // RSC Advances · PMID 40271403 · checked in Crossref, PubMed
  {
    doi: "10.1039/d5ra01722j",
    title: "Novel synthesis and anti-pathogenic properties of ensifentrine and its intermediates against <em>Pseudomonas aeruginosa</em>",
    journal: "RSC Advances",
    year: 2025,
    areas: ["qs", "natural"],
    selected: true,
    status: "verified"
  },
  // Frontiers in Microbiology · Review · PMID 40463440 · checked in Crossref, PubMed
  {
    doi: "10.3389/fmicb.2025.1593065",
    title: "The gut microbiome: an emerging epicenter of antimicrobial resistance?",
    journal: "Frontiers in Microbiology",
    year: 2025,
    areas: ["amr"],
    selected: true,
    status: "verified"
  },
  // Frontiers in Cellular and Infection Microbiology · Review · PMID 39386170 · checked in Crossref, PubMed
  {
    doi: "10.3389/fcimb.2024.1402932",
    title: "Aptamers: precision tools for diagnosing and treating infectious diseases",
    journal: "Frontiers in Cellular and Infection Microbiology",
    year: 2024,
    areas: ["diag"],
    selected: true,
    status: "verified"
  },
  // Frontiers in Cellular and Infection Microbiology · Review · PMID 39380727 · checked in Crossref, PubMed
  {
    doi: "10.3389/fcimb.2024.1402941",
    title: "Comprehensive insights into UTIs: from pathophysiology to precision diagnosis and management",
    journal: "Frontiers in Cellular and Infection Microbiology",
    year: 2024,
    areas: ["uti", "diag"],
    selected: true,
    status: "verified"
  },
  // Critical Reviews in Microbiology · Review · PMID 36548910 · checked in Crossref, PubMed, ORCID
  {
    doi: "10.1080/1040841x.2022.2159319",
    title: "Emergence of persister cells in <em>Staphylococcus aureus</em>: calculated or fortuitous move?",
    journal: "Critical Reviews in Microbiology",
    year: 2024,
    areas: ["amr"],
    selected: true,
    status: "verified"
  },
  // Scientific Reports · PMID 38789465 · checked in Crossref, PubMed
  {
    doi: "10.1038/s41598-024-62684-x",
    title: "Mitigating candidiasis with acarbose by targeting <em>Candida albicans</em> α-glucosidase: <em>in-silico</em>, <em>in-vitro</em> and transcriptomic approaches",
    journal: "Scientific Reports",
    year: 2024,
    areas: ["candida", "comp", "natural"],
    selected: true,
    status: "verified"
  },
  // Journal of Biomolecular Structure and Dynamics · PMID 35924774 · checked in Crossref, PubMed, ORCID
  {
    doi: "10.1080/07391102.2022.2107073",
    title: "Design, dynamic docking, synthesis, and <em>in vitro</em> validation of a novel DNA gyrase B inhibitor",
    journal: "Journal of Biomolecular Structure and Dynamics",
    year: 2023,
    areas: ["comp", "amr"],
    selected: true,
    status: "verified"
  },
  // Scientific Reports · PMID 36690664 · checked in Crossref, PubMed
  {
    doi: "10.1038/s41598-023-28033-0",
    title: "Development of a smart pH-responsive nano-polymer drug, 2-methoxy-4-vinylphenol conjugate against the intestinal pathogen, <em>Vibrio cholerae</em>",
    journal: "Scientific Reports",
    year: 2023,
    areas: ["nano", "vibrio", "natural"],
    selected: true,
    status: "verified"
  },
  // Frontiers in Cellular and Infection Microbiology · PMID 38292858 · checked in Crossref, PubMed
  {
    doi: "10.3389/fcimb.2023.1340135",
    title: "Effect of palladium(II) complexes on NorA efflux pump inhibition and resensitization of fluoroquinolone-resistant <em>Staphylococcus aureus</em>: <em>in vitro</em> and <em>in silico</em> approach",
    journal: "Frontiers in Cellular and Infection Microbiology",
    year: 2023,
    areas: ["metal", "amr", "comp"],
    selected: true,
    status: "verified"
  },
  // Frontiers in Cellular and Infection Microbiology · Review · PMID 37560318 · checked in Crossref, PubMed
  {
    doi: "10.3389/fcimb.2023.1134433",
    title: "Emerging evidence-based innovative approaches to control catheter-associated urinary tract infection: a review",
    journal: "Frontiers in Cellular and Infection Microbiology",
    year: 2023,
    areas: ["uti", "biofilm"],
    selected: true,
    status: "verified"
  },
  // Frontiers in Pharmacology · Review · PMID 37829306 · checked in Crossref, PubMed
  {
    doi: "10.3389/fphar.2023.1282073",
    title: "Exploring nanocomposites for controlling infectious microorganisms: charting the path forward in antimicrobial strategies",
    journal: "Frontiers in Pharmacology",
    year: 2023,
    areas: ["nano", "metal"],
    selected: true,
    status: "verified"
  },
  // Scientific Reports · PMID 37794044 · checked in Crossref, PubMed
  {
    doi: "10.1038/s41598-023-43103-z",
    title: "Mercuric-sulphide based metallopharmaceutical formulation as an alternative therapeutic to combat viral and multidrug-resistant (MDR) bacterial infections",
    journal: "Scientific Reports",
    year: 2023,
    areas: ["metal", "amr"],
    selected: true,
    status: "verified"
  },
  // Frontiers in Cellular and Infection Microbiology · Review · PMID 37900321 · checked in Crossref, PubMed
  {
    doi: "10.3389/fcimb.2023.1245808",
    title: "Molecular association of <em>Candida albicans</em> and vulvovaginal candidiasis: focusing on a solution",
    journal: "Frontiers in Cellular and Infection Microbiology",
    year: 2023,
    areas: ["candida"],
    selected: true,
    status: "verified"
  },
  // Frontiers in Cellular and Infection Microbiology · Review · PMID 37287465 · checked in Crossref, PubMed
  {
    doi: "10.3389/fcimb.2023.1139026",
    title: "Multi-functional approach in the design of smart surfaces to mitigate bacterial infections: a review",
    journal: "Frontiers in Cellular and Infection Microbiology",
    year: 2023,
    areas: ["nano", "biofilm"],
    selected: true,
    status: "verified"
  },
  // Scientific Reports · PMID 37452106 · checked in Crossref, PubMed
  {
    doi: "10.1038/s41598-023-38473-3",
    title: "Polymer based dual drug delivery system for targeted treatment of fluoroquinolone resistant <em>Staphylococcus aureus</em> mediated infections",
    journal: "Scientific Reports",
    year: 2023,
    areas: ["nano", "amr"],
    selected: true,
    status: "verified"
  },
  // Frontiers in Cellular and Infection Microbiology · Review · PMID 37457962 · checked in Crossref, PubMed
  {
    doi: "10.3389/fcimb.2023.1159798",
    title: "Revisiting ESKAPE Pathogens: virulence, resistance, and combating strategies focusing on quorum sensing",
    journal: "Frontiers in Cellular and Infection Microbiology",
    year: 2023,
    areas: ["qs", "amr"],
    selected: true,
    status: "verified"
  },
  // Frontiers in Cellular and Infection Microbiology · Review · PMID 38145044 · checked in Crossref, PubMed
  {
    doi: "10.3389/fcimb.2023.1295063",
    title: "Solving polymicrobial puzzles: evolutionary dynamics and future directions",
    journal: "Frontiers in Cellular and Infection Microbiology",
    year: 2023,
    areas: ["biofilm"],
    selected: false,
    status: "verified"
  },
  // Future Microbiology · Review · PMID 35899477 · checked in Crossref, PubMed, ORCID
  {
    doi: "10.2217/fmb-2021-0212",
    title: "Hidden agenda of <em>Enterococcus faecalis</em> lifestyle transition: planktonic to sessile state",
    journal: "Future Microbiology",
    year: 2022,
    areas: ["biofilm"],
    selected: true,
    status: "verified"
  },
  // Human Microbiome (book chapter, Springer) · Book chapter · checked in Crossref, OpenAlex
  {
    doi: "10.1007/978-981-16-7672-7_2",
    title: "Oral Microbiome: An Opening to Healthy Possibilities",
    journal: "Human Microbiome (book chapter, Springer)",
    year: 2022,
    areas: ["oral"],
    selected: true,
    status: "verified"
  },
  // Critical Reviews in Microbiology · Review · PMID 35232325 · checked in Crossref, PubMed
  {
    doi: "10.1080/1040841x.2021.2025337",
    title: "Small molecule based anti-virulence approaches against <em>Candida albicans</em> infections",
    journal: "Critical Reviews in Microbiology",
    year: 2022,
    areas: ["candida", "qs"],
    selected: true,
    status: "verified"
  },
  // Pharmaceutics · PMID 35890323 · checked in Crossref, PubMed, ORCID
  {
    doi: "10.3390/pharmaceutics14071428",
    title: "Trans-Cinnamaldehyde Eluting Porous Silicon Microparticles Mitigate Cariogenic Biofilms",
    journal: "Pharmaceutics",
    year: 2022,
    areas: ["oral", "nano", "natural"],
    selected: true,
    status: "verified"
  },
  // Frontiers for Young Minds · checked in Crossref, OpenAlex
  {
    doi: "10.3389/frym.2022.763513",
    title: "Vitamin D: How the “Sunshine Vitamin” Affects Our Health",
    journal: "Frontiers for Young Minds",
    year: 2022,
    areas: [],
    selected: false,
    status: "verified"
  },
  // Colloids and Surfaces B: Biointerfaces · PMID 33592455 · checked in Crossref, PubMed
  {
    doi: "10.1016/j.colsurfb.2021.111617",
    title: "A curcumin-sophorolipid nanocomplex inhibits <em>Candida albicans</em> filamentation and biofilm development",
    journal: "Colloids and Surfaces B: Biointerfaces",
    year: 2021,
    areas: ["candida", "nano", "natural", "biofilm"],
    selected: true,
    status: "verified"
  },
  // Antibiotics · PMID 33670013 · checked in Crossref, PubMed, ORCID
  {
    doi: "10.3390/antibiotics10020215",
    title: "Baicalein Inhibits <em>Streptococcus mutans</em> Biofilms and Dental Caries-Related Virulence Phenotypes",
    journal: "Antibiotics",
    year: 2021,
    areas: ["oral", "natural"],
    selected: true,
    status: "verified"
  },
  // Journal of Applied Microbiology · PMID 32707601 · checked in Crossref, PubMed
  {
    doi: "10.1111/jam.14794",
    title: "Combinatorial effects of trans-cinnamaldehyde with fluoride and chlorhexidine on <em>Streptococcus mutans</em>",
    journal: "Journal of Applied Microbiology",
    year: 2021,
    areas: ["oral", "natural"],
    selected: true,
    status: "verified"
  },
  // Frontiers in Cellular and Infection Microbiology · PMID 34485178 · checked in Crossref, PubMed
  {
    doi: "10.3389/fcimb.2021.700198",
    title: "Development of an Antibiotic Resistance Breaker to Resensitize Drug-Resistant <em>Staphylococcus aureus</em>: In Silico and In Vitro Approach",
    journal: "Frontiers in Cellular and Infection Microbiology",
    year: 2021,
    areas: ["amr", "comp"],
    selected: true,
    status: "verified"
  },
  // Biofouling · PMID 33719751 · checked in Crossref, PubMed, ORCID
  {
    doi: "10.1080/08927014.2021.1897789",
    title: "Exploring the anti-caries properties of baicalin against <em>Streptococcus mutans</em>: an <em>in vitro</em> study",
    journal: "Biofouling",
    year: 2021,
    areas: ["oral", "natural"],
    selected: true,
    status: "verified"
  },
  // Frontiers in Bioengineering and Biotechnology · PMID 34926417 · checked in Crossref, PubMed
  {
    doi: "10.3389/fbioe.2021.750933",
    title: "Photoluminescence-Based Bioassay With Cysteamine-Capped TiO2 Nanoparticles for the Selective Recognition of N-Acyl Homoserine Lactones",
    journal: "Frontiers in Bioengineering and Biotechnology",
    year: 2021,
    areas: ["diag", "metal", "qs"],
    selected: true,
    status: "verified"
  },
  // Life Sciences · PMID 33662434 · checked in Crossref, PubMed
  {
    doi: "10.1016/j.lfs.2021.119306",
    title: "Targeting AgrA quorum sensing regulator by bumetanide attenuates virulence in <em>Staphylococcus aureus</em> - A drug repurposing approach",
    journal: "Life Sciences",
    year: 2021,
    areas: ["qs", "natural"],
    selected: true,
    status: "verified"
  },
  // Microorganisms · PMID 32825310 · checked in Crossref, PubMed
  {
    doi: "10.3390/microorganisms8091261",
    title: "A Novel Small Molecule, 1,3-di-m-tolyl-urea, Inhibits and Disrupts Multispecies Oral Biofilms",
    journal: "Microorganisms",
    year: 2020,
    areas: ["oral", "biofilm"],
    selected: false,
    status: "verified"
  },
  // Journal of Materials Chemistry B · PMID 32330210 · checked in Crossref, PubMed, ORCID
  {
    doi: "10.1039/c9tb02243k",
    title: "A photoluminescence biosensor for the detection of N-acyl homoserine lactone using cysteamine functionalized ZnO nanoparticles for the early diagnosis of urinary tract infections",
    journal: "Journal of Materials Chemistry B",
    year: 2020,
    areas: ["diag", "metal", "uti", "qs"],
    selected: false,
    status: "verified"
  },
  // Frontiers in Microbiology · PMID 32765430 · checked in Crossref, PubMed
  {
    doi: "10.3389/fmicb.2020.01393",
    title: "Exploration of Anti-infectives From Mangrove-Derived <em>Micromonospora</em> sp. RMA46 to Combat <em>Vibrio cholerae</em> Pathogenesis",
    journal: "Frontiers in Microbiology",
    year: 2020,
    areas: ["vibrio", "natural", "qs"],
    selected: false,
    status: "verified"
  },
  // Critical Reviews in Microbiology · Review · PMID 32720594 · checked in Crossref, PubMed
  {
    doi: "10.1080/1040841x.2020.1796579",
    title: "Guardian genes ensuring subsistence of oral <em>Streptococcus mutans</em>",
    journal: "Critical Reviews in Microbiology",
    year: 2020,
    areas: ["oral"],
    selected: false,
    status: "verified"
  },
  // Microorganisms · PMID 33187237 · checked in Crossref, PubMed, ORCID
  {
    doi: "10.3390/microorganisms8111771",
    title: "Interactions between <em>Candida albicans</em> and <em>Enterococcus faecalis</em> in an Organotypic Oral Epithelial Model",
    journal: "Microorganisms",
    year: 2020,
    areas: ["candida", "oral"],
    selected: false,
    status: "verified"
  },
  // Emergent Materials · Review · checked in Crossref, OpenAlex
  {
    doi: "10.1007/s42247-020-00117-x",
    title: "Novel materials and therapeutic strategies against the infection of implants",
    journal: "Emergent Materials",
    year: 2020,
    areas: ["biofilm", "nano"],
    selected: false,
    status: "verified"
  },
  // Frontiers in Cellular and Infection Microbiology · PMID 32850505 · checked in Crossref, PubMed
  {
    doi: "10.3389/fcimb.2020.00421",
    title: "Reciprocal Cooperation of Type A Procyanidin and Nitrofurantoin Against Multi-Drug Resistant (MDR) UPEC: A pH-Dependent Study",
    journal: "Frontiers in Cellular and Infection Microbiology",
    year: 2020,
    areas: ["uti", "natural", "amr"],
    selected: false,
    status: "verified"
  }
];
