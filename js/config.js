/* =====================================================================
   SCHOOL SETTINGS — edit this one file to update the whole website.
   Anything left as "" (empty) is hidden automatically on the page.
   Details below are taken from the school's official website
   (jaypeeschools-jvmtomri.edu.in) — keep them in step with it.
   ===================================================================== */

const OFFICIAL = "https://jaypeeschools-jvmtomri.edu.in/downloads/";   // school's existing document folder

const SCHOOL = {
  name: "Jaypee Vidya Mandir",
  campus: "Tomri",
  shortName: "JVM",
  motto: "विनय कौशलाभिव्यक्तिः",                 // the motto on the school crest
  board: "Affiliated to CBSE, New Delhi",
  affiliationNo: "2132462",
  schoolCode: "61002",
  classes: "Nursery, KG to Class XII",
  established: "2011",

  address: "Village Tomri, P.O. Behira, Distt. Bulandshahr, Uttar Pradesh – 203407",
  phone: "+91 95683 68060",
  phone2: "",
  email: "principal.jvmtomri@gmail.com",
  /* Admission enquiry form → Google Sheet.
     Paste the Web app URL from Apps Script here (see SETUP-GOOGLE-SHEET.md).
     It looks like: https://script.google.com/macros/s/XXXXXXXX/exec */
  enquiryUrl: "",

  officeHours: "Monday – Saturday, 8:00 AM – 3:00 PM",
  timings: "Summer: 8:00 AM – 2:00 PM · Winter: 8:30 AM – 2:30 PM",
  mapQuery: "Jaypee Vidya Mandir Tomri Bulandshahr",

  social: {                                     // leave "" to hide an icon
    facebook: "",
    instagram: "",
    youtube: ""
  },

  principal: {
    name: "Mrs. Sunita Singh",
    qualification: "M.A. (History), B.Ed.",
    photo: "assets/principal.jpg",
    message: [
      "Dear Parents, a good education gives every learner the abilities they need to build a secure livelihood and to contribute to a peaceful, democratic society. At Jaypee Vidya Mandir, Tomri we aim to create a supportive and inclusive environment where every student is encouraged to discover their potential and give their personal best in all walks of life.",
      "I feel honoured to lead a school where every member is a learner and every day is a new opportunity to learn. We follow the CBSE curriculum with a focus on collaborative, competency-based learning, and we encourage every child to take part in our wide range of co-curricular activities — while caring for the well-being and happiness of each and every student."
    ]
  },

  /* Cover photos at the top of the page. They fade from one to the next.
     Leave the list empty to show the illustration instead. */
  heroImages: [
    "assets/hero/1.jpg",
    "assets/hero/2.jpg",
    "assets/hero/3.jpg",
    "assets/hero/4.jpg",
    "assets/hero/5.jpg",
    "assets/hero/6.jpg"
  ],
  heroInterval: 5,

  /* Photos in the About section. They fade at the same speed as the cover. */
  aboutImages: [
    "assets/hero/1.jpg",
    "assets/hero/2.jpg",
    "assets/hero/4.jpg"
  ],                              // seconds each photo stays on screen

  /* Key numbers (from the school's Mandatory Public Disclosure). */
  stats: [
    { icon: "fa-user-graduate",   value: "500+", label: "Students" },
    { icon: "fa-chalkboard-user", value: "26",   label: "Teachers" },
    { icon: "fa-tree",            value: "4.6",  label: "Acre Green Campus" },
    { icon: "fa-trophy",          value: "100%", label: "Class X Results (2025)" }
  ],

  /* Notice board — newest first. Leave date "" if there isn't one.
     Links point to the documents on the school's official website. */
  notices: [
    { date: "", title: "Admission registration for the new session starts in December", tag: "Admissions", link: "#admissions" },
    { date: "", title: "Admission Form (PDF)", tag: "Admissions", link: OFFICIAL + "adm.pdf" },
    { date: "", title: "Fee Structure", tag: "Fees", link: OFFICIAL + "FEE%20STRUCTURE%202024_25.pdf" },
    { date: "", title: "Academic Calendar", tag: "Academics", link: OFFICIAL + "ACADEMIC%20CALENDAR%202025_2026.pdf" },
    { date: "", title: "Vacancies: PGT / TGT / PRT posts (2025-26)", tag: "Careers", link: OFFICIAL + "jobs.pdf" },
    { date: "", title: "Declaration and List of Books", tag: "Academics", link: OFFICIAL + "DeclarationForBook2022-23.pdf" },
    { date: "", title: "Class-wise number of students", tag: "General", link: OFFICIAL + "class%20wise%20students.pdf" },
    { date: "", title: "Annual Report", tag: "General", link: OFFICIAL + "ar.jpg" }
  ],

  /* Upcoming events — add real dates as they are announced. */
  events: [
    { date: "2027-01-26", title: "Republic Day Celebration", place: "School Campus" }
  ],

  /* Gallery — photos from the school's official website, in assets/gallery/ */
  gallery: [
    { src: "assets/gallery/1.jpg",  caption: "Our School Building",            category: "campus" },
    { src: "assets/gallery/2.jpg",  caption: "Computer Lab",                   category: "academics" },
    { src: "assets/gallery/3.jpg",  caption: "Sports Day Winners",             category: "sports" },
    { src: "assets/gallery/4.jpg",  caption: "Cultural Programme",             category: "events" },
    { src: "assets/gallery/5.jpg",  caption: "Investiture Ceremony",           category: "events" },
    { src: "assets/gallery/6.jpg",  caption: "Primary Classroom",              category: "academics" },
    { src: "assets/gallery/7.jpg",  caption: "Inter-House Chess Competition",  category: "sports" },
    { src: "assets/gallery/8.jpg",  caption: "Independence Day",               category: "events" },
    { src: "assets/gallery/9.jpg",  caption: "Inter-House Folk Dance",         category: "events" },
    { src: "assets/gallery/10.jpg", caption: "Art Competition",                category: "academics" },
    { src: "assets/gallery/11.jpg", caption: "Inter-House Football Tournament", category: "sports" },
    { src: "assets/gallery/12.jpg", caption: "Yoga Day",                       category: "sports" },
    { src: "assets/gallery/13.jpg", caption: "Scouts & Guides",                category: "events" },
    { src: "assets/gallery/14.jpg", caption: "Kindergarten Activity Room",     category: "academics" },
    { src: "assets/gallery/15.jpg", caption: "Inter-House Carrom",             category: "sports" },
    { src: "assets/gallery/16.jpg", caption: "Folk Dance Competition Winners", category: "events" },
    { src: "assets/gallery/17.jpg", caption: "Our Teachers",                   category: "campus" },
    { src: "assets/gallery/18.jpg", caption: "Art & Craft",                    category: "academics" },
    { src: "assets/gallery/19.jpg", caption: "Republic Day",                   category: "events" },
    { src: "assets/gallery/20.jpg", caption: "Basketball Court",               category: "campus" }
  ],

  /* CBSE board results (from the Mandatory Public Disclosure). */
  results: {
    "Class X": [
      { year: "2024-25", appeared: 31, passed: 31, percent: "100%" },
      { year: "2023-24", appeared: 30, passed: 30, percent: "100%" },
      { year: "2022-23", appeared: 24, passed: 24, percent: "100%" }
    ],
    "Class XII": [
      { year: "2024-25", appeared: 36, passed: 36, percent: "100%" },
      { year: "2023-24", appeared: 48, passed: 47, percent: "97.12%" },
      { year: "2022-23", appeared: 41, passed: 39, percent: "95.12%" }
    ]
  },

  /* CBSE Mandatory Public Disclosure — documents on the school's official website. */
  disclosure: [
    { title: "Copy of Affiliation Letter",                     link: OFFICIAL + "downloads/Extension%20of%20Affiliation.pdf" },
    { title: "Copy of Trust Registration",                     link: OFFICIAL + "downloads/Kamla%20Sharma%20Trust_Renewal%20Registration.pdf" },
    { title: "Copy of No Objection Certificate (NOC)",         link: OFFICIAL + "downloads/Manyta_Papers.pdf" },
    { title: "Upgradation to Senior Secondary",                link: OFFICIAL + "upgradation%20to%20senior%20secondary.pdf" },
    { title: "Copy of Recognition Certificate",                link: OFFICIAL + "recognition.pdf" },
    { title: "Building Safety Certificate (as per NBC)",       link: OFFICIAL + "buildingcertificate.pdf" },
    { title: "Fire Safety Certificate",                        link: OFFICIAL + "Fire%20Safety%20Certificate.jpeg" },
    { title: "DEO Certificate",                                link: OFFICIAL + "DIOS.pdf" },
    { title: "Water, Health & Sanitation Certificate",         link: OFFICIAL + "Safe%20Drinking%20and%20Sanitary%20Condition%20Certificate.jpeg" },
    { title: "Extension of Affiliation",                       link: OFFICIAL + "Extension%20of%20Affiliation1.pdf" },
    { title: "Land Certificate",                               link: OFFICIAL + "Land_Certificate_JVM_Tomri.pdf" },
    { title: "Affidavit by Principal",                         link: OFFICIAL + "Affidavit%20By%20Principal.pdf" },
    { title: "No Aid Grant Certificate",                       link: OFFICIAL + "No%20Aid%20Grant%20Certificate.pdf" },
    { title: "No Relation Certificate",                        link: OFFICIAL + "No%20Relation%20Certificate.pdf" },
    { title: "Fee Structure of the School",                    link: OFFICIAL + "fee.pdf" },
    { title: "Annual Academic Calendar",                       link: OFFICIAL + "AC22.pdf" },
    { title: "School Management Committee (SMC)",              link: OFFICIAL + "downloads/SMC.pdf" },
    { title: "Parents Teachers Association (PTA) Members",     link: OFFICIAL + "PTA.pdf" },
    { title: "Last Three Years' Board Examination Results",    link: OFFICIAL + "RESULT.jpg" }
  ]
};
