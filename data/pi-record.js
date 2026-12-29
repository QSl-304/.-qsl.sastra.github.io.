/* =====================================================================
   BOOKS, PATENTS AND HONOURS  (data/pi-record.js)
   ---------------------------------------------------------------------
   Books and patents appear in chapter 08 ("Books and patents"); honours
   and awards appear in chapter 05, under the PI details. Source: Prof. Adline Princy
   Solomon's CV ("Books and Book Chapters", "Patents", "Honors and Awards").

   Rules for editing this file:
   - Keep the quotation marks "..." around every value.
   - Keep the comma after each block }, except after the last one.
   - Leave a value as "" (empty quotes) if you do not have it yet.
   - <em>...</em> makes text italic (species names).
   ===================================================================== */
window.QSL = window.QSL || {};

/* ---------------------------------------------------------------------
   BOOKS AND BOOK CHAPTERS: each block is one book on the shelf.
   type       "Authored book" (a book written by Prof. Solomon), "Edited book"
              (both shown as thicker books) or "Book chapter".
   title      Title of the book or chapter.
   authors    Authors as in the CV. Prof. Solomon's name is shown in bold.
   publisher  Publisher.
   year       Year of publication.
   link       Full https:// link (DOI or publisher page), or "" if none.
   subtitle   (optional) Subtitle, shown under the title.
   cover      (optional) Picture of the front cover: put it in assets/images/books/
              (portrait, about 400 x 600 pixels) and write its path here.
   genre      (optional) e.g. "Young Adult Nonfiction".
   The shelf sorts the books newest first.
   --------------------------------------------------------------------- */
QSL.books = [
  {
    type: "Authored book",
    title: "A Little Word With Adline",
    subtitle: "100 Little Messages. One Big God.",
    authors: "Adline Princy Solomon",
    publisher: "Notion Press",
    genre: "Young Adult Nonfiction",
    year: 2026,
    cover: "assets/images/books/a-little-word-with-adline.webp",
    link: "https://notionpress.com/in/read/a-little-word-with-adline"
  },
  {
    type: "Edited book",
    title: "Dental implants & oral microbiome dysbiosis: an interdisciplinary perspective",
    authors: "Neelakantan, P., Solomon, A. P. (Eds.)",
    publisher: "Springer Nature",
    year: 2022,
    link: ""
  },
  {
    type: "Edited book",
    title: "Biology for engineers",
    authors: "Solomon, A. P. (Ed.)",
    publisher: "McGraw Hill",
    year: 2022,
    link: ""
  },
  {
    type: "Book chapter",
    title: "Oral microbiome: an opening to healthy possibilities",
    authors: "Vasudevan, S., Neelakantan, P., Solomon, A. P.",
    publisher: "Springer Nature",
    year: 2022,
    link: ""
  },
  {
    type: "Book chapter",
    title: "Antibiotics resistance in biofilms",
    authors: "Vasudevan, S., Abraham, H., Swamy, S. S., Solomon, A. P.",
    publisher: "Springer Nature",
    year: 2019,
    link: ""
  },
  {
    type: "Book chapter",
    title: "Synergism between QSI & antibiotics: combating the antibiotic resistance crisis",
    authors: "Solomon, A. P., Vasudevan, S., Swamy, S. S., Kaur, G., Balamurugan, P.",
    publisher: "ACS",
    year: 2018,
    link: ""
  },
  {
    type: "Book chapter",
    title: "QSI & antibiotics: combating the antibiotic resistance crisis",
    authors: "Solomon, A. P., Vasudevan, S., Swamy, S. S., Kaur, G., Balamurugan, P.",
    publisher: "Springer Nature",
    year: 2018,
    link: ""
  },
  {
    type: "Book chapter",
    title: "<em>Vibrio cholerae</em> biofilm & virulence gene expression: a perception towards QS",
    authors: "Solomon, A. P., Naganathan, S., Shrivatsava, S., Thomas, S.",
    publisher: "Nova",
    year: 2011,
    link: ""
  },
  {
    type: "Book chapter",
    title: "Quorum quenching: imminent targets in <em>Vibrio cholerae</em>",
    authors: "Solomon, A. P., Ravichandiran, V. K., Arya, R., Thomas, S.",
    publisher: "Nova",
    year: 2011,
    link: ""
  }
];

/* ---------------------------------------------------------------------
   PATENTS: each block is one patent card.
   number     Application or publication number, as in the CV.
   title      Title of the invention.
   inventors  Inventors / applicants, as in the CV.
   filed      Filing date as YYYY-MM-DD (the cards are sorted by this date).
   status     "Granted" or "Published". Applications that are only filed
              (not yet published) are not shown on the website.
   note       Extra line, e.g. PCT number or national phase (optional).
   --------------------------------------------------------------------- */
QSL.patents = [
  {
    number: "202641090863",
    title: "An Antimicrobial Catheter",
    inventors: "Shobana Rajaramon, Adline Princy Solomon, Devarajan Suresh, Arlin Jose Amali",
    filed: "2026-07-27",
    status: "Published",
    note: ""
  },
  {
    number: "202641094783A",
    title: "A Synergistic Antimicrobial Combination for <em>Vibrio cholerae</em> Infections — Vibriocid",
    inventors: "Anusree Sajeevan, Adline Princy Solomon",
    filed: "2026-08-05",
    status: "Published",
    note: ""
  },
  {
    number: "202641094782",
    title: "A Fluorescent Compound and Method of Synthesis",
    inventors: "Anusree Sajeevan, Harini B, Akalya K, Aparna, Rajalekshmi, Adline Princy Solomon, Rambabu Dandela",
    filed: "2026-08-05",
    status: "Published",
    note: ""
  },
  {
    number: "202541125090",
    title: "Synergistic Antimicrobial Combination for <em>Vibrio cholerae</em> Infections",
    inventors: "Anusree Sajeevan, Adline Princy Solomon, Vignesh Balaraman, Rajesh B. R. D.",
    filed: "2025-12-11",
    status: "Published",
    note: ""
  },
  {
    number: "202641022545",
    title: "A Palladium(II) Metal Complex for Antibacterial and Antivirulent Applications and Method of Synthesis Thereof",
    inventors: "Shobana Rajaramon, Tarunkarthick Subramani, Adline Princy Solomon, Sivaprakash Selvam, Devarajan Suresh, Arlin Jose Amali",
    filed: "2026-02-25",
    status: "Published",
    note: ""
  },
  {
    number: "IN202441032754",
    title: "Palladium(II) Metal Complex and a Method of Synthesis Thereof",
    inventors: "Rajaramon, S., Devarajan, S., Amali, A. J., Solomon, A. P.",
    filed: "2024-04-25",
    status: "Granted",
    note: ""
  },
  {
    number: "202541063945",
    title: "A Formulation for Vaginal Candidiasis",
    inventors: "Adline Princy Solomon, Helma David, Sahana Vasudevan, Ramya Devi D, Vedha Hari B",
    filed: "2025-07-04",
    status: "Published",
    note: ""
  },
  {
    number: "WO2023067625",
    title: "Antifungal Compound, Composition and Uses Thereof",
    inventors: "Neelakantan, P., Solomon, A. P., Shanmugam, K. (Applicants: SASTRA Deemed University, Versitech Limited)",
    filed: "2022-10-19",
    status: "Published",
    note: "International (PCT) application PCT/IN2022/050932, published 27 Apr 2023. National phase: India (2024), China (2024), USA (2025)."
  }
];

/* ---------------------------------------------------------------------
   HONOURS AND AWARDS received by Prof. Solomon (newest first).
   Shown in chapter 05 (Principal investigator), under her details.
   year     Year, or a range such as "2007–2008".
   title    Name of the honour.
   by       Awarding agency.
   note     Extra detail (optional).
   --------------------------------------------------------------------- */
QSL.awards = [
  {
    year: "2018",
    title: "Japan–Asia Youth Exchange Program in Science (SAKURA Exchange Program in Science)",
    by: "Japan–Asia Youth Exchange Program in Science",
    note: "Completed the programme held from 10 to 19 January 2018."
  },
  {
    year: "2008",
    title: "DST–Young Scientist Award",
    by: "Indian Academy of Sciences",
    note: ""
  },
  {
    year: "2007–2008",
    title: "NASA–NASI Summer Research Fellowship",
    by: "Indian Academy of Sciences",
    note: "Recipient for two consecutive years."
  },
  {
    year: "2003",
    title: "Sapphire Award",
    by: "SASTRA University",
    note: "Recognition for the highest number of publications."
  },
  {
    year: "2000",
    title: "Young Scientist Award",
    by: "Indian Society of Life Sciences",
    note: ""
  }
];
