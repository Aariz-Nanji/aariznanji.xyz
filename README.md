# aariznanji.xyz

Personal site. Plain static files, no build step. Pushes to `main` deploy to
production on Vercel (project `aariznanji-xyz`).

The site itself is not built yet, so `/` has no page and returns 404.

## /preview (temporary)

A private section for looking at work in progress from any device.

| Path | What it is |
|---|---|
| `/preview/` | Hub with links to the pages below |
| `/preview/designs/` | Viewer for artboards exported from the Paper file |
| `/preview/motion/` | The motion lab: the ten approved motions |
| `/preview/animation-test/` | Smooth-scroll trial: a copy of `preview/site/` code with a mode switcher (`proto-config.js`, `smooth-scroll.js`). Uses the images in `preview/site/assets/`. Not part of the site; goes with the rest of `preview/` |
| `/preview/3d-test/` | 3D phone trial: one pinned stage where the scroll turns a CSS 3D phone through Murmur (its own `3d.css`, `3d.js` for the page around it). The tour itself is the site's `preview/site/tour.css` and `tour.js`, plus `site.css` and the images in `preview/site/assets/`. Not part of the site; goes with the rest of `preview/` |
| `/preview/site/` | The v3 landing page, built with its motions. Self-contained (relative paths only): launching it is moving the contents of `preview/site/` to the repo root |

To update the designs, export the artboards from Paper as PNG and save them as
`preview/designs/img/desktop.png`, `mobile.png` and `motion-notes.png`. A tab
with no image shows "Designs are being updated".

### How it is protected

- `middleware.js` asks for a username and password (HTTP Basic Auth) on every
  path under `/preview`. The username is `aariz`. The password is the
  `PREVIEW_PASSWORD` environment variable on the Vercel project; it is not in
  this repo. If the variable is missing, `/preview` returns 503 instead of
  opening up.
- `vercel.json` adds `X-Robots-Tag: noindex` and `Cache-Control: no-store` to
  everything under `/preview`, and `robots.txt` disallows it.

To change the password: `vercel env rm PREVIEW_PASSWORD production`, then
`vercel env add PREVIEW_PASSWORD production`, then redeploy.

### Delete before launch

Remove all of these together:

1. the `preview/` folder (move `preview/site/` to the root first; `preview/animation-test/` and `preview/3d-test/` are trials and are deleted with the rest)
2. `middleware.js`
3. the two `/preview` entries in `vercel.json`
4. the `Disallow: /preview/` line in `robots.txt`
5. the `PREVIEW_PASSWORD` environment variable on Vercel

## Preview locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000/preview/. The password gate only runs on
Vercel, not on the local server.

## The site (currently in `preview/site/`)

- `index.html`, `site.css`, `site.js`, `assets/`. No build step, no libraries.
- Content comes from the personal-website brief and the v3 Paper artboards; tokens in `site.css` use the Paper file's names.
- Booking link: set `BOOKING_URL` at the top of `site.js`. The "Book a call" button stays hidden while it is empty.
- Murmur demos: the centre phone and the Mac window are clickable prototypes. Each screen is a screenshot exported from the "Murmur — Redesign" Paper file (`assets/demo-*.webp`, `assets/mac-*.webp`) with real buttons laid over the controls drawn on it. The screens, where each button goes and its box live in `PHONE` and `MAC` in `site.js`. Add `?debug` to the address to see the boxes. The pause on scroll is plain `position: sticky` in `site.css` (`.demo-hold`, `.demo-pin`); the one-time "Try me" label is `NUDGE` in `site.js`.
