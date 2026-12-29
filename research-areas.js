/* =====================================================================
   RESEARCH AREAS  (data/research-areas.js)
   ---------------------------------------------------------------------
   Each block { ... } below is one theme on the research map (chapter 03).
   The themes were chosen from the lab's 2020–2026 publications
   (data/publications.js): each one groups papers that share a topic.

   id          Short code with no spaces. Publications use it to say which
               theme they belong to. Do not change an id once publications
               use it (change the name instead).
   name        Name shown on the website. <em>...</em> makes text italic.
   cluster     Colour family:  "signal" = teal    (microbial communication)
                               "host"   = purple  (pathogens and infections)
                               "resist" = emerald (resistance and therapeutics)
                               "data"   = blue    (diagnostics, computation and AI)
   description One sentence about the theme.
   hub         true for the one theme drawn in the centre of the map.
   related     Optional: ids of themes to join with a dashed line on the map.
   keep        true = always show this theme, even with no publications yet.
               It then says "Research publications in this area will be
               updated soon."

   The order here is the order around the map. Keep themes of the same
   colour next to each other so the coloured arcs stay together.
   About 12 themes around the centre is the most that stays readable.
   ===================================================================== */
window.QSL = window.QSL || {};

QSL.researchAreas = [
  {
    id: "qs",
    name: "Quorum sensing and anti-virulence",
    cluster: "signal",
    hub: true,
    description: "Disrupting microbial cell-to-cell signalling to reduce virulence, and using quorum-sensing signals for detection."
  },
  {
    id: "biofilm",
    name: "Biofilms and device-associated infections",
    cluster: "signal",
    description: "How pathogens form persistent biofilms, and strategies to prevent them on tissues, wounds, implants and medical surfaces.",
    related: ["oral", "nano"]
  },
  {
    id: "oral",
    name: "Oral and dental biofilms",
    cluster: "signal",
    description: "<em>Streptococcus mutans</em>, multispecies oral biofilms and the oral microbiome in dental caries."
  },
  {
    id: "candida",
    name: "<em>Candida</em> and antifungal research",
    cluster: "host",
    description: "Virulence, biofilms and metabolism of <em>Candida albicans</em>, and new antifungal approaches.",
    related: ["natural", "nano"]
  },
  {
    id: "vibrio",
    name: "<em>Vibrio cholerae</em> and enteric pathogens",
    cluster: "host",
    description: "Anti-virulence agents against <em>Vibrio cholerae</em> and the interpretation of cholera surveillance.",
    related: ["qs"]
  },
  {
    id: "uti",
    name: "Urinary tract infections",
    cluster: "host",
    description: "Uropathogens, catheter-associated infections, and the diagnosis and management of UTIs.",
    related: ["diag"]
  },
  {
    id: "amr",
    name: "Antimicrobial resistance and persistence",
    cluster: "resist",
    description: "Drug-resistant and persister bacteria, resistance genomics, and agents that restore antibiotic activity.",
    related: ["aiamr", "comp"]
  },
  {
    id: "natural",
    name: "Natural products and drug repurposing",
    cluster: "resist",
    description: "Plant-derived and microbial compounds, and existing drugs given new uses against infection."
  },
  {
    id: "metal",
    name: "Metal complexes and metal oxide nanomaterials",
    cluster: "resist",
    description: "Palladium complexes, metal oxide nanoparticles and metallopharmaceuticals as antimicrobial agents and sensors.",
    related: ["nano"]
  },
  {
    id: "nano",
    name: "Nanomedicine and drug delivery",
    cluster: "resist",
    description: "Nanocomposites, smart polymers, gels and microparticles that deliver antimicrobials where they are needed."
  },
  {
    id: "diag",
    name: "Diagnostics and biosensing",
    cluster: "data",
    description: "Biosensors, aptamers and genomic tools for faster, more precise diagnosis of infection.",
    related: ["aiamr"]
  },
  {
    id: "comp",
    name: "Computational biology and genomics",
    cluster: "data",
    description: "Molecular docking, genome analysis and in silico design supporting the lab's experimental work."
  },
  {
    id: "aiamr",
    name: "AI in AMR diagnosis",
    cluster: "data",
    keep: true,
    description: "Artificial intelligence and predictive modelling for diagnosing antimicrobial resistance."
  }
];
