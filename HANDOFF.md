# Handoff: aariznanji.xyz

Written 2026-12-10 for the next agent. The previous work was done from an Orca
project that the owner is deleting; this file carries over what lived only in
that session and its memory folder. Not served publicly (see `.vercelignore`).

## What this is

Aariz Nanji's personal site, used for hackathon applications and similar. It is
**live and public** at https://aariznanji.xyz/ (launched 2026-12-08). One page,
plain static files, no build step, no libraries.

- **Repo:** GitHub, private, `Aariz-Nanji/aariznanji.xyz`. Everything is on `main`.
- **Hosting:** Vercel Hobby, project `aariznanji-xyz`, team `aariz-2230s-projects`
  (account `aariz-2230`). Git-linked: a push to `main` deploys to production.
  An older Vercel project `aariz-nanji` exists and was left alone.
- **DNS:** Cloudflare (domain bought there). Apex is primary; `www` redirects (308) to apex.
- **Commits:** use the owner's GitHub no-reply address as author (their Gmail must
  not appear in commit history).
- **Every change is public the moment it is pushed.** There is no test section
  any more. If a trial is needed, build a protected section again (see
  `pre-launch` below for the old password gate) or ask the owner.

## Deploys and caching

- `index.html` revalidates on every load.
- CSS and JS are loaded with `?v=rNN` and cached for a year (`immutable`).
  **Bump the number in `index.html` on every CSS or JS change.** Currently `r22`.
- Images under `/assets/` are cached for a day.
- Incident: during one deploy a browser cached the *old* script under the *new*
  `?v=` address (it loaded while the deploy was switching). Fixed by bumping
  again. It can recur; shortening the JS/CSS cache lifetime would prevent it.
  The owner has not decided.

## File map

| File | What it is |
|---|---|
| `index.html` | The page. Head script sets the theme before paint. |
| `site.css` | All styles except the tour. Tokens in `:root` use the Paper file's names; durations are `--dur-*`. |
| `site.js` | Reveals, nav (scroll-spy + mobile menu), theme toggle, phone and Mac demo wiring, side-phone loops. |
| `tour.css`, `tour.js` | The 3D phone scroll tour (CSS 3D, no library). |
| `murmur-app.js` | The clickable phone demo (HTML-rebuilt screens plus image screens with hotspots). |
| `murmur-mac.js` | The clickable Mac window demo (live at 1024px and up, still image below). |
| `assets/` | Images, favicon, share image `og.png` (a screenshot of the hero). |
| `vercel.json` | Cache headers, security headers, redirect from the old `/preview/site/`. |
| `robots.txt` | `Allow: /`. |
| `design-source/murmur/` | Original exports from the owner's Murmur design file (icon, screens). Not served. |

Tunables:

- `site.js` top: `BOOKING_URL` (empty, so "Book a call" is hidden), `MOTION`
  (reveal timings).
- `tour.js` top: `TUNE` (beat length, smoothing, tilt, zoom, size) and `PATH`
  (the camera stops).
- `?debug` on the address shows the demo hotspots.

Run locally: `python3 -m http.server 8000` in the repo root.

## Current state, feature by feature

- **Hero:** one headline, "Aariz Nanji, a grade 10 who builds with AI."
  (96px desktop, 40px phone), accent on "builds with AI."
- **Theme:** light and dark, toggle in the nav, `data-theme` on `<html>`,
  stored in localStorage, falls back to the system setting.
- **Reveals:** play once, staged (rule, heading, rows), one easing
  `cubic-bezier(.16,1,.3,1)`. Snap to finished when scrolled past.
- **Scrolling:** plain native scrolling across the whole site (the wheel
  governor, sticky Leadership/About holds, and "Slow down" pill were removed).
- **Murmur section order:** intro → 3D tour → three phones → the rest.
  - **3D tour:** pinned stage, scroll turns a CSS 3D phone (iPhone 18 Pro
    proportions from reviews, no logo) through seven captions and six screens.
    No full spin (the owner had it removed as "extra"). Stacked layout below
    900px; reduced motion gets flat screenshots.
  - **Middle phone:** fully clickable, with one quiet prompt in the caption bar
    underneath ("Interactive demo · Click/Tap Record, a lecture, or a folder.")
    and a "Show what’s clickable/tappable" toggle.
  - **Side phones:** self-playing loops (lock-screen recording, notes), 1.5s
    rest, paused off screen, with a "Pause previews" toggle. Whole phones,
    nothing cropped. Narrower Dynamic Island cutouts and unified 9:41 clocks
    across all three flat phones (dark-only; light-mode phone demos would need
    new artwork).
  - **Mac window:** clickable Library and note view, sidebar folders, search,
    Note/Transcript, traffic lights (live at 1024px and up, still image below).
- **Footer:** email (mailto) and wordmark reveal.

## How the owner wants to work (carried over from session memory)

**Work in subagents.** On 2026-12-02: "work in subagnets all the time only."
Then: "keep this main chat completely free and not doing anything else... all
the work is straight off sent to sub-agents. Take maybe like 20 seconds maximum
of you like explaining the task to the sub-agent... I want your chat, this chat
right here to always be free. So I could talk to you and like ask questions."
Hand work to background subagents quickly, don't wait on them, report when they
finish. On 2026-12-08 they also asked for one subagent per separate task.

**Paper before code (may have lapsed).** On 2026-12-02: "I would personally,
right now, at least for now, prefer you make the paper file, make the whole
landing page, make all the pages first. Then we could start pushing it." Since
then they have asked for code changes directly many times. For a new page or a
large redesign, ask which medium they want.

**Visual taste.** Three rounds of feedback on 2026-12-02:
- v1 (soft 5%-ink trays, almost no colour): "really nice, clean, and simple"
  but "a little bland"; "I don't really see lines or borders much". Their
  monitor shows whites strongly, so faint fills disappear.
- v2 (bordered tables, tinted headers, several colours): "too much personality.
  I don't like any of the boxes, it looks too playful, less serious... I'm
  looking for more clean, minimalist, but still has to have some personality."
- Friend's sites (launchvault.ca, fld-studio.vercel.app): good animation, but
  "too much going on".
- Reference they like for scroll and 3D: christinechan.ca.

Reading of that (the previous agent's interpretation): thin but clearly visible
rules instead of boxes or tints; one accent colour; personality from type,
layout, motion and a few details.

## Content rules

Source of facts: the owner's brief at `~/Downloads/personal-website-brief.md`
(on their machine, not in this repo). From it:

- "Use only the facts in this file. Don't invent numbers, clients, awards or quotes."
- Do not name the volunteer organisation. No phone number, home address or exact birth date.
- The owner asked for their email on the site (mailto and footer).

## Verification so far

Scripted checks and screenshots in WebKit (Safari's engine) only. **Not tested:**
Chrome, Firefox, a real touch device, a real trackpad's feel, the real
reduced-motion setting, a screen reader, link previews of the share image.
Nobody but the owner has watched the animations play, and they view over remote
desktop, which makes scrolling look choppier than it is.

## Paper (design files)

- **"Aariz - Design system"**: https://app.paper.design/file/01M8W22RBPNTGEQR9GFX9ZSTH3
  - Foundations and Components pages, each with a light artboard and a
    "· dark" copy beside it.
  - Landing page: Desktop 1440 and Mobile 390, "· v3" light and "· v3 dark"
    (v2 kept for history), plus Motion notes.
  - Tokens include `--color-stroke-rule`, a teal pigment pair
    (`#8FCDBF` / `#3B5650`), and a parallel `dark-` set (night `#161514`,
    night-raised `#232221`, chalk `#F4F2EC`, accent `#9DBDF8`). Paper tokens
    have no modes, hence the parallel set.
  - Not yet in sync with the site: the 3D tour, the interactive notice.
- **"Murmur — Redesign"**: the owner's app designs. **Read-only. Never modify.**

## The `pre-launch` tag

`pre-launch` (commit `dc0b9ff`) is the last commit before launch. It recovers
the password-protected `/preview` section: the hub, design viewer, motion lab,
animation test (five scroll modes, including the smooth-scroll prototype), 3D
test page, and `middleware.js` (HTTP Basic Auth from a `PREVIEW_PASSWORD`
environment variable, failing closed).

## Open items waiting on the owner

1. **Invented demo content is public.** Sample lecture notes and transcripts in
   the phone demo (Determinants, The July Crisis 1914, Externalities, Chirality,
   Study skills, Thermodynamics), four made-up phone settings pages and a fake
   device key, Marks views, Paused/Resume states, and Mac sample notes for about
   ten lectures. The owner has been told and has not reviewed them.
2. **Repeated copy:** the tour captions are the same lines as the "What it
   does" list in the same section.
3. **Scrolling:** resolved — switched the whole site to plain native scrolling
   and removed the wheel governor, Leadership/About holds, and "Slow down" pill.
4. **Camera bump:** resolved — removed the hidden 3D camera bump builder and
   CSS from `tour.js`/`tour.css`/`index.html` since the tour path never shows
   the phone's back.
5. **Mismatched cutouts:** resolved — the flat phones now match the narrower
   3D Dynamic Island cutout and share a unified 9:41 clock (phone demos remain
   dark-only until light-mode phone artwork exists).
6. **Three prompts near the phone demo:** resolved — removed the floating
   interactive notice and "Try me" overlay; kept one quiet prompt in the caption
   bar underneath with mouse/touch wording.
7. **Booking link:** the owner may make a cal.com or Calendly account; set `BOOKING_URL`.
8. **Design system gaps:** `site.css` now defines accessible dark status
   tokens (`#F87171`, `#4ADE80`, `#60A5FA`) and dark nav glass
   (`rgba(22, 21, 20, .78)` + subtle chalk border); Paper artboards still need
   syncing.
9. **Empty image:** resolved — removed the unused `#peek` preview image and markup.
10. **Cache lifetime** for CSS/JS (see the incident above).
11. **LinkedIn link** was never checked (it blocks automated requests).
12. **Vercel:** the `PREVIEW_PASSWORD` environment variable is unused and can be removed.
