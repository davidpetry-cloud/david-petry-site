# Console Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Re-skin David Petry's site as a mixing console (style B): Linen & Navy light mode, console materials and parts, layered depth, playful scroll touches, and a "Spec mode" blueprint that measures the live page.

**Architecture:** CSS-first. All look lives in `public/site.css` as tokens plus component rules; textures are CSS gradients and tiny SVG data patterns. Two small classic scripts add behaviour: `public/js/console.js` (LEDs, VU needle, fader, parallax fallback) and `public/js/spec-mode.js` (the switch and overlay), with the measuring maths in `public/js/spec-measure.js` so tests can call the same functions the page uses.

**Tech Stack:** HTML, CSS (scroll-driven animations with a script fallback), vanilla JS (no modules, `addEventListener` only), Playwright tests under `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-13-console-redesign-design.md` (mockup screenshots in `docs/superpowers/specs/2026-12-13-console-mockup/`).

## Global Constraints

- Pages keep the policy in `public/_headers` unchanged: `script-src 'self'`, `style-src 'self'`, `img-src 'self' data:`, `connect-src 'none'`. No inline `<script>`, `<style>`, `style=""` or `on…=`; JS sets positions via CSS custom properties with `el.style.setProperty` (allowed: CSSOM, not inline markup).
- Text contrast at least **5:1** in both themes, on every page, including text on panels and scribble strips.
- Touch targets at least 24 px, aiming for 44 px; the Spec switch is at least 44 px tall.
- `prefers-reduced-motion: reduce`: no parallax, tilt, needle swing, knob turn, LED fade or fader travel; LEDs show lit; Spec mode still works.
- Nothing flashes more than 3 times a second.
- Every colour is a token in `site.css`; the seven hard-coded `rgba(232,160,48,…)` values become tokens.
- New CSS + JS under about 15 KB gzip in total.
- No new fonts, images, dependencies or third-party code. The Suno toolkit (`public/suno-toolkit.html`) is untouched. No copy changes except Spec mode's labels and legend.
- Light tokens (exact): `--bg #eeebe5`, `--bg2 #e6e2da`, `--bg3 #ddd8ce`, `--surface #f6f4ef`, `--text #1e2433`, `--white #121826`, `--muted #4f5566`, `--muted2 #454b5c`, `--amber #7d4010` (rust), `--teal #1f3f73` (navy). Dark tokens keep today's values.
- Colour jobs (both themes): `--amber` = main accent (labels, links, italic heading words, primary buttons, VU needle); `--teal` = status/signal (LEDs, dots, rings, focus).
- Spec mode copy: switch visible label "Spec", accessible name "Spec mode: show design annotations"; legend region `aria-label="Spec mode legend"` with a "Turn off" button; marks: "✓ 44 px+", "✓ AA (24 px+)", "✗" below 24; contrast "N.N : 1 ✓" at 5:1+, else "✗"; suffix "worst case" over gradients; "not measured" when unresolvable.
- `npm test` passes before every commit.

## Review Focus

1. **Theme switch while Spec mode is on** — annotations must re-measure, not show the old theme's ratios. Test in Task 6.
2. **Narrow phones (320 px)** — panels, tilt, fader and Spec labels must not cause sideways scroll or cover text. Test in Tasks 2 and 6.
3. **No storage** (private mode, blocked `localStorage`) — Spec switch still toggles and the page loads. Test in Task 6.
4. **Keyboard-only use** — the Spec switch and legend are reachable, Escape from the legend turns it off and returns focus to the switch, overlay marks never take focus. Test in Task 6.
5. **Translucent cards over textured layers** — contrast must be measured on the composited colour, never on the card's own alpha colour. Test in Task 6 (`spec-measure` unit cases) and the contrast sweep in Task 1.

---

### Task 1: Palette, tokens and the contrast sweep

**Files:**
- Modify: `public/site.css` (dark `:root` block, light `:root[data-theme="light"]` block, the seven gold spots)
- Create: `public/js/spec-measure.js`
- Test: `tests/console.test.mjs` (new)

**Interfaces:**
- Produces: `public/js/spec-measure.js`, a classic script defining `window.SpecMeasure = { contrastRatio(fg, bg) -> number, parseColor(css) -> {r,g,b,a}, composite(top, bottom) -> {r,g,b,a}, effectiveBackground(el) -> {color:{r,g,b,a}, worstCase:boolean, measurable:boolean}, textContrast(el) -> {ratio:number|null, worstCase:boolean} }`. `effectiveBackground` walks ancestors compositing translucent backgrounds down to the root; an ancestor with a `background-image` gradient uses its worst stop (`worstCase: true`); an unparseable image (`url(...)` not data SVG) gives `measurable: false`.
- Produces tokens later tasks use: `--panel`, `--panel-hi`, `--panel-lo`, `--screw`, `--grain-op`, `--lamp`, `--led-on`, `--led-off`, `--meter-g`, `--meter-a`, `--meter-r`, `--spec-line`, `--spec-ink`, `--amber-glow` (replaces the hard-coded golds), defined in both theme blocks.

- [ ] **Step 1: Write the failing tests** in `tests/console.test.mjs` (reuse `startServer` from `tests/serve.mjs`, Playwright as in `tests/site.test.mjs`):
  - `light mode uses the Linen & Navy tokens`: set `localStorage['dp-theme']='light'` via `addInitScript`, load `/`, assert `getComputedStyle(documentElement)` values for all ten light tokens above equal the exact hex values.
  - `no hard-coded gold remains`: read `public/site.css`; assert no match for `/rgba\(232,\s*160,\s*48/` outside the dark `:root` token block.
  - `spec-measure maths`: in a page, `SpecMeasure.contrastRatio('#000','#fff')` ≈ 21; `('#777','#fff')` ≈ 4.48 (±0.01); `composite({r:0,g:0,b:0,a:0.5},{r:255,g:255,b:255,a:1})` → `{r:128,g:128,b:128,a:1}` (±1).
  - `every text is 5:1 in both themes`: for `/`, `/music`, `/drum-exercises`, `/no-such-page` in dark and light, inject `/js/spec-measure.js` if absent, walk visible elements with a direct non-whitespace text node, and assert each measurable `textContrast(el).ratio >= 5` (report the failing selector and ratio).
- [ ] **Step 2: Run** `node --test tests/console.test.mjs` — Expected: FAIL (tokens differ; gold found; `SpecMeasure` undefined).
- [ ] **Step 3: Implement** the light tokens, the new console tokens in both blocks (values within the contrast rule; dark materials in charcoal/gunmetal, light in brushed aluminium on linen), replace the seven gold spots with `--amber-glow`/`--amber-dim`/`--spot`, and write `spec-measure.js`. Fix any text the sweep flags by adjusting tokens, not by per-element overrides.
- [ ] **Step 4: Run** `npm test` — Expected: all pass (site tests + console tests).
- [ ] **Step 5: Commit** `Console: Linen & Navy light mode, console tokens, contrast sweep`.

### Task 2: Panels and console parts on the home page (checkpoint)

**Files:**
- Modify: `public/site.css`, `public/index.html` (only the hero aside wrapper class and the stat-box meter span, if a pseudo-element can't do it)
- Test: `tests/console.test.mjs`

**Interfaces:**
- Consumes: Task 1 tokens.
- Produces CSS components used by Tasks 3–5: `.panel` look applied via the existing classes (`.project-card, .service-card, .lesson-card, .cred-card, .edu-card, .ed-card, .eng-card, .proof-stat, .hero-drum, .mini-nav, #nav`), `.section-label` scribble strip with `::after` LED (off state `--led-off`, `.is-lit` → `--led-on`), raised-cap `.btn-primary`, flat-cap `.btn-ghost`, cap `.tag`, LED meter on `.proof-stat::after`, recessed wells on `.hero-contact a`, green LED on `.hero-status-dot`, `.knob` look on cards' `::before`.

- [ ] **Step 1: Write the failing tests:**
  - `cards are console panels`: on `/`, for the first `.project-card` and `.service-card`, computed `box-shadow` contains an inset highlight and an outer shadow (two or more comma-separated parts), and `::before` (knob) has non-`none` `background-image`.
  - `section labels are scribble strips with an LED`: first visible `.section-label` has a non-transparent `background-color` and its `::after` has `width` ≥ 6px and `border-radius` ≥ 50%.
  - `buttons stay big enough`: every `.btn-primary`, `.btn-ghost` and `.nav-cta` on `/` has a bounding box height ≥ 44.
  - `no sideways scroll at 320 px`: `/` at width 320 has `scrollWidth <= innerWidth` in both themes.
- [ ] **Step 2: Run** `node --test tests/console.test.mjs` — Expected: FAIL on the new cases.
- [ ] **Step 3: Implement** the materials (grain as a tiny SVG noise data pattern at `--grain-op`, bevel via inset highlight + shadow, four corner screws as radial gradients in the panel background) and the parts listed in Interfaces, matching the mockup's restraint (small, quiet screws).
- [ ] **Step 4: Run** `npm test` — Expected: all pass, including Task 1's contrast sweep.
- [ ] **Step 5: Commit** `Console: panels, scribble strips, caps, meters and wells (home)`.
- [ ] **Step 6: Checkpoint:** push, open the draft PR, and ask David to approve the look on the Cloudflare preview (light and dark, phone and laptop screenshots attached). **Stop here until he says yes;** fold his changes in before Task 3.

### Task 3: Depth layers and the meter-bridge tilt

**Files:**
- Modify: `public/site.css`
- Create: `public/js/console.js` (shared; loaded with `defer` on all four pages in Task 5, on `/` now)
- Modify: `public/index.html` (one `<script src="js/console.js" defer>`)
- Test: `tests/console.test.mjs`

**Interfaces:**
- Produces: `console.js` sets `--scroll` (0–1 page progress) and `--speed` (smoothed scroll speed, 0–1) on `document.documentElement` via `style.setProperty`, only when `matchMedia('(prefers-reduced-motion: reduce)')` is false and the browser lacks `CSS.supports('animation-timeline: scroll()')` for `--scroll` (always for `--speed`). Later tasks read these two properties.
- Far layer on `body::before` (diffusers), middle on `body::after` (chassis + two lamp pools via `--lamp`); parallax via `animation-timeline: scroll()` or `translateY(calc(var(--scroll) * …))`.

- [ ] **Step 1: Write the failing tests:**
  - `depth layers move at different speeds`: at 1280×800 on `/`, read the computed `transform` of `body::before` and `body::after` at scroll 0 and after `scrollTo(0, 1500)` + 2 animation frames; both change, by different amounts.
  - `reduced motion holds still`: with `reducedMotion: 'reduce'`, the same transforms are equal at both scroll positions, and `.hero-aside` computed `transform` is `none`.
  - `the aside tilts and straightens on focus`: normal motion, width 1280: `.hero-aside` transform is not `none`; after focusing `#drumStrike`, it becomes `none` (or identity matrix) after the transition.
  - `no tilt on phones`: width 390: `.hero-aside` transform is `none`.
- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement** the layers (far ≈0.15× scroll, middle ≈0.3×), the tilt (`perspective` on `.hero-inner`, `rotateX(6deg)` on `.hero-aside` at ≥900 px, cleared on `:hover`/`:focus-within`), and `console.js`'s `--scroll`/`--speed` with one `requestAnimationFrame` per scroll burst and a passive listener.
- [ ] **Step 4: Run** `npm test` — Expected: all pass.
- [ ] **Step 5: Commit** `Console: depth layers and meter-bridge tilt`.

### Task 4: LEDs, VU meter, fader and knobs

**Files:**
- Modify: `public/js/console.js`, `public/site.css`, `public/index.html` (VU meter markup in `.hero-aside`, `aria-hidden="true"`; fader markup replacing the `#scrollProgress` visual, keeping its id)
- Test: `tests/console.test.mjs`

**Interfaces:**
- Consumes: `--scroll`, `--speed` from Task 3.
- Produces: `console.js` adds class `is-lit` to each visible `.section-label` when its section is 30% in view (IntersectionObserver, threshold 0.3), and immediately to all of them under reduced motion or when `IntersectionObserver` is missing. VU: `.vu` with `.vu-needle` rotated by `--speed`. Fader: `.fader` with `.fader-cap` positioned by `--scroll`. Knobs: `::before` on cards rotate 30° on `:hover`/`:focus-within`.

- [ ] **Step 1: Write the failing tests:**
  - `LEDs light as sections arrive`: on `/`, the `.section-label` inside `#services` lacks `is-lit` at load; after `#services` scrolls into view it has `is-lit`.
  - `reduced motion: LEDs already lit, needle still`: with `reducedMotion: 'reduce'`, every visible `.section-label` has `is-lit` at load, and `.vu-needle` computed transform is the same before and after a fast scroll.
  - `the VU needle swings and settles`: normal motion: needle rotation after a fast `scrollBy` burst differs from rest, and returns to rest within 1500 ms of the last scroll.
  - `decorations are hidden from screen readers`: `.vu` and `.fader` have `aria-hidden="true"`; the accessibility snapshot of `/` contains no node named after them.
  - `knob turns on keyboard focus`: focusing the first link inside `.project-card` changes the computed transform of that card's `::before`.
  - `no flashing`: the LED transition is a single fade (computed `animation-iteration-count` not `infinite` on `.section-label::after`).
- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement** as in Interfaces (needle: rest −45°, max +45°, capped; fall-back via CSS `transition` ~600 ms).
- [ ] **Step 4: Run** `npm test` — Expected: all pass.
- [ ] **Step 5: Commit** `Console: LEDs, VU meter, fader and knobs`.

### Task 5: The other pages, the metronome and the 404 page

**Files:**
- Modify: `public/music.html`, `public/drum-exercises.html`, `public/404.html` (add `<script src="js/console.js" defer>` — absolute `/js/console.js` on 404 — and the fader markup), `public/site.css` (metronome console module via its existing classes; `.ed-card`, `.eng-card` knobs; no knobs on `.ex-item`)
- Test: `tests/console.test.mjs`, `tests/site.test.mjs` (page-load list already covers these pages)

**Interfaces:**
- Consumes: everything from Tasks 2–4.

- [ ] **Step 1: Write the failing tests:**
  - `the console reaches every page`: for `/music`, `/drum-exercises`, `/no-such-page`: `.fader` exists, `console.js` loaded, first visible `.section-label` (if any) has the LED `::after`.
  - `exercise rows stay plain`: on `/drum-exercises`, `.ex-item::before` has no knob (`content` is `none` or `""` with no background image).
  - `the metronome is a console module`: its outer panel (the element wrapping the metronome controls) has the panel `box-shadow` from Task 2.
  - Extend `every text is 5:1 in both themes` (Task 1) — no change needed; it already covers these pages and must still pass.
- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `npm test` — Expected: all pass.
- [ ] **Step 5: Commit** `Console: music, exercises, metronome and 404`.

### Task 6: Spec mode

**Files:**
- Create: `public/js/spec-mode.js`
- Modify: the nav of `public/index.html`, `public/music.html`, `public/drum-exercises.html`, `public/404.html` (the switch button and two script tags: `js/spec-measure.js`, `js/spec-mode.js`, both `defer`), `public/site.css`
- Test: `tests/console.test.mjs`

**Interfaces:**
- Consumes: `window.SpecMeasure` (Task 1).
- Produces: `<button type="button" class="spec-toggle" id="specToggle" aria-pressed="false" aria-label="Spec mode: show design annotations">Spec</button>` next to `#themeToggle`. On: `html.spec-on`; overlay `<div class="spec-layer" aria-hidden="true">` holding marks (`.spec-mark` with `data-kind="size|contrast|name"`) and the legend `<section class="spec-legend" role="region" aria-label="Spec mode legend">` (not inside the aria-hidden layer) with a "Turn off" button. Choice stored as `localStorage['dp-spec']='on'|'off'` in try/catch. Re-measures on `resize` (debounced 150 ms) and when `data-theme` changes (MutationObserver on `<html>`).
- Annotated: `.btn-primary`, `.btn-ghost`, `.nav-cta`, nav links, card action links (`.project-links a`), `#specToggle`, `#themeToggle` (size); `h1`, `h2`, `.hero-desc`, first paragraph of each section (contrast); cards, buttons, labels (name: "Card / Project", "Card / Service", "Card / Lesson", "Button / Primary", "Button / Ghost", "Label / Scribble strip").

- [ ] **Step 1: Write the failing tests:**
  - `Spec mode is off by default and turns on`: on `/`, `#specToggle` has `aria-pressed="false"`, no `.spec-layer`; click → `aria-pressed="true"`, `.spec-layer` has `.spec-mark` children, legend visible.
  - `no ✗ ships`: for `/`, `/music`, `/drum-exercises`, `/no-such-page` in both themes with Spec mode on, no `.spec-mark` text contains "✗".
  - `marks are honest`: on `/`, the size mark for the first `.btn-primary` contains its rounded rendered `width × height` and "✓"; a contrast mark's number matches `SpecMeasure.textContrast` for its element to one decimal.
  - `theme change re-measures`: Spec on, record the `h1` contrast mark text; click `#themeToggle`; the mark text changes and still ends in "✓".
  - `keyboard: Escape turns it off`: Spec on, focus the legend's "Turn off" button, press Escape → `aria-pressed="false"`, no layer, focus on `#specToggle`.
  - `works without storage`: `addInitScript` makes `localStorage` getters throw; the switch still toggles and no page error is logged.
  - `remembered between pages`: turn on at `/`, go to `/music`: `aria-pressed="true"`.
  - `phone width`: at 320 px with Spec on, `scrollWidth <= innerWidth`.
  - `switch size`: `#specToggle` bounding box height ≥ 44 on every page.
- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement** `spec-mode.js`; marks positioned with `style.setProperty('--x'/'--y')` and CSS `translate`, 8 px grid via a `repeating-linear-gradient` on `.spec-layer` using `--spec-line`; marks use `--spec-ink` (5:1 on both themes' panels).
- [ ] **Step 4: Run** `npm test` — Expected: all pass. Fix any real ✗ the test finds in the page (not in Spec mode).
- [ ] **Step 5: Commit** `Spec mode: live design annotations behind a switch`.

### Task 7: Docs, size budget and reviews

**Files:**
- Modify: `README.md` (Structure table: `js/console.js`, `js/spec-mode.js`, `js/spec-measure.js`; a line on Spec mode), `SECURITY.md` (Spec mode stores one preference locally; no data leaves the page)
- Test: `tests/console.test.mjs`

- [ ] **Step 1: Write the failing test** `the console stays light`: gzip sizes of `public/js/console.js` + `public/js/spec-mode.js` + `public/js/spec-measure.js` plus the growth of `public/site.css` over `git show origin/main:public/site.css` total ≤ 15 KB (use `zlib.gzipSync`; skip the git comparison if `origin/main` is unavailable and compare against a recorded baseline size instead, written in the test).
- [ ] **Step 2: Run** — Expected: PASS or FAIL; if FAIL, slim the CSS/JS until it passes.
- [ ] **Step 3: Update** the docs above.
- [ ] **Step 4: Run** `npm test` — Expected: all pass.
- [ ] **Step 5: Commit** `Console: docs and size budget`.
- [ ] **Step 6:** run the `design:accessibility-review` and `security-review` skills on the branch, fix findings test-first, then the final whole-branch review per the execution skill. Merge only on David's yes.
