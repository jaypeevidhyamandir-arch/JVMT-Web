/* =====================================================================
   SCHOOL SETTINGS — edit this one file to update the whole website.
   Anything left as "" (empty) is hidden automatically on the page.
   ===================================================================== */

const SCHOOL = {
  name: "Jaypee Vidya Mandir",
  campus: "Tomri",
  shortName: "JVM",
  motto: "Learn · Lead · Serve",               // REPLACE with the school's official motto
  board: "Affiliated to CBSE, New Delhi",
  affiliationNo: "2132462",                     // From CBSE SARAS — please verify
  schoolCode: "",                               // e.g. "12345"
  classes: "",                                  // e.g. "Nursery to Class XII"

  address: "Village Tomri, P.O. Behira, Bulandshahr, Uttar Pradesh – 203407",
  phone: "",                                    // e.g. "+91 98765 43210"
  phone2: "",
  email: "",                                    // e.g. "info@jvmtomri.edu.in"
  /* Admission enquiry form → Google Sheet.
     Paste the Web app URL from Apps Script here (see SETUP-GOOGLE-SHEET.md).
     It looks like: https://script.google.com/macros/s/XXXXXXXX/exec */
  enquiryUrl: "",

  officeHours:"Monday – Saturday, 8:00 AM – 2:00 PM",   // REPLACE if different
  mapQuery: "Jaypee Vidya Mandir Tomri Bulandshahr",

  social: {                                     // leave "" to hide an icon
    facebook: "",
    instagram: "",
    youtube: ""
  },

  principal: {
    name: "",                                   // e.g. "Mrs. A. Sharma"
    qualification: "",                          // e.g. "M.Sc., B.Ed."
    photo: "assets/principal.jpg",              // put the photo here
    message: [
      "Education at our school is a partnership between teachers, parents and students. Our aim is to help every child grow in knowledge, confidence and character — and to discover the joy of learning.",
      "We encourage curiosity, discipline and kindness in equal measure, so that our students leave us ready not only for examinations, but for life."
    ]
  },

  /* Hero background photo (optional). Leave "" to use the illustration. */
  heroImage: "",                                // e.g. "assets/hero.jpg"

  /* Key numbers. Fill in real figures; the strip stays hidden while empty. */
  stats: [
    { icon: "fa-user-graduate",   value: "", label: "Students" },
    { icon: "fa-chalkboard-user", value: "", label: "Teachers" },
    { icon: "fa-door-open",       value: "", label: "Classrooms" },
    { icon: "fa-calendar-check",  value: "", label: "Years of Service" }
  ],

  /* Notice board — newest first. Replace these samples with real notices. */
  notices: [
    { date: "2026-12-01", title: "Admissions open for the new academic session", tag: "Admissions", link: "#admissions" },
    { date: "2026-11-20", title: "Parent–Teacher Meeting schedule for all classes", tag: "PTM", link: "" },
    { date: "2026-11-10", title: "Winter uniform to be worn from 15 November", tag: "General", link: "" },
    { date: "2026-11-01", title: "Half-yearly examination results declared", tag: "Exams", link: "" }
  ],

  /* Upcoming events */
  events: [
    { date: "2026-12-20", title: "Annual Sports Day", place: "School Ground" },
    { date: "2027-01-26", title: "Republic Day Celebration", place: "School Assembly Area" },
    { date: "2027-02-10", title: "Science & Art Exhibition", place: "School Campus" }
  ],

  /* Gallery — put photos in assets/gallery/ with these file names.
     Missing photos show a neat placeholder until you add them. */
  gallery: [
    { src: "assets/gallery/1.jpg", caption: "Morning Assembly",   category: "campus" },
    { src: "assets/gallery/2.jpg", caption: "Science Laboratory", category: "academics" },
    { src: "assets/gallery/3.jpg", caption: "Annual Sports Day",  category: "sports" },
    { src: "assets/gallery/4.jpg", caption: "Cultural Programme", category: "events" },
    { src: "assets/gallery/5.jpg", caption: "Smart Classroom",    category: "academics" },
    { src: "assets/gallery/6.jpg", caption: "Independence Day",   category: "events" },
    { src: "assets/gallery/7.jpg", caption: "School Library",     category: "campus" },
    { src: "assets/gallery/8.jpg", caption: "Inter-House Match",  category: "sports" }
  ],

  /* CBSE Mandatory Public Disclosure — add a link (PDF path or URL) to each. */
  disclosure: [
    { title: "Affiliation / Upgradation Letter",            link: "" },
    { title: "Society / Trust Registration Certificate",    link: "" },
    { title: "No Objection Certificate (NOC)",              link: "" },
    { title: "Recognition Certificate under RTE Act",       link: "" },
    { title: "Building Safety Certificate",                 link: "" },
    { title: "Fire Safety Certificate",                     link: "" },
    { title: "Self-Certification by School",                link: "" },
    { title: "Water, Health & Sanitation Certificates",     link: "" },
    { title: "Fee Structure",                               link: "" },
    { title: "Annual Academic Calendar",                    link: "" },
    { title: "School Management Committee (SMC)",           link: "" },
    { title: "Parent Teacher Association (PTA)",            link: "" },
    { title: "Last Three Years' Board Results",             link: "" }
  ]
};
