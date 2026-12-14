# Collaborations Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A "Collaborations" section on the home page with the first card (The Technology of Prayer) and an invitation, linked from the nav and the Music page.

**Architecture:** Static HTML in `public/index.html` and `public/music.html`, reusing the project-card grid and the call-to-action band; no new scripts or styles unless a test shows a gap.

**Tech Stack:** HTML, `public/site.css` tokens, Playwright under `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-14-collaborations-design.md`

## Global Constraints

- No inline `<script>`, `<style>`, `style=""` or `on…=`; CSP unchanged.
- Text at least 5:1, grey text 7:1 (existing sweep in `tests/console.test.mjs`).
- Links, exactly: `https://open.spotify.com/track/3B1SCogbCS9LQapz9DZ8Q7`, `https://www.youtube.com/watch?v=nQQKDNiuifs`, `https://www.youtube.com/@TheRememberingwithSimoneWright` (no `si=` or other tracking parameters).
- Only facts David supplied or that were checked; no invented results or quotes.

## Review Focus

- Phone widths (320 px): the extra nav link must not push controls off screen (existing test "every nav control is on screen on phones" covers it; run it).
- Screen readers: each card link's name must say what it opens and that it opens a new tab.
- Spec mode and the contrast sweep must still pass with the new section (run the full suite).
- The series' closing line must not appear anywhere (a spoiler).
- Light and dark themes both (the sweep covers both).

---

### Task 1: Collaborations section, nav link and Music page pointer

**Files:**
- Modify: `public/index.html` (nav `#navLinks`; new `<section id="collaborations">` between `#projects` and `#services`, with a `.divider` like its neighbours)
- Modify: `public/music.html` (one link in `#shared-stage` to `index.html#collaborations`)
- Create: `tests/collaborations.test.mjs`

**Interfaces:**
- Produces: `#collaborations` section; card `h3#collab-1-title`; link ids `collab-1-link-1..3`; hidden `#new-tab-note` ("opens in a new tab") referenced by each link's `aria-labelledby`; invitation `.cta-band` with a link to `#contact`.

- [ ] **Step 1: Write the failing tests** in `tests/collaborations.test.mjs` (server and browser as in `tests/console.test.mjs`):
  - `the home page has a Collaborations section between Projects and Where I can help`: `#collaborations` exists; its index among `main > section` is projects+1 and services-1; nav has `a[href="#collaborations"]`.
  - `the first card names the series and the role, without spoiling the sign-off`: `#collab-1-title` text contains "The Technology of Prayer"; card text contains "The Remembering with Simone Wright", "2026", "Wrote and produced the music", "The Remembering (Integration and Renewal)"; the page never shows the series' closing line (a spoiler, David 2026-12-14).
  - `the card links are clean, open in a new tab and say so`: the three hrefs equal the Global Constraints values; each has `target="_blank"` and `rel` containing `noopener`; each accessible name (via `aria-labelledby`) ends with "opens in a new tab" and includes the series title.
  - `the section ends with an invitation to collaborate`: `#collaborations .cta-band a[href="#contact"]` exists; `#collaborations a[href="music.html#shared-stage"]` exists.
  - `the Music page points to the Collaborations section`: `/music` has `a[href="index.html#collaborations"]` inside `#shared-stage`.
- [ ] **Step 2: Run** `node --test tests/collaborations.test.mjs` — Expected: all 5 FAIL.
- [ ] **Step 3: Implement** the markup per the spec; copy in David's playful voice for the intro line, the invitation question and button ("Let's make something").
- [ ] **Step 4: Run** `node --test tests/collaborations.test.mjs` — Expected: 5 pass. Then `npm test` — Expected: all pass (phone nav, contrast sweep, Spec mode, CSP).
- [ ] **Step 5: Commit** `tests/collaborations.test.mjs public/index.html public/music.html`.

### Task 2: Reviews and draft PR

- [ ] Run the accessibility-review and security-review skills on the change; fix what they find (test-first for anything behavioural).
- [ ] Screenshot the section at 1280 px and 390 px in both themes for David.
- [ ] Push; open a draft PR with the Cloudflare preview link; merge only on David's yes.
