/* =====================================================================
   ALUMNI  (data/alumni.js)
   ---------------------------------------------------------------------
   Each block { ... } is one alumni profile card.

   SOURCES
   - Names, photos and current positions: "Members - Details.docx"
     (QSL Doctoral Alumni).
   - Time at QSL (years, research topic, award): "Lab Members -
     Details.docx", where it lists them. Fields that document does not
     give are left empty ("") and are simply not shown.
   - Fellowship titles and thesis titles: Patch_V.1 (lab's change list).
   - Lines starting with  check:  are notes for whoever maintains the site.
     They are NEVER shown on the website.

   ORDER: the cards appear on the website in exactly the order of the
   blocks below, read left to right and top to bottom. To move someone,
   cut their whole block and paste it in the new position.

   TO ADD AN ALUMNUS: copy one whole block (from { to },), paste it, and
   change the details. Leave any unknown field as "".
   TO ADD A PHOTO: save it in assets/images/alumni/ (square, about
   600 x 600 pixels, JPG, lower-case name with no spaces), then write
   "assets/images/alumni/file-name.jpg" in photo. With photo: "" the card
   shows the person's initials instead.

   group         Heading the card appears under, e.g. "Doctoral alumni".
                 Use a new group name (e.g. "Project staff") to start a new
                 sub-section; groups appear in the order they first occur.
   name          Full name, including "Dr." if appropriate.
   fellowship    Fellowship or title held at QSL, shown in a gold badge
                 under the name (e.g. "DST INSPIRE Fellow"). For two or more
                 badges, list them in square brackets, for example
                 ["Teaching Assistant", "DST NIDHI-PRAYAS Awardee"].
   thesis        Ph.D. thesis title. <em>...</em> makes text italic.
   qslRole       Any other position held at QSL (optional).
   qslYears      Years at QSL, e.g. "2009–2014".
   qslResearch   Research topic at QSL (shown only when there is no thesis title).
   award         An award or honour, if any.
   currentRole   Current designation.
   organization  Current institution or organisation (and place).
   interests     Current research interests.
   ===================================================================== */
window.QSL = window.QSL || {};

QSL.alumni = [
  {
    group: "Doctoral alumni",
    name: "Dr. Vinothkannan Ravichandran",
    photo: "assets/images/alumni/vinothkannan-ravichandran.jpg",
    fellowship: "DST-SERB JRF",
    thesis: "SdiA-selective Inhibitors From <em>Melia dubia</em> Against Uropathogenic <em>Escherichia coli</em> Quorum Sensing",
    qslRole: "",
    qslYears: "2009–2013",
    qslResearch: "Urinary tract infections (uropathogenic <em>E. coli</em>)",
    award: "",
    currentRole: "Scientist",
    organization: "Helmholtz Institute of Biotechnology, Shandong University, China",
    interests: "AMR and biofilm research, space biofilms and space medicine, therapeutic peptides",
    check: "Lab Members - Details.docx gives a different current position: Assistant Professor and Head (i/c), Centre for Drug Discovery & Development, Amity University (2021 to present). Confirm which is current. (Earlier entry for his role at QSL: 'Research scholar, DST Fast Track funded project'; Patch_V.1 gives DST-SERB JRF.)"
  },
  {
    group: "Doctoral alumni",
    name: "Dr. Sajal Shrivastava",
    photo: "assets/images/alumni/sajal-shrivastava.jpg",
    fellowship: "DST INSPIRE Fellow",
    thesis: "Chemical Interference with Molt Inhibiting Hormone: Design, Synthesis and Validation of a Novel Growth Enhancer",
    qslRole: "",
    qslYears: "2009–2014",
    qslResearch: "",
    award: "",
    currentRole: "Faculty Research Instructor",
    organization: "University of Pittsburgh, USA",
    interests: "",
    check: "Surname is spelled 'Srivastava' in Lab Members - Details.docx. Confirm the spelling."
  },
  {
    group: "Doctoral alumni",
    name: "Dr. Rekha Arya",
    photo: "assets/images/alumni/rekha-arya.jpg",
    fellowship: "UGC-RGNF Fellow",
    thesis: "Discovery of Potential Therapeutic Candidates as SarA Inhibitors Against Vascular Graft Associated Multi Drug Resistant <em>Staphylococcus aureus</em> Infections",
    qslRole: "",
    qslYears: "2009–2014",
    qslResearch: "Vascular graft infections (<em>Staphylococcus aureus</em>)",
    award: "",
    currentRole: "",
    organization: "Department of Orthopaedic Surgery, School of Medicine, University of Pittsburgh, USA",
    interests: "",
    check: "Lab Members - Details.docx gives a different current position: Research Professor, Sungkyunkwan University, South Korea (2017 to present). Confirm which is current, and add the designation."
  },
  {
    group: "Doctoral alumni",
    name: "Dr. Gurmeet Kaur",
    photo: "assets/images/alumni/gurmeet-kaur.jpg",
    fellowship: "Maulana Azad National Fellowship (MANF) Fellow",
    thesis: "Deciphering Anti-caries and Immunological Protective Effect of ComA Inhibitors in <em>Streptococcus mutans</em>",
    qslRole: "",
    qslYears: "2013–2017",
    qslResearch: "Dental caries (<em>Streptococcus mutans</em>)",
    award: "",
    currentRole: "Quality Control & Microbiology Specialist",
    organization: "Summit Medical Group Ltd, UK",
    interests: ""
  },
  {
    group: "Doctoral alumni",
    name: "Dr. Hema M",
    photo: "assets/images/alumni/hema-m.jpg",
    fellowship: "ICMR-JRF",
    thesis: "Discovery of anti-infective to modulate the activity of NtrC-family response regulator (LuxO) and combat <em>Vibrio cholerae</em> pathogenesis",
    qslRole: "",
    qslYears: "",
    qslResearch: "",
    award: "",
    currentRole: "Assistant Professor",
    organization: "Bahrin",
    interests: "",
    check: "Source document says 'Bahrin'. Confirm the institution and country (Bahrain?). Patch_V.1 lists the ICMR-JRF under 'Hema Krishnan': this was taken to be Dr. Hema M. Confirm."
  },
  {
    group: "Doctoral alumni",
    name: "Dr. Hema Bhagavathi",
    photo: "assets/images/alumni/hema-bhagavathi.jpg",
    fellowship: "DST-SERB JRF",
    thesis: "Exploration of nano-based marine origin patho-blocker targeting intestinal pathogen, <em>Vibrio cholerae</em>",
    qslRole: "",
    qslYears: "",
    qslResearch: "<em>Vibrio cholerae</em>",
    award: "",
    currentRole: "Quality Engineer",
    organization: "Revvity, Chennai",
    interests: ""
  },
  {
    group: "Doctoral alumni",
    name: "Dr. Sahana Vasudevan",
    photo: "assets/images/alumni/sahana-vasudevan.jpg",
    fellowship: "DST INSPIRE SRF",
    thesis: "Functional Metal Oxide Nano-interfaces in the Management of Urinary Tract Infections: From Diagnosis to Therapy",
    qslRole: "",
    qslYears: "2017–2022",
    qslResearch: "Catheter-associated infections (<em>Staphylococcus aureus</em>)",
    award: "Founder Chancellor's Best Thesis Award",
    currentRole: "ANRF Post-doctoral Fellow",
    organization: "",
    interests: "",
    check: "Patch_V.1: now an ANRF Post-doctoral Fellow; add the host institution in organization. Fellowship at QSL set to 'DST INSPIRE SRF' (lab request, 16 Dec 2026). Earlier entry for her previous position: 'DBT Research Associate, inStem, Bangalore'."
  },
  {
    group: "Doctoral alumni",
    name: "Dr. Gopalakrishnan T",
    photo: "assets/images/alumni/gopalakrishnan-t.jpg",
    fellowship: "Teaching Assistant",
    thesis: "Development of an Antibiotic Resistance Breaker to Combat <em>Staphylococcus aureus</em> Pathogenesis Skin Infections (SSIs): A Multidisciplinary",
    qslRole: "",
    qslYears: "",
    qslResearch: "",
    award: "",
    currentRole: "Assistant Professor",
    organization: "Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College, Chennai",
    interests: "",
    check: "The thesis title in Patch_V.1 ends with 'A Multidisciplinary' and looks cut short (perhaps '... Approach'). Copy the full title from the thesis."
  },
  {
    group: "Doctoral alumni",
    name: "Dr. Helma David",
    photo: "assets/images/alumni/helma-david.jpg",
    fellowship: ["Teaching Assistant", "DST NIDHI-PRAYAS Awardee"],
    thesis: "Development of next generation antifungal to treat vaginal candidiasis: a drug repurposing approach",
    qslRole: "",
    qslYears: "",
    qslResearch: "",
    award: "",
    currentRole: "TIFR Postdoctoral Fellow",
    organization: "Microgenomes Lab, NCBS, Bangalore",
    interests: ""
  },
  {
    group: "Doctoral alumni",
    name: "Dr. Shobana Rajaramon",
    photo: "assets/images/alumni/shobana-rajaramon.jpg",
    fellowship: "DST NIDHI-PRAYAS Awardee",
    thesis: "CathGuard: Innovative Solutions to Prevent Complications in Long-Term Urinary Catheterisation",
    qslRole: "",
    qslYears: "",
    qslResearch: "",
    award: "",
    currentRole: "Postdoctoral Researcher",
    organization: "University of Alberta, Canada",
    interests: ""
  },
  {
    group: "Doctoral alumni",
    name: "Dr. Anusree Sajeevan",
    photo: "assets/images/alumni/anusree-sajeevan.jpg",
    fellowship: "Teaching Assistant",
    thesis: "Vibriocid: A Targeted Oral Antimicrobial Product for Cholera Management",
    qslRole: "",
    qslYears: "",
    qslResearch: "",
    award: "",
    currentRole: "Postdoctoral Researcher",
    organization: "Indian Institute of Technology (IIT) Kanpur",
    interests: ""
  }
];
