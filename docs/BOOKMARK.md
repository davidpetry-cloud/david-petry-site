# Bookmark: where the website stands

**Saved:** 2026-12-09 · **Owner:** David Petry
**To resume:** open a new Claude Code session on this repo and say
*"Read docs/BOOKMARK.md, then continue."*

---

## Live

| What | Where |
|---|---|
| Website | https://david-petry.netlify.app (Netlify, Free plan) |
| Suno prompt book (PDF, 74 pages, December 2026 / Suno V6) | `/SUNO_prompt_book_David_Petry.pdf` |
| Suno Prompt Toolkit (v5.0) | `/suno-toolkit.html` |
| Drum Studio (separate repo, GitHub Pages) | https://davidpetry-cloud.github.io/drum-studio/; its own bookmark is `docs/BOOKMARK.md` there |

## Netlify credits are out (December 2026)

- **Don't merge to `main` until the monthly reset.** Every merge is a
  production deploy (15 credits). The reset date is in Netlify →
  Billing → Usage.
- Finished work waits in pull requests labelled **`waiting for Netlify`**.
  After the reset, merge them all together so they ship in one deploy.
- **Waiting now:** #36 (CLAUDE.md rules: the credit workflow, model choice,
  and this bookmark). It changes no pages.
- Free deploy previews still build while credits are out, so changes can be
  checked on a phone before they ship.

## Done in this stretch (7–9 December 2026)

| PR | What |
|---|---|
| #34 | Suno V6 edition. **Toolkit:** V6, v6-wild and v6-mini, Variety, Max Mode, plain-language edits, Edit Lyrics, Voices, Studio 2.0, Sounds and stems. Also 129 genre chips, six instrument groups, production chains, rhyme schemes and flow. 44px touch targets; axe clean. **Book:** 68 → 74 pages, with Ch18 (V6 platform) and Ch19 (new prompting tools); the cover shows name and site only. |
| #35 | Toolkit: contrast fix on the selected nav number and removed a leftover "~120 characters" line. **Netlify never auto-deployed this merge;** it was deployed by hand from a Claude session with the Netlify connector. |

Sources for every Suno fact are listed in #34's description and in the book
(Suno blog, help centre and release notes, checked 7 Dec 2026).

## Open questions and follow-ups

- **Netlify auto-deploy:** confirm in Netlify → Project configuration →
  Build & deploy → Continuous deployment that the repo is linked and the
  production branch is `main` (it skipped #35).
- **Optional:** Netlify adds a hidden "hosted on Netlify" comment and
  shortens `.html` links (Pretty URLs). Harmless; switch off under Build &
  deploy → Post processing if unwanted.
- **Optional:** the home page hides two of its five proof stats below 900px
  wide (including "74 pages"). This is a deliberate rule in `site.css`;
  revisit if you want all five on phones.
- **From Drum Studio's list:** live-sound details for the website (where you
  run sound, what you handle).

## Session environment

The "David Petry sites" cloud environment allows these hosts: suno.com,
help.suno.com, david-petry.netlify.app and netlify-mcp.netlify.app (the last
for deploying by hand). The user's checklist page tracks the "when you're
back" jobs.
