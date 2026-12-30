# Jaypee Vidya Mandir, Tomri — School Website

A one-page, mobile-friendly school website. Plain HTML, CSS and JavaScript, so there's no build step and any web host works.

## Files
```
index.html        the page
css/style.css     design (theme colours are at the top, under :root)
js/config.js      ALL school details (written by the admin panel)
admin/            admin panel, opened at /admin/
js/main.js        behaviour (menu, gallery, notices, form)
assets/           logo, photos
```

## How to update content
Open **`/admin/`** on the website (for example https://jvmt-web.onrender.com/admin/) and sign in with an access key.
You can change notices, events, gallery, teachers, cover photos, the principal's message, contact details, results and the CBSE disclosure, and upload photos and PDFs. **Publish** saves everything to GitHub as one commit, and the host then updates the site.

**Access key:** a GitHub fine-grained token made with the account that owns this repository, limited to this repository, with *Contents: Read and write*. The sign-in page lists the steps. Never put the key in this repository.

If you change `REPO` or `BRANCH` (for example after moving the repository), update them at the top of `admin/admin.js`.

`js/config.js` can still be edited by hand, but it must stay valid JSON after `const SCHOOL =` (double quotes, no comments inside, no comma after the last item), because the admin panel reads and rewrites it.

Photos and files removed in the admin panel are deleted from the site, but can be recovered from the repository's history.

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
