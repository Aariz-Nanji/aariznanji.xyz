# UI Assessment — aariznanji.xyz

*Reviewed against Paper file "Aariz - Design system" (Foundations, Components, Landing page v3 light/dark, Motion notes) and live Chromium renders at 1440, 1024, 768, 390 and 320px in light, dark and reduced-motion modes.*

## Top 5 things most worth fixing

1. **Turn off `SLOW_SCROLL` (`site.js`).** Throttling the wheel, holding Leadership/About in place, and popping a "Slow down" toast makes scrolling feel laggy and inconsistent between Murmur and the rest of the page. Plain native scrolling will feel much snappier right away.
2. **Cut the Murmur bloat and duplicate copy (`index.html`, `tour.js`, `site.js`).** The 3D tour alone is 5,736px tall (42% of the entire site), hides beats 2–7 from screen readers, and repeats all 6 feature lines word-for-word in "What it does" right below. Trim the tour to 4–5 tight beats, drop the duplicate list, and cut the three competing prompts around the phone demo down to one clean cue.
3. **Fix the About scroll-fill contrast bug and reduced-motion miss (`site.js`, `site.css`).** Jumping to `#about` leaves most of the opening sentence stuck at 30% ink (1.92:1 contrast — fails WCAG AA), and `prefers-reduced-motion: reduce` still dims all 16 words instead of showing full ink.
4. **Speed up the 2.5-second hero entrance (`site.css`).** The 1-second pause and slow word stagger leave the pitch, buttons, and "Right now" rows invisible for over two seconds on load (on tablet, Murmur below the fold shows up while the hero buttons are still blank). Tightening it to ~0.9s keeps the feel without the wait.
5. **Fix what makes the site feel "slightly bland" (Option 2 below).** Use the three-voice type system already in Paper (`Google Sans Code` is loaded on every visit but used in one `01 / 07` counter), thread the periwinkle accent past the hero, stop making non-clickable rows look like links on hover, and break up the five identical left-rail sections in a row.

---

## What is missing

The site is genuinely clean, well-built, and shows real engineering craft in the 3D phone and clickable Murmur demos. It still reads as "slightly bland" and "a bit generic" for four concrete reasons:

- **Five identical sections in a row.** Everything below the phones (`What it does`, `Experience`, `Leadership`, `Skills`, `About`) uses the exact same template: full-width rule → 240px left-rail title in thin 32px Roboto Slab Light → right-side ruled list. That makes the lower half read like a clean resume template rather than an authored personal site.
- **Zero visual life outside Murmur.** Murmur gets 8,400px of 3D hardware, colour cards, a waveform, and two live demos. The Hero is text-only on white, and everything after Murmur is monochrome text tables — even Vizible (where you led a full website redesign) has no visual proof or link.
- **Your accent colour and monospace voice basically vanish.** Periwinkle (`#1335B1` / `#9DBDF8`) appears on three words in the hero, three tiny waveform lines, and the footer underline — and nowhere across the middle ~10,000px. Meanwhile, `Google Sans Code` is downloaded on every page load for literally one element (`01 / 07` in the tour), even though your Paper `Foundations` page uses mono labels (`01 — Colour`, `02 — Typography`) to great editorial effect.
- **The same bio is told four times.** Hero lede, Hero "Right now", Experience/Leadership, and About all recite the same five credentials (Vizible, TKS, Murmur, DECA, Spirit of Math).

### Three concrete ways to fix it

All three respect your rules: no boxes or tinted cards, thin clearly visible rules, one accent colour, not "too crazy".

#### Option 1 — Light: Editorial sharpening
- **Concrete changes:** Add mono section index labels (`01`–`06`) in the left rail (matching Paper `Foundations`) and a single crisp mono status line above the hero headline (`MARKHAM, ON · GRADE 10 · BUILDING MURMUR` with one small accent dot). Use `Google Sans Code` for dates/metadata (`Feb 2026 – Present`, `Status`, `Licence`). Thread the accent colour into the active nav link, `"Present"` / `"Actively building"` tags, and focus rings. Cut the tour from 7 beats to 4–5, drop the duplicate "What it does" list, and tighten About to two non-repetitive paragraphs.
- **Cost:** Small (1–2 days in HTML/CSS/JS, zero new assets).
- **Risk:** Stays 100% safe and minimalist, so it won't feel overdone — but it's still a text-first layout, so it may feel *sharper* rather than noticeably *more memorable*.

#### Option 2 — Medium: Signature Hero + varied section rhythm + real proof
- **Concrete changes:** Everything in Option 1, plus:
  1. **Give the Hero a live, clickable anchor.** Turn the redundant 4-row "Right now" table into a clickable index (`#murmur`, `#experience`, `#leadership`) that shows a crisp hover preview on "Building Murmur" (which your own Paper `Motion notes — 1440` sketched for Motion 05!) — or replace the right column with a quiet interactive waveform/status strip that links straight to Murmur.
  2. **Break the 5-in-a-row rail template.** Set the **About** opening statement full-width across 10–12 columns (clean, full-contrast display quote over two columns) instead of another 240px left rail. Tighten **Skills** into a single horizontal 4-column band below the Experience rule instead of its own full-height section.
  3. **Add one proof point outside Murmur.** In Experience → Vizible, add a clean unboxed link or subtle hover/inline preview of the Vizible site you redesigned so Murmur isn't the only work with visual proof.
  4. **Firm up mid-size headings.** Keep Roboto Slab `300` at hero/footer display scale (64–96px), and step `h-section` (32px) to weight `400` so section headings feel anchored instead of wispy next to crisp rules.
- **Cost:** Medium (2–4 days; needs 1 Vizible URL or screenshot if you include that proof point, otherwise zero new assets).
- **Risk:** Hero has a bit more going on; needs careful spacing at 1024px and 390px so it still fits cleanly in one screen.

#### Option 3 — Bolder: Unified Murmur centerpiece + interactive builder's notebook
- **Concrete changes:** Keep milk/night paper, thin rules, and one accent, but restructure two big pieces:
  1. **Merge the 3D tour and interactive phone into one centerpiece.** Scroll turns the 3D phone through 4 quick beats, then lands straight into the live clickable phone at the end — eliminating the awkward "3D phone, then 3 more phones" double showcase.
  2. **Make Experience expandable inline.** Clicking Vizible or TKS smoothly opens a ruled inline case note (what you built, key link/visual, no modal or card box). Add one genuine photo of yourself (or your workspace) in About so hackathon judges remember the person, not just an iPhone frame.
- **Cost:** Large (5–8 days of design + custom scroll/3D handoff work, plus a photo and Vizible screenshots).
- **Risk:** Highest chance of crossing your "not too crazy" line, and handing off cleanly from a CSS 3D stage into a live HTML interactive phone is brittle across Safari, Chrome, and mobile touch.

**Which one I'd pick: Option 2 (Medium).** It solves the exact reasons the page reads as generic — identical repeated layouts, an underused type/accent system that you *already designed* in Paper, and a text-only Hero — without adding boxes, loud colour, or fragile scroll tricks.

---

## Paper vs. live site differences

Paper ("Aariz - Design system") is behind the live code in several places, and a few details drifted the other way:

- **3D tour & interactive prompts:** Not in Paper at all. Paper `Desktop — 1440 · v3` and `Mobile — 390 · v3` go straight from Murmur facts to the phone screens.
- **Three-phone showcase (`Desktop — 1440 · v3` & `v3 dark` vs `index.html` / `site.css`):** Paper shows light-mode screenshots (Library left, Recording center, Notes right) cropped at a baseline rule. Live code shows three **dark-mode** uncropped whole phones (Lock screen loop left, interactive Library center, Notes loop right).
- **Mac demo in dark mode (`Desktop — 1440 · v3 dark` vs `murmur-mac.js`):** Paper still shows the light Mac screenshot on the dark artboard; live code renders a real dark-mode interactive Mac window.
- **Theme toggle missing in Paper light v3:** `Desktop — 1440 · v3` and `Mobile — 390 · v3` omit the moon theme toggle in the nav; only the dark v3 artboards and `Components` (`03 — Navigation`) show it.
- **Motion timings & preview row (`Motion notes — 1440` vs `site.css` / `site.js`):** Paper specs `70ms` hero word stagger, `0.5s` / `45ms` reveals, `0.8s` year count-up, `1.2s` waveform draw, and puts the hover preview card on the Hero **"Building Murmur"** row. Live code slows every timing down (`90ms` + `1000ms` hero pause, `0.85s` / `90ms` reveals, `1.2s` count-up, `1.6s` waveform) and moved the hover preview card onto the non-clickable Murmur feature rows.
- **Buttons & nav states (`Components` `01 — Buttons` & `03 — Navigation` vs `site.css`):** Paper defines a subtle 30% border on secondary buttons and an active/current state on nav links. Live code uses a heavy 100% charcoal/92% chalk border on secondary buttons and has no active nav state.
- **Booking CTA (`Desktop — 1440 · v3` Contact vs `site.js`):** Paper shows a placeholder `"Book a call"` button; live code hides it while `BOOKING_URL` is empty.
- **Dark mode foundations (`Foundations · dark` & `Components · dark`):** `Foundations · dark` Section 01 still displays the light neutrals/accent and unmodified light status colours (which fail contrast on `#161514`); `Components · dark` Section 08 has no dark glass yet even though `site.css` ships dark nav glass.

---

## Ranked findings

### P1 — Hurts use

#### 1. Scroll-jacking wheel governor makes scrolling feel laggy and inconsistent
- **Where:** Live code only (not in Paper) · `site.js` (`SLOW_SCROLL`, `wheel` handler, `.slow-pill`), `site.css` (`.slow-pill`, `.hold`)
- **What is wrong:** Downward mouse/trackpad scroll into unseen sections is intercepted (`e.preventDefault()`) and capped at 1.5 viewport heights/sec (0.45 vh/s inside Leadership and About holds), then abruptly turns off in Murmur and when scrolling up. Scrolling fast triggers a scolding `"Slow down · There's more to see"` toast.
- **Why it matters:** Breaks Nielsen's *User control and freedom*, `design-taste-frontend` (*Never scroll-jack*), and `impeccable` power-user flow. You already felt this as "way too laggy".
- **Proposed fix:** Set `SLOW_SCROLL = false` and remove the wheel governor, the Leadership/About sticky holds, and the "Slow down" pill.
- **Effort:** S

#### 2. About statement fails colour contrast (1.92:1) and stays dimmed under reduced motion
- **Where:** `Desktop — 1440 · v3`, `Mobile — 390 · v3` (About), `Motion notes — 1440` (Motion 06) · `site.js` (`#fill` handler), `site.css` (`.about-statement .w`, `@media (prefers-reduced-motion: reduce)`)
- **What is wrong:** Words start at `--color-text-dim` (`rgba(28, 27, 27, 0.3)` = **1.92:1** on `#FDFDFC`; **3.09:1** in dark mode). Clicking `#about` in the nav leaves 12 of 16 words dimmed at 1.92:1. Under `prefers-reduced-motion: reduce`, all 16 words still start dimmed because `site.js` never checks `reduced()` for `#fill`.
- **Why it matters:** Fails WCAG 2.1 AA *Contrast (Minimum)* (≥ 3:1 required for large text) and reduced-motion accessibility (`include` Perceivable & Reduced motion; `impeccable` Audit A11y).
- **Proposed fix:** Skip the scroll-fill effect completely when `prefers-reduced-motion: reduce` is set. In standard mode, raise the unfilled word colour to at least `--color-text-secondary` (6.28:1 light / 8.38:1 dark) or complete the fill sooner so jumping to `#about` shows readable text immediately.
- **Effort:** S

#### 3. 2.5-second hero entrance leaves the first screen half-empty on load
- **Where:** `Desktop — 1440 · v3`, `Mobile — 390 · v3` (Hero), `Motion notes — 1440` (Motion 01) · `site.css` (`--hero-word-step`, `--hero-pause`, `.js .hero .follow`)
- **What is wrong:** The 9-word H1 takes 1.62s to finish, `--hero-pause: 1000ms` holds everything else back for a full second, and the CTAs + "Right now" rows don't finish entering until ~2.5s. At 768×1024 on initial paint, the Murmur section below is already visible while the hero's pitch and buttons are still invisible.
- **Why it matters:** Hurts first-screen comprehension and action speed (`impeccable` Critique — First-timer & Power-user red flags; `design-taste-frontend` First screen checklist).
- **Proposed fix:** Tighten `--hero-word-step` to `40ms`, `--dur-word` to `0.5s`, `--hero-pause` to `250ms`, and `--hero-step` to `100ms` so the whole hero lands cleanly inside ~0.9s.
- **Effort:** S

#### 4. 3D tour hides beats 2–7 from screen readers and stretches 6+ screens with duplicate copy
- **Where:** Live code only (not in Paper) · `index.html` (`#tour`, `#features`), `tour.js` (`TUNE.beatLen`, `direct()`), `tour.css`
- **What is wrong:** At 1440×900, `#tour` is **5,736px** tall (42% of the 13,603px page). `tour.js` sets `visibility: hidden` on inactive captions, so screen readers and keyboard users reading linearly only hear beat 01 (`Folders, search, export`) and miss beats 02–07. Then "What it does" repeats all 6 feature lines word-for-word right below the 3 phones.
- **Why it matters:** Breaks WCAG 1.3.1 / screen reader flow (`include` Screen reader experience) and violates Nielsen's *Aesthetic and minimalist design* + `design-taste-frontend` (*no fact twice*).
- **Proposed fix:** Keep captions available to assistive tech (use opacity/clip or expose a clean screen-reader list while keeping visual cross-fade), shorten the tour to 4–5 beats (~0.5 vh per beat, ~2,500–3,000px), and remove or rewrite the duplicate "What it does" list.
- **Effort:** M

#### 5. Auto-playing side phones loop indefinitely with no pause control
- **Where:** `Desktop — 1440 · v3` (static in Paper) · `index.html` (`#side-left`, `#side-right`), `site.js` (`makeSeq`)
- **What is wrong:** Both side phones auto-play infinite animations (9.6s and 6.8s cycles + 1.5s rest) whenever in view, with no way for a visitor to pause them short of changing OS accessibility settings.
- **Why it matters:** Fails **WCAG 2.2.2 Pause, Stop, Hide (Level A)** (`include` Perceivable & Neurodivergence; `design-taste-frontend` Motion checklist).
- **Proposed fix:** Add a quiet `"Pause previews"` toggle in `.demo-bar` beside `"Show what's clickable"`, or play each side-phone loop once when scrolled into view and offer a `"Replay"` button.
- **Effort:** S

#### 6. Mac demo controls scale below 24×24px minimum target size
- **Where:** `Desktop — 1440 · v3` (static image in Paper) · `site.css` (`.mm`, `.mm .mt`, `.mm-light`, `.mm-row`, `.mm-seg-b`), `murmur-mac.js`
- **What is wrong:** The Mac demo scales a 1280×800 layout down by `--mk` (~0.54–0.58) without expanding hit areas the way the phone demo does (`.app .tap::before` scales by `1 / var(--k)`). Traffic lights shrink to ~12×14px, sidebar rows to ~18px tall, and Note/Transcript buttons to ~16px tall.
- **Why it matters:** Fails **WCAG 2.5.8 Target Size (Minimum)** (24×24 CSS px) (`include` Motor accessibility; `impeccable` Audit Responsive).
- **Proposed fix:** Add an inverse-scaled `::before` hit-target expander (`calc(28px / var(--mk, 1))`) on `.mm .mt` controls (matching the phone demo pattern), and raise the live Mac demo threshold from 768px to 1024px so small tablets keep the crisp static image.
- **Effort:** S

---

### P2 — Clear improvement

#### 7. Non-clickable rows fake link hover states, and `#peek` creates an empty `<img>` + loads heavy light-mode PNGs
- **Where:** `Motion notes — 1440` (Motion 05) · `site.css` (`.row--feature:hover`, `.row--exp:hover`, `.row--lead:hover`, `.peek`), `site.js` (`#peek`, `peekImg`)
- **What is wrong:** Three related bugs: (a) non-interactive rows in Features, Experience, and Leadership slide 12px right and turn accent blue on hover — the exact same signifier as clickable Contact links; (b) `site.js` appends `<img alt="">` with no `src` inside `#peek` on page load (this is HANDOFF.md open item 9); (c) hovering Features loads 213–319 KB light-mode `.png` screenshots of an older Murmur build, clashing with the dark-mode `.webp` demos right above.
- **Why it matters:** Violates Nielsen's *Consistency and standards* (false affordance), plus `impeccable` Audit Performance (broken/empty `<img>` node + oversized PNGs).
- **Proposed fix:** Remove hover shift and accent colour from non-clickable rows. Drop `#peek` from Features (or move it to a clickable `"Building Murmur"` row in the Hero as designed in Paper Motion 05), and only create/set the `<img>` with a lightweight `.webp` when hovered.
- **Effort:** S

#### 8. Three overlapping prompts crowd the phone demo (and desktop says "tappable")
- **Where:** Live code only (not in Paper) · `index.html` (`#phone-bar`, `#phone-show`), `site.js` (`makeNote`, `demo-hint`, `macShow`)
- **What is wrong:** Visitors hit three prompts at once: a 9s timed floating pill above (`"This demo is interactive · Click around the app ×"`), a bobbing `"Try me · Click Record"` pill inside the phone covering the `Determinants` card title, and the caption bar underneath (`"Library · Click Record, a lecture, or a folder. · Show what's tappable"`). On desktop, `phone-show` still says `"tappable"` while the hint beside it says `"Click"` and the Mac demo says `"Show what's clickable"`.
- **Why it matters:** Fails `impeccable` Cognitive Load (*Single focus*) and Nielsen's *Aesthetic and minimalist design* & *Consistency and standards*.
- **Proposed fix:** Remove the floating `"This demo is interactive"` pill (above both phone and Mac) and the bobbing `"Try me"` overlay; put one clean `"Interactive demo"` label in the caption bar below and switch `phone-show` between `"clickable"` and `"tappable"` using `VERB`.
- **Effort:** S

#### 9. Leadership count-up animates calendar years and briefly shows the wrong graduation year ("2028")
- **Where:** `Desktop — 1440 · v3` (Leadership), `Motion notes — 1440` (Motion 07) · `index.html` (`data-count`), `site.js` (`countUp`, `driveHolds`)
- **What is wrong:** `2017`, `2026`, and `2029` tick up from `year - 36` (1981, 1990, 1993). In Chromium testing, landing on Leadership showed **`2028`** beside *"High School Diploma, expected June 2029"*.
- **Why it matters:** Violates Nielsen's *Match between system and real world* and *Visibility of system status* — years aren't metrics, and displaying the wrong year undermines credibility.
- **Proposed fix:** Remove the count-up on calendar years and let them enter with the row reveal.
- **Effort:** S

#### 10. Sticky nav has no active section state, mobile menu lacks backdrop/focus handling, and `.brand` tap height is short
- **Where:** `Components` (`03 — Navigation`), `Mobile — 390 · v3` (Nav) · `index.html` (`header.nav-slot`), `site.css` (`.brand`, `.nav-link`, `.menu`), `site.js` (nav + mobile menu)
- **What is wrong:** Scrolling a 13,600px one-page site gives no active-section highlight in the nav (even though Paper `Components 03 — Navigation` explicitly defines a `current` state). On mobile (`390px`), `#menu` drops directly over the hero CTA with only a 1px border, no backdrop scrim, and no click-outside close. Also `.brand` is 28–31px tall (under 44px), and `#theme-btn` / `#menu-btn` `::after` hit boxes sit just 2px apart on mobile.
- **Why it matters:** Weakens wayfinding (Nielsen's *Visibility of system status*) and mobile/keyboard usability (`include` Keyboard & Motor accessibility).
- **Proposed fix:** Add a lightweight scroll-spy setting `aria-current="location"` + accent underline on the current section link; add a subtle backdrop + outside-click close to `#menu`; add vertical padding on `.brand` to reach 44px height; widen `.nav-end` gap on mobile to `12px`.
- **Effort:** S

#### 11. Mobile phone demo fills nearly the entire screen, hiding its caption and controls
- **Where:** `Mobile — 390 · v3` (`Screens`, capped at 440px in Paper) · `site.css` (`.phone--main`, `@media (max-width: 767px)`)
- **What is wrong:** Below 768px, `.phone--main` renders at `width: min(100%, 360px)` → ~758px tall inside a 780px viewport (after the 64px nav), pushing the `"Library · Tap Record..."` caption and `"Show what's tappable"` button below the fold.
- **Why it matters:** Fails `impeccable` Responsive Design & Mobile user (Casey) flow — mobile visitors see a full-screen static-looking screenshot with no visible cue that it's interactive.
- **Proposed fix:** Cap `.phone--main` height on narrow screens (`height: min(68svh, 560px); width: auto;`) so the full phone and its caption bar fit together on one mobile screen.
- **Effort:** S

#### 12. Monospace font is loaded for one counter, while 5 consecutive sections repeat one layout
- **Where:** `Foundations` (`02 — Typography`), `Desktop — 1440 · v3` · `index.html` (Google Fonts `<link>`), `site.css`, `tour.css` (`.t3-count`)
- **What is wrong:** `Google Sans Code` (400 & 500) is downloaded on every load and used on a single selector (`.t3-count`). Meanwhile, five consecutive sections below the phones reuse the identical 240px left-rail + ruled-list grid.
- **Why it matters:** Drives the "generic / bland" feel (`impeccable` Design Specificity) while paying network weight for an unused font family (`impeccable` Audit Performance).
- **Proposed fix:** Put `--font-mono` to work on section index numbers (`01`–`06`), metadata labels, and dates (as in Paper `Foundations`), and vary the About/Skills layouts (Option 2 above) — or remove `Google Sans Code` from the font request.
- **Effort:** M

#### 13. Mismatched Dynamic Island cutouts, three different clocks, and dark-only phone demos in light mode
- **Where:** `Desktop — 1440 · v3` (light phones in Paper) · `tour.css` (`.p3d-isle`), `site.css` (`.m-island`), `site.js` (`.sb-clock`)
- **What is wrong:** The 3D tour phone masks the screenshots to a narrower Dynamic Island cutout, while the three flat phones directly below show the older, wider cutout. Simultaneously, the three phones show three different times (`11:23` left, live local time middle, `9:41` right), and stay dark even in light mode (unlike the Mac demo).
- **Why it matters:** Violates Nielsen's *Consistency and standards* and visual craft (`impeccable` Polish & Theming).
- **Proposed fix:** Apply the narrow cutout width consistently to `.m-island` and the flat phone screenshots, and either unify the side-phone clocks or keep all demos on a clean `9:41`.
- **Effort:** S (cutouts + clocks) / M (if adding light-mode phone assets)

#### 14. Design system dark-mode gaps (failing dark status contrast, missing dark glass, stale Paper v3 artboards)
- **Where:** `Foundations · dark` (`01 — Colour`), `Components · dark` (`08 — Glass`), `Desktop — 1440 · v3` & `Mobile — 390 · v3` · `site.css` (`:root[data-theme="dark"]`)
- **What is wrong:** Paper's dark status colours (`#DF3232`, `#1D853E`, `#1375A0`) are unchanged light values that all fail WCAG AA 4.5:1 on `#161514` (~3.7–4.3:1). `Components · dark` lacks dark glass tokens even though `site.css` ships dark translucent nav glass. Paper light v3 artboards omit the nav theme toggle, and dark v3 still uses light screenshots.
- **Why it matters:** Fails `impeccable` Audit Theming & Implementation Integrity — future forms/alerts built from Paper will fail dark-mode contrast.
- **Proposed fix:** Define lightened dark status tokens (`#F87171` error, `#4ADE80` success, `#60A5FA` info — all ≥ 7:1 on Night), document the existing dark nav glass token, and sync the Paper v3 artboards with the live nav and dark Mac screen.
- **Effort:** S

#### 15. Bio facts repeat across four sections, with no visual proof for Vizible
- **Where:** `Desktop — 1440 · v3` (Hero, Experience, About) · `index.html` lines 95, 112–117, 291–307, 365–379
- **What is wrong:** Vizible, TKS, Murmur, DECA, and Spirit of Math are listed in the Hero lede, repeated in "Right now", detailed in Experience/Leadership, and restated again in About. Vizible's website redesign has no link or visual proof.
- **Why it matters:** Fails `design-taste-frontend` (*no fact twice*) and Nielsen's *Aesthetic and minimalist design*.
- **Proposed fix:** Keep Hero to the sharpest one-line hook + clickable index, let Experience/Leadership carry the resume facts, and rewrite About to focus on *how* you work with AI agents and your personal interests; add a link/preview for Vizible if public.
- **Effort:** S

---

### P3 — Polish

#### 16. Secondary button border is heavier than adjacent icon buttons (and Paper spec)
- **Where:** `Components` (`01 — Buttons`) · `site.css` (`.btn`, `.btn--secondary`, `.icon-btn`)
- **What is wrong:** `.btn--secondary` uses `var(--color-stroke-strong)` (100% charcoal / 92% chalk), sitting right next to `.icon-btn` at `var(--color-stroke-rule)` (30% / 36%). Paper specs a lighter secondary border.
- **Why it matters:** Minor visual inconsistency (`impeccable` Polish).
- **Proposed fix:** Set `.btn--secondary` border to `var(--color-stroke-default)` (50%, clearly visible on bright monitors without competing with the filled primary button).
- **Effort:** S

#### 17. Light-mode focus ring contrast is borderline (3.3:1)
- **Where:** `Foundations` (`01 — Colour`, `06 — Dark mode`) · `site.css` (`--color-focus`, `:focus-visible`)
- **What is wrong:** `--color-focus: var(--color-charcoal-50)` gives ~3.3:1 on `#FDFDFC`, barely clearing 3:1 and easy to miss on a bright monitor.
- **Why it matters:** `include` Keyboard navigation — focus rings should be unmistakable.
- **Proposed fix:** Set `--color-focus: var(--color-accent)` (`#1335B1` = 9.5:1 light, `#9DBDF8` = 9.6:1 dark).
- **Effort:** S

#### 18. Minor copy polish: `"Tap Record."` punctuation/verb, straggler words, and repeated `"No X."` cadence
- **Where:** `Desktop — 1440 · v3` & live tour · `index.html` lines 95, 131, 159, 240, 300, 372; `site.css`
- **What is wrong:** Tour beat 2 (`"Tap Record."`) is the only tour heading with a period and says `"Tap"` on desktop. Chromium `impeccable detect` also flagged 5 single-word trailing lines (`"signal."` at 1440px; `"students."`, `"classes."`, `"Murmur."`, `"work."` at 390px) and 3 short `"X. No Y."` constructions in Murmur copy.
- **Why it matters:** Typographic and voice polish (`impeccable` Typeset / Clarify).
- **Proposed fix:** Drop the trailing period on `"Tap Record"`, add `text-wrap: pretty` to body paragraphs, and vary one of the `"No upload..."` / `"Never the audio."` phrasings.
- **Effort:** S

#### 19. Open Graph share image (`assets/og.png`) clips the bottom of the Hero buttons
- **Where:** `assets/og.png`, `index.html` lines 13–20
- **What is wrong:** The 1200×630 share image cuts right along the bottom edge of the `View Murmur` and `Get in touch` buttons.
- **Why it matters:** Unfurls slightly awkwardly in Slack, Discord, and hackathon portals (`design-taste-frontend` Share tags).
- **Proposed fix:** Re-shoot `assets/og.png` with comfortable bottom breathing room (or tighter top padding).
- **Effort:** S

#### 20. Hidden 3D camera bump adds ~38 unused DOM nodes
- **Where:** Live code only · `tour.js` (`bump`, `PATH`), `tour.css` (`.p3d-bump`)
- **What is wrong:** `tour.js` builds the camera plateau and lenses on every load, then keeps them `visibility: hidden` forever because `PATH` never shows the phone's back.
- **Why it matters:** Dead DOM/CSS weight (`impeccable` Audit Performance).
- **Proposed fix:** Either add a brief 3/4-back entry turn (see Open decision 4) or remove the hidden builder until used.
- **Effort:** S

#### 21. Interactive notice close button is 28×28px on a 9s auto-dismiss timer
- **Where:** Live code only · `site.css` (`.demo-note-x`), `site.js` (`makeNote`)
- **What is wrong:** The `×` button is 28×28px (below 44px recommended touch size) inside a banner that disappears after 9 seconds.
- **Why it matters:** `include` Motor accessibility & Timing.
- **Proposed fix:** Resolved automatically if you remove the floating notice (Finding 8); if kept, expand its hit box to 44×44px and disable auto-dismiss once focused.
- **Effort:** S

---

## What is already working well (protect these)

- **Zero horizontal overflow** from 1440px all the way down to 320px in both light and dark modes.
- **Strong text contrast** everywhere except the dimmed About words (primary ink 16.9:1 light / 13.9:1 dark; secondary 6.3:1 / 8.4:1; accent 9.5:1 / 9.6:1).
- **Zero-library craft:** the CSS 3D phone and real HTML clickable phone + Mac demos are genuinely impressive proof of skill for a Grade 10 builder.
- **Clean semantic structure:** proper `header`/`nav`/`main`/`footer` landmarks, single `h1`, skip link, and flash-free theme persistence before first paint.

---

## Open decisions

Recommendations on the open items in `HANDOFF.md`:

- **Item 2 — Repeated copy (tour captions vs "What it does"):** **Remove "What it does" (or replace it with 3–4 short technical/privacy notes not in the tour).** All 6 rows currently repeat the tour captions word-for-word two screens later.
- **Item 3 — Plain scrolling (`SLOW_SCROLL = false`):** **Switch the whole site to plain scrolling (`SLOW_SCROLL = false`) and drop the Leadership/About holds and "Slow down" pill.** Throttling the wheel feels laggy, breaks user control, and makes scroll speed jump abruptly between Murmur and the rest of the page.
- **Item 4 — Camera bump in the 3D tour:** **Add a brief 3/4-back-to-front turn as the tour enters beat 01 (and keep the back hidden after).** It pays off the ~38 DOM nodes already building the raised plateau without bringing back the "extra" full spin.
- **Item 5 — Mismatched cutouts (flat phones vs 3D phone):** **Update the flat phones to match the narrower 3D cutout.** Two visibly different Dynamic Island widths one screen apart make the mockups feel mismatched.
- **Item 6 — Three prompts near the phone demo:** **Keep only one quiet prompt in the bar underneath (`Interactive demo · Click/Tap Record, a lecture, or a folder` + `Show what's clickable/tappable`) and drop both the floating pill above and the bobbing "Try me" overlay.** Three stacked cues clutter a minimalist page and cover the `Determinants` card.
- **Item 8 — Design system gaps (dark glass, dark status colours):** **Add accessible dark status tokens now (`#F87171`, `#4ADE80`, `#60A5FA`) and document the existing dark nav glass token (`rgba(22, 21, 20, 0.78)` + subtle chalk border); hold off on full dark glass cards until the site actually uses glass cards.** Current Paper dark status swatches fail WCAG AA on `#161514`, while dark glass cards would be speculative design debt.

*(Bonus note on **Item 9 — Empty image**: confirmed root cause is `peekImg` created with no `src` in `site.js` line 1945 inside `#peek` — see Finding 7.)*

---

## What I could not check

- **Safari (WebKit) and Firefox rendering:** Live browser checks ran in headless Chromium only; 3D CSS perspective sorting in `tour.js` and `backdrop-filter` glass behaviour were not tested in real Safari or Firefox.
- **Real touch device & physical trackpad feel:** Swipe scrolling on the phone demo filter chips, one-handed thumb ergonomics, and smooth-scroll inertia were checked via code and emulated viewports, not a real iPhone or MacBook trackpad.
- **Real screen reader pass (VoiceOver / NVDA):** Headings, landmarks, `aria-live`, and `visibility: hidden` behaviour were audited from the live DOM rather than listened to in VoiceOver.
- **Live LinkedIn URL & external facts:** Did not test `linkedin.com/in/aariz-nanji` (blocked to automated requests) and did not read `~/Downloads/personal-website-brief.md` outside this repository to fact-check bio claims.
- **Actual remote-desktop frame rate:** Could not reproduce how the 3D tour and scroll transitions feel over remote desktop.
