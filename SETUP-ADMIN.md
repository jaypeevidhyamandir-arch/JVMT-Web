# Admin panel

Staff click the small lock next to the copyright line at the bottom of the website (or open `/admin/`), enter the username and password, edit, and press **Publish**. The website shows it on the next refresh.

It needs hosting with **PHP 7.3 or newer** (normal cPanel hosting). It cannot run on Render's static hosting, GitHub Pages or by double-clicking the file.

## First time
1. Upload `website.zip` to `public_html` and extract it there.
2. Straight away, open `/admin/`. It asks for the **setup code**, which is the second line of `admin/private/setup-code.php`.
3. Choose the username and password. From then on only these are asked.

## Later
- **Change the password:** press **Password** in the admin panel. Other devices are signed out.
- **Forgot the password:** in cPanel File Manager, delete `admin/private/account.php`, then open `/admin/` and use the setup code again. The content stays.
- **Undo a published mistake:** the last 60 versions are in `admin/private/history/`. Each file's second line is a full copy of `data/content.json`. Photos and PDFs removed in a later version do not come back.
- **Back up:** download `data`, `uploads` and `admin/private`.
- **Uploading a new version of the website:** never delete or replace `data`, `uploads` or `admin/private`.
- **Large PDFs refused:** in cPanel, open *MultiPHP INI Editor* and raise `upload_max_filesize` and `post_max_size`.
