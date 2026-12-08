/**
 * Jaypee Vidya Mandir, Tomri — Admission Enquiry → Google Sheet
 *
 * Paste this whole file into Extensions → Apps Script of the school's
 * Google Sheet, then deploy it as a Web app (see SETUP-GOOGLE-SHEET.md).
 */

// ===== SETTINGS =====
const SHEET_NAME   = "Enquiries";                // tab name (created automatically)
const NOTIFY_EMAIL = "";                         // e.g. "admissions@school.in" — leave "" for no email alert
const SCHOOL_NAME  = "Jaypee Vidya Mandir, Tomri";
// ====================

const HEADERS = ["Date & Time", "Parent's Name", "Phone", "Child's Name", "Class", "Message", "Status"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const p = (e && e.parameter) || {};

    // Spam trap: real visitors never fill the hidden "website" field
    if (p.website) return json({ ok: true });

    const parent = clean(p.parent, 100);
    const phone  = clean(p.phone, 20);
    const child  = clean(p.child, 100);
    const klass  = clean(p.class, 30);
    const msg    = clean(p.message, 1000);

    if (!parent || !child || !klass || !/^[0-9+\s-]{10,15}$/.test(phone)) {
      return json({ ok: false, error: "Please fill in all required fields correctly." });
    }

    const sheet = getSheet();
    sheet.appendRow([new Date(), safe(parent), safe(phone), safe(child), safe(klass), safe(msg), "New"]);

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        subject: `New admission enquiry — ${child} (${klass})`,
        body: `A new admission enquiry was received on the ${SCHOOL_NAME} website.\n\n` +
              `Parent's name: ${parent}\nPhone: ${phone}\nChild's name: ${child}\nClass: ${klass}\n` +
              `Message: ${msg || "—"}\n\nAll enquiries: ${SpreadsheetApp.getActiveSpreadsheet().getUrl()}`
      });
    }
    return json({ ok: true });
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: "Could not save the enquiry. Please try again or call the school." });
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

// Opening the Web app URL in a browser shows this — handy to check it works.
function doGet() {
  return json({ ok: true, message: "Enquiry form endpoint is running." });
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#0f3d7a").setFontColor("#ffffff");
    sheet.setFrozenRows(1);
    sheet.setColumnWidths(1, HEADERS.length, 170);
    sheet.setColumnWidth(6, 320);
    sheet.getRange("A:A").setNumberFormat("dd mmm yyyy, hh:mm am/pm");
    // Status dropdown so staff can track follow-up
    const rule = SpreadsheetApp.newDataValidation().requireValueInList(["New", "Called", "Visited", "Admitted", "Not interested"], true).build();
    sheet.getRange(2, 7, 1000, 1).setDataValidation(rule);
  }
  return sheet;
}

function clean(v, max) {
  return String(v || "").replace(/\s+/g, " ").trim().slice(0, max);
}

// Stop text such as "=HYPERLINK(...)" being treated as a spreadsheet formula
function safe(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
