# Jaypee Vidya Mandir, Tomri — School Website

A one-page, mobile-friendly school website. Plain HTML, CSS and JavaScript, so there's no build step and any web host works.

## Files
```
index.html        the page
css/style.css     design (theme colours are at the top, under :root)
js/config.js      ALL school details: edit this file to update the site
js/main.js        behaviour (menu, gallery, notices, form)
assets/           logo, photos
```

## How to update content
Open `js/config.js`. You can change:
- **School details**: phone, email, school code, classes, principal's name and message
- **Notices**: add a new line at the top of `notices` (date format `YYYY-MM-DD`). Notices from the last 14 days get a red "New" badge automatically.
- **Events**: past events disappear on their own.
- **Key numbers (stats)**: fill in `value` and the strip appears.
- **CBSE disclosure**: put each PDF in `assets/docs/` and set `link: "assets/docs/fee-structure.pdf"`.

Any field left `""` is hidden automatically, so nothing shows as blank.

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
