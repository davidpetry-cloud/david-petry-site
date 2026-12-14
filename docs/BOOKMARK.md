# Bookmark: where the website stands

**Saved:** 2026-12-11 · **Owner:** David Petry
**To resume:** open a new Claude Code session on this repo and say
*"Read docs/BOOKMARK.md, then continue."*

---

## Live

| What | Where |
|---|---|
| Website (Cloudflare Workers, free; every merge to `main` goes live) | https://www.davidpetry.workers.dev/ |
| Old address (Netlify), now forwarding | https://david-petry.netlify.app forwards every page to the same page above with a 301 |
| Suno prompt book (PDF, 74 pages, December 2026 / Suno V6) | `/SUNO_prompt_book_David_Petry.pdf` |
| Suno Prompt Toolkit (v5.0) | `/suno-toolkit.html` |
| Drum Studio (separate repo, GitHub Pages) | https://davidpetry-cloud.github.io/drum-studio/; its own bookmark is `docs/BOOKMARK.md` there |

## Hosting, as it stands (11 December 2026)

- **Cloudflare:** the Worker is named `www` (renamed from `david-petry-site`
  on 14 December 2026; its name sets the address, so it must match
  `wrangler.jsonc`). The old address forwards here from a tiny Worker named
  `david-petry-site` (`old-address/worker.js`; see the README). Settings: no build command,
  deploy command `npx wrangler deploy`, root `/`. Merging to `main` published
  automatically (checked after #41, #42 and #43).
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

## Done in this stretch (7–11 December 2026)

| PR | What |
|---|---|
| #34, #35 | Suno V6 prompt book (74 pages) and toolkit, plus a contrast fix and a leftover-line fix |
| #36 | CLAUDE.md rules: model choice, the "waiting for Netlify" workflow, and the first bookmark |
| #41 | The site's real address, `david-petry-site`, everywhere in the repo |
| #42 | `wrangler.jsonc` states `workers_dev` and `preview_urls` explicitly |
| #43 | README and CLAUDE.md: the forwarding is live and its deploy is locked |

Nothing is waiting in any open pull request. The "waiting for Netlify"
workflow in CLAUDE.md no longer applies to merges, since the site isn't on
Netlify.

## Open follow-ups (David)

- **GitHub "Website" field:** still shows the Netlify address. Set it to the
  Cloudflare address (gear next to "About" on the repo page). Claude can't
  change repository settings.
- **Cloudflare build token:** the site shares the Lydian Chromatic Explorer's
  token. Create one for this site so revoking one never breaks the other.
- **Optional:** in Netlify, choose Stop builds so merges to `main` stop using
  credits at all.
- **GitHub security settings:** David's checklist page tracks them. Claude
  can't change repository settings, so flag any that look off.
- **Optional:** the home page hides two of its five proof stats below 900px
  wide (including "74 pages"). This is a deliberate rule in `site.css`;
  revisit if you want all five on phones.
- **Known and harmless:** `npm test` has one local-only failure ("every page
  and the toolkit load…": a 404 on `/suno-toolkit` in the local test server).
  It fails the same way on untouched `main`, and CI passes.
- **From Drum Studio's list:** live-sound details for the website (where you
  run sound, what you handle).

## Working notes

- The tests pin a Playwright version that can't find its own browser in cloud
  sessions. Run them with a small launcher that points Playwright at the
  installed Chromium, and run the test files by name (`tests/*.test.mjs`),
  not `tests/*.mjs`, which also starts a server and never exits.
- Restart the working branch from `origin/main` after each merge (GitHub
  deletes merged branches).
- The user's checklist page tracks the "when you're back" jobs.
