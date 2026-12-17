# Bookmark: where the website stands

**Saved:** 2026-12-17 · **Owner:** David Petry
**To resume:** open a new Claude Code session on this repo and say
*"Read docs/BOOKMARK.md, then continue."*

---

## Live

| What | Where |
|---|---|
| Website (Cloudflare Workers, free; every merge to `main` goes live) | https://david-petry-site.davidpetry.workers.dev/ |
| Old address (Netlify), now forwarding | https://david-petry.netlify.app forwards every page to the same page above with a 301 |
| Suno prompt book (PDF, 74 pages, December 2026 / Suno V6) | `/SUNO_prompt_book_David_Petry.pdf` |
| Suno Prompt Toolkit (v5.0) | `/suno-toolkit.html` |
| Drum Studio (separate repo, GitHub Pages) | https://davidpetry-cloud.github.io/drum-studio/; its own bookmark is `docs/BOOKMARK.md` there |

## Hosting, as it stands (14 December 2026)

- **Cloudflare:** the Worker is named `david-petry-site` (its name sets the
  address, so it must match `wrangler.jsonc`). Settings: no build command,
  deploy command `npx wrangler deploy`, root `/`. Merging to `main` published
  automatically (checked after #41–#43 and #47–#51). Once, after #46, the
  build didn't start on its own and David started it from the Deployments
  page; if a merge isn't live within a few minutes, check there and in
  Settings → Build → Branch control.
- **Pull requests:** Cloudflare posts a preview link on each one
  (`<id>-david-petry-site.davidpetry.workers.dev`). Netlify also posts a
  preview; ignore it, because it can't show the `public/` layout.
- **Netlify forwarding:** the rule is `netlify.toml` on the
  `netlify-redirect` branch only, never on `main`. It was deployed by hand
  from that branch and the published deploy is **locked** (Deploys → Lock
  publishing). Never unlock it or publish another deploy there except to
  fix the forwarding. After any Netlify change, check that
  `david-petry.netlify.app/music` lands on the new site's `/music`.
  The README has the fix steps if the old address ever shows "not found".
- Netlify's production branch is still `main` and builds are not stopped, so
  merges may still spend Netlify credits, but they can't go live while the
  deploy is locked.

## Done in this stretch (12–17 December 2026)

| PR | What |
|---|---|
| #44, #45 | Bookmark updates for the move to Cloudflare |
| #46 | Console redesign: Linen & Navy light mode, console panels and parts, LEDs, VU meter, fader, Spec mode |
| #47 | Blacker contrast: grey text reaches 7:1 in both themes |
| #48 | Solid page background in both themes (the textured layers are gone) |
| #49 | Dark mode: panels a clear step lighter than the page |
| #51 | Collaborations section (first card: *The Technology of Prayer*, music for *The Remembering with Simone Wright*, 2026); Projects trimmed, with a link to every repository on GitHub |
| (this PR) | Projects down to four: Live Sound EQ SOP and DJ Mixing SOP leave the page; their repositories stay on GitHub |
| #54 | Six UX rules added to `CLAUDE.md` (WCAG 2.2 AA stays the standard) |
| #55 | Accessibility statement at `/accessibility`, and the same Accessibility link at the end of every page (Home, Music, Exercises, the 404 page) |

Earlier: #34–#36 and #41–#43 (Suno V6 book and toolkit, model-choice rules,
the real address, the forwarding).

Decided and closed: #50 would have moved the site to
`www.davidpetry.workers.dev`; David chose to keep `david-petry-site`. Its
branch is kept in case that changes.

Nothing is waiting in any open pull request (17 December 2026).

## Collaborations: how to add the next card

Send: title, who it was with, year, your role, and links (share tags like
`?si=` get removed). Each card is a few lines in `public/index.html` under
`#collaborations`, with link ids `collab-N-link-1..3` labelled by the card's
title and the hidden "opens in a new tab" note. Rules David set: no
spoilers from a series (its closing line stays off), the section is titled
plainly "Collaborations", "See the series" is the highlighted button, and
Spotify buttons are Spotify green (`class="is-spotify"`).
`tests/collaborations.test.mjs` checks all of it.

## Open follow-ups (David)

- **Cloudflare build token:** the site shares the Lydian Chromatic Explorer's
  token. Create one for this site so revoking one never breaks the other.
- **Netlify previews (David's setting):** Netlify still builds a test copy of
  every pull request and posts a comment (seen on #54 and #55). It is
  harmless noise. To stop it: Netlify → the `david-petry` project → Project
  configuration → Build & deploy → Deploy previews → off (or Stop builds, or
  unlink the repo). The locked forwarding deploy keeps working either way;
  check `/music` on the old address afterwards.
- **Ideas:** more Collaborations cards; a quote from Simone Wright (only
  with her permission); the console look for the Lydian Chromatic Explorer,
  as its own small project.
- **GitHub security settings:** David's checklist page tracks them. Claude
  can't change repository settings, so flag any that look off.
- **Optional:** the home page hides two of its five proof stats below 900px
  wide (including "74 pages"). This is a deliberate rule in `site.css`;
  revisit if you want all five on phones.
- **From Drum Studio's list:** live-sound details for the website (where you
  run sound, what you handle).
- **Redesign idea, on hold (David, 2026-12-14):** an editorial look in the
  spirit of cfg.eu (Centre for Future Generations): a full-screen, darkened
  photo opening with one big serif line and a thin hand-drawn line on top,
  then a calm white page with magazine-style cards, small pastel tags and a
  pastel "Let's make something" panel. Emulate the approach only: never
  their logo, drawing, photos, words, code or their Adobe-hosted font. It
  would replace the console look, not add to it. Next step when David says
  go: choose the site (Claude suggested this one) and make a mockup.
  `cfg.eu` and `www.cfg.eu` are on the environment's allowed hosts for
  reference.
- **Accessibility (David, 2026-12-14):** stay at WCAG 2.2 AA for everyone,
  with AAA-level options for people who need them. Proposed for both sites:
  a Display panel (high contrast 7:1, larger text, roomy spacing, motion off)
  that also follows the device's settings, plus an accessibility statement
  page. **Done:** the six UX rules (#54) and the accessibility statement
  (#55). **Still open:** the Display panel; a short test with real people,
  including a screen-reader or keyboard-only user (then update the "Known
  gaps" on `/accessibility`); and the Suno toolkit and the PDFs, which the
  statement says are not checked as closely as the other pages.
- **Easy navigation is a strong rule (David, 2026-12-14):** menus within easy
  reach and a way onward at the bottom of every page. The Explorer has it
  (Back to top and links to the other views); check this site against it
  in the next site update.

## Working notes

- `npm test` runs every `tests/*.test.mjs` file (Playwright under the real
  headers); all 65 pass locally and in CI. In a cloud session, install
  Playwright with `--no-save` if `node_modules` is missing; Chromium is
  already there.
- A contrast sweep (`tests/console.test.mjs`) holds every piece of text to
  5:1 and grey text to 7:1 in both themes, so colour changes must pass it.
- Restart the working branch from `origin/main` after each merge (GitHub
  deletes merged branches).
- The user's checklist page tracks the "when you're back" jobs.
