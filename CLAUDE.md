# Instructions for working on David Petry's site

Live at https://david-petry-site.davidpetry.workers.dev/ (Cloudflare Workers).
Everything published lives in `public/`; nothing outside it goes online.

- New pages use the design tokens in `site.css` and add no inline styles:
  no `<style>` blocks and no `style=""` attributes. Change the look in
  `site.css`.
- The practice metronome is Dart in `metronome/`, compiled to
  `public/metronome.js` with `sh metronome/build.sh`; don't edit it by hand.
- Run `npm test` before every commit (Playwright, under the real headers).
- Write in American English (practice, license, color, center) in pages,
  docs, code comments, commit messages and pull requests. Quotations, titles
  and names keep their own spelling (David, 2026-12-27).
- Licensing (see `LICENSE`): the code is PolyForm Noncommercial 1.0.0 with a
  `Required Notice` line to keep intact; the Suno prompt book PDF is
  CC BY-NC-ND 4.0, as the Music page says; the other content (writing,
  exercise PDFs, Suno toolkit, art, photos, music) is all rights reserved.
  Record any new third-party code or assets in `THIRD-PARTY-NOTICES.md`.

## Model choice

- At the start of each task, say in one line which Claude model and effort
  level fit it best, and why: Haiku (low) for quick one-line jobs, Sonnet
  (medium) for everyday edits, merges and checklist updates, Opus (high)
  for research-heavy writing, new features and security reviews. If the
  current model is heavier or lighter than the task needs, suggest
  switching.

## Security by default

For all code: apply least privilege and defense in depth. Never commit
secrets or personal data. Access to devices (microphone, camera, location,
Bluetooth, USB, IoT) only after a real user action, with clear on-screen
state, automatic shutoff, no network exfiltration, and refusal inside other
sites' frames. Use strict security policies (CSP, no third-party scripts
unless needed and pinned). Test like an attacker before shipping, document
protections in a `SECURITY.md`, and keep dependencies patched (Dependabot).
Obscurity is never the protection.

Before merging any new screen, run the accessibility-review and
security-review skills and fix what they find.

In this repo that means:
- The three hand-written pages run under a strict policy in `public/_headers`:
  `default-src 'none'`, `script-src 'self'`, `style-src 'self'`, `connect-src 'none'`. Put page
  scripts in `js/` files and wire events with `addEventListener`: never
  inline `<script>` blocks, `onclick=` attributes or `style=""`.
- `suno-toolkit.html` is a self-unpacking bundle with its own policy. Its
  one inline loader is pinned by SHA-256 hash in `public/_headers` (and in
  `tests/site.test.mjs`). If the
  toolkit is re-exported or its loader edited, recompute that hash, keep the
  loader setting `window.__resources` directly (not via an injected inline
  script), and re-test that it renders with no CSP violations.
- See `SECURITY.md`.

## Hosting

- The site is on Cloudflare Workers with static assets (free; no deploy
  credits): `wrangler.jsonc` publishes `public/`. Every merge to `main`
  goes live; pull requests get free previews. Still batch related changes,
  but there is no credit budget to protect.
- Never add Netlify config to `main`. The old address
  (`david-petry.netlify.app`) forwards to the new one from the
  `netlify-redirect` branch only; see `README.md`. The forwarding is live
  and its Netlify deploy is locked: never unlock it or publish another
  deploy there unless fixing the forwarding, and re-check
  `/music` on the old address after any Netlify change.
- Host new standalone apps outside this site, on Cloudflare Workers with
  static assets (free), in their own repository: for example the Lydian
  Chromatic Explorer (`davidpetry-cloud/Lydian-Chromatic-Explorer-`, live
  at https://lydian-chromatic-explorer.davidpetry.workers.dev/, linked from
  the exercises page). Link to them from here in a regular site update.

## UX and UI protocols (David, 2026-12-11)

Every visible change follows these; cite the source in the design.
- **Accessibility:** WCAG 2.2 AA, with text contrast of at least 5:1;
  full keyboard use with visible focus; screen-reader names for every
  control; nothing conveyed by colour alone.
- **Human-centred and the senses:** honour reduced-motion settings (all
  parallax, tilts and animation off); sound only after a press; touch
  targets at least 24 px (WCAG 2.5.8), aiming for 44 px (Apple HIG,
  WCAG 2.5.5 AAA); nothing flashes more than 3 times a second (WCAG 2.3.1).
- **Usability:** Nielsen's 10 heuristics (visible status, recognition over
  recall, consistency, error prevention); Norman's principles (affordances,
  signifiers, feedback, mapping); Gestalt grouping; progressive disclosure
  and low cognitive load: decoration never competes with reading.
- **Craft:** consistency and learnability across pages; one design-token
  system in `site.css`; performance is UX (light textures, fast on phones).
- **Process:** a concise list before building; a mockup when the look is
  David's to decide; accessibility-review and security-review before merge.
- **Six more rules (David, 2026-12-16; WCAG 2.2 AA stays the standard):**
  1. Non-text contrast at least 3:1 for control edges, focus rings,
     icons and chart lines (WCAG 1.4.11).
  2. Reflow at 320 px wide and 400% zoom with no sideways page scroll,
     and survive user text spacing (WCAG 1.4.10, 1.4.12). A part that
     must scroll (a keyboard, a wide staff) scrolls inside its own box.
  3. Focus is never hidden behind a sticky bar (WCAG 2.4.11); nothing
     needs dragging (WCAG 2.5.7); help sits in the same place on every
     page (WCAG 3.2.6).
  4. Before a major release, a short test with real people, including
     one who uses a screen reader or the keyboard only (NN/g, GOV.UK
     Service Manual).
  5. An accessibility statement page: the standard met, known gaps, and
     how to report a problem (GOV.UK, W3C WAI).
  6. Speed targets on a mid-range phone: main content within 2.5 s,
     response to a press within 200 ms, no layout jumps (Core Web
     Vitals: LCP, INP, CLS).

## Music theory content

- Cite a source for every music-theory claim, and where sources disagree,
  say so rather than guessing.

## Security

This follows David's Security Standard (step 1: documentation only). **Project type: Static website (Cloudflare Workers).**

The principle: layered security, stronger than most people think necessary, and invisible to users: no extra steps unless they truly protect someone. Integrity is the point: what people receive must be exactly what was sent (order a TV, get a TV, not an inflatable unicorn pool toy).

This section adds to the "Security by default" section above and never replaces or loosens it. Where the two differ, the stricter rule wins.

### Layer 1: every project

- **Accounts:** passkeys (phishing-resistant) on GitHub and Google; no SMS codes.
- **Repository:** `main` is protected from force-push and deletion (a ruleset); secret scanning and push protection are on; Dependabot is on; private vulnerability reporting is on. David changes these settings; Claude can't, so flag it if one looks off.
- **Process:** every change goes on a branch with a draft pull request. Nothing merges without David's clear yes. Tools and sessions get least-privilege access. Never commit secrets or personal data.
- **Integrity:** what people receive must be exactly what was sent. Pin dependencies with lockfiles, verify downloads against checksums, add no unreviewed third-party code, and keep automated checks so a protection can't silently disappear. No QR codes in printed material; use a short, readable address instead.
- **Privacy:** collect nothing that isn't needed. No tracking or analytics by default. Follow children's-data rules for anything students may use.
- **No sensitive information:** nothing exploitable goes into code, pages, comments, docs, commit messages or pull request text: no personal emails, phone numbers or home addresses; no account names beyond the public GitHub handle; no secrets, tokens or passwords; no internal hostnames, server paths, local file paths or environment details; no software or version banners, debug output or stack traces; no lists of connected services or accounts; no notes about where defences are weak; no `claude.ai/code/session` links. Error messages shown to users stay generic. Commits use the GitHub noreply address. Security notes describe what is protected, not how to get around it.
- **Before building:** list the security layers in the plan.

### Layer 2: websites

- A strict Content-Security-Policy: `default-src 'none'`, then allow only `'self'` for what the page needs; `base-uri 'none'`; `form-action 'none'` unless a form is needed; `upgrade-insecure-requests`.
- No third-party scripts, fonts or trackers. Self-host them.
- HTTPS enforced.
- Referrer policy `no-referrer` or `strict-origin`.
- A `/.well-known/security.txt` file.
- An automated check that every page keeps the policy.

How to report a problem privately: see `SECURITY.md`.
