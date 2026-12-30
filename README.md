# Jaypee Vidya Mandir, Tomri — School Website

A one-page, mobile-friendly school website. Plain HTML, CSS and JavaScript, so there's no build step and any web host works.

## Files
```
index.html        the page
css/style.css     design (theme colours are at the top, under :root)
js/config.js      starting content, used until the first Publish and as a backup
js/content.js     loads the content saved by the admin panel
admin/api.php     login, saving and uploads (PHP)
admin/            admin panel, opened at /admin/
js/main.js        behaviour (menu, gallery, notices, form)
assets/           logo, photos
```

## How to update content
Open **`/admin/`** on the website and sign in with the username and password.
You can change notices, events, gallery, teachers, cover photos, the principal's message, contact details, results and the CBSE disclosure, and upload photos and PDFs. **Publish** makes the change live at once.

The panel needs PHP hosting. First-time setup, password reset and undo: see [SETUP-ADMIN.md](SETUP-ADMIN.md).

`js/config.js` holds the starting content. After the first Publish, the website uses `data/content.json` instead, and editing `js/config.js` no longer changes the live website.

## Photos to add
| File | Used for |
|---|---|
| `assets/logo.png` or `logo.svg` | Official school logo. The current crest is a placeholder; replace it. |
| `assets/about.jpg` | About section (landscape) |
| `assets/principal.jpg` | Principal's photo (portrait) |
| `assets/gallery/1.jpg` … `8.jpg` | Gallery (captions are set in config.js) |
| `assets/hero/1.jpg` … `6.jpg` | Cover slideshow photos, listed in `heroImages` in `js/config.js` (`heroInterval` = seconds per photo) |

Until a photo is added, a neat placeholder is shown instead.

## Verify before publishing
- Affiliation No. **2132462** and the address were taken from the CBSE SARAS listing. Please confirm them.
- The motto "Learn · Lead · Serve", office hours, and the sample notices and events are placeholders.
- The enquiry form saves to a Google Sheet once `enquiryUrl` is set in config.js. See [SETUP-GOOGLE-SHEET.md](SETUP-GOOGLE-SHEET.md). Until then, it falls back to opening the parent's email app (if `email` is set).

## Preview locally
Double-click `index.html`, or run `python -m http.server` in this folder and open http://localhost:8000.
