# Connect the Admission Enquiry form to Google Sheets

This takes about 5 minutes. Use the **school's Google account**, so enquiries belong to the school and not to one person.

## 1. Create the Sheet
1. Go to https://sheets.google.com and create a blank spreadsheet.
2. Name it **JVM Tomri – Admission Enquiries**.

## 2. Add the script
1. In the Sheet, open **Extensions → Apps Script**.
2. Delete everything in the editor, then paste in the whole of [`google-apps-script/Code.gs`](google-apps-script/Code.gs).
3. Optional: to get an email for every enquiry, set the line
   `const NOTIFY_EMAIL = "";` to the school email, for example `"admissions@school.in"`.
4. Click **Save** (💾).

## 3. Deploy it as a Web app
1. Click **Deploy → New deployment**.
2. Click the ⚙️ next to "Select type" and choose **Web app**.
3. Set:
   - **Description:** Enquiry form
   - **Execute as:** **Me**
   - **Who has access:** **Anyone**. This lets the website send to it; it does *not* let anyone read your Sheet.
4. Click **Deploy**, then **Authorize access**, and choose the school account.
   Google will warn "Google hasn't verified this app". Click **Advanced → Go to … (unsafe)**. This is normal for your own scripts.
5. Copy the **Web app URL**. It ends in `/exec`.

To check it works, open that URL in a browser. You should see:
`{"ok":true,"message":"Enquiry form endpoint is running."}`

## 4. Connect the website
In `js/config.js`, paste the URL:
```js
enquiryUrl: "https://script.google.com/macros/s/XXXXXXXX/exec",
```
Save, then commit and push the change.

## 5. Test
Fill in the form on the website. A new tab named **Enquiries** appears in the Sheet with the entry. Staff can use the **Status** column (New → Called → Visited → Admitted) to track follow-up.

## Notes
- **If you change Code.gs later:** go to **Deploy → Manage deployments → ✏️ Edit**, set Version to **New version**, and click Deploy. The URL stays the same.
- **Spam:** a hidden "website" field catches most bots, and their submissions are ignored.
- **Privacy:** parents' phone numbers are personal data. Share the Sheet only with admission staff.
