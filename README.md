# aariznanji.xyz

Personal site, live at https://aariznanji.xyz. Plain static files, no build
step, no libraries. Pushes to `main` deploy to production on Vercel (project
`aariznanji-xyz`).

## Files

- `index.html`, `site.css`, `site.js`: the page, its styles and its motion.
- `tour.css`, `tour.js`: the Murmur tour, one pinned stage where the scroll turns a CSS 3D phone through the app.
- `murmur-app.js`, `murmur-mac.js`: the clickable phone and Mac demos.
- `assets/`: images, the favicon and the share image (`og.png`, a screenshot of the hero).
- `vercel.json`: caching and a redirect from the old `/preview/site/` address.

Content comes from the personal-website brief and the v3 Paper artboards;
tokens in `site.css` use the Paper file's names.

## Changing things

- **Cache-busting:** `index.html` loads CSS and JS with `?v=rNN`, and those
  responses are cached for a year. Bump the number in `index.html` whenever a
  CSS or JS file changes.
- **Booking link:** set `BOOKING_URL` at the top of `site.js`. The "Book a
  call" button stays hidden while it is empty.
- **Scroll pacing:** `SLOW_SCROLL` at the top of `site.js` turns the wheel
  speed cap and the "Slow down" label off.
- **Demo hotspots:** add `?debug` to the address to see the boxes.

## Run locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000/.

## History

The site was built behind a password at `/preview`. That section (hub, design
viewer, motion lab, animation and 3D trials) and its `middleware.js` gate were
removed at launch. The tag `pre-launch` is the last commit that has them. The
`PREVIEW_PASSWORD` environment variable on Vercel is no longer used.
