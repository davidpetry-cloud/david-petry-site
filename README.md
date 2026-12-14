# David Petry's site
https://www.davidpetry.workers.dev/

Live at
https://www.davidpetry.workers.dev/

Personal site — AI implementation consulting, music education, and a
projects section covering shipped software.

## Structure

Everything the site publishes lives in `public/`; Cloudflare serves that
folder only, so notes, docs and build scripts are never online.

| File (in `public/` unless noted) | Purpose |
|---|---|
| `index.html` | Main page — hero, about, services, **projects**, credentials, experience, prompt book, AI philosophy, lessons, contact |
| `music.html` | Music page |
| `drum-exercises.html` | Drum exercises, the practice metronome, and a link to [Drum Studio](https://davidpetry-cloud.github.io/drum-studio/) (the full metronome and tuning app; its own repo, `davidpetry-cloud/drum-studio`, on GitHub Pages) |
| `suno-toolkit.html` | Interactive Suno prompt toolkit (a compiled bundle with its own styling) |
| `site.css` | The one stylesheet for the three pages above the toolkit: design tokens, shared components, then each page's sections |
| `site.js` | Small enhancements: card spotlight, smooth theme switch |
| `js/` | Each page's small scripts: theme, nav and reveal effects, exercise tabs |
| `js/console.js` | The mixing-console touches on every page: depth layers, section LEDs, the VU needle and the fader |
| `js/spec-mode.js` | **Spec mode**: the "Spec" switch in the nav lays a designer's blueprint over the page (grid, touch-target sizes, text contrast, component names), measured live |
| `js/spec-measure.js` | The measuring maths behind Spec mode (WCAG contrast over layered backgrounds); the tests use it too |
| `_headers` | The security headers Cloudflare sends with every page |
| `404.html` | The friendly "page not found" page |
| `.well-known/security.txt` | Where to report a security problem |
| `SECURITY.md` (repo root) | The site's security policies and how to report a vulnerability |
| `metronome.js` | Practice metronome on the exercises page, **compiled from Dart**; don't edit by hand |
| `metronome/` (repo root) | The metronome's Dart source, checks and build script |
| `og-card.jpg` | Open Graph preview image |
| `SUNO_prompt_book_David_Petry.pdf` | Free 68-page download |

Static HTML with no build step. All styling lives in `site.css`; the pages
carry no `<style>` blocks and no `style=""` attributes, so change the look
there. Colours, type sizes, radii and the like are tokens at the top of the
file, with one block for the dark theme and one for the light theme. Each
page's `<html>` has a class (`page-home`, `page-music`, `page-exercises`)
for the few base rules that apply to some pages only. Each page's small
scripts live in `js/` (no inline scripts or `onclick=` attributes: the
security policy forbids them), and `site.js` loads after them.

## The Dart metronome

The metronome on `drum-exercises.html` is written in Dart (`metronome/web/main.dart`,
with the tempo arithmetic in `metronome/lib/timing.dart`) and compiled to plain
JavaScript. The compiled `public/metronome.js` is committed, so the site still deploys with
no build step and the page's security policy needs no change. After editing the
Dart, rebuild (needs the Dart SDK: `brew install dart`):

```sh
sh metronome/build.sh
```

That analyses the code, runs the checks, and writes `public/metronome.js`. The panel stays
hidden if the script doesn't load or the browser can't play sound.

## Testing

```sh
npm ci
npx playwright install chromium
npm test
```

The tests serve `public/` the way Cloudflare does (same headers, same
`/music` addresses, same 404 page) and check that every page loads with no
security-policy errors, private files stay private, old links still work and
`security.txt` hasn't expired. They run on every pull request.

`npm run serve` previews the site at http://localhost:8080.

## Deploying

Hosted free on Cloudflare Workers (static assets), configured in
`wrangler.jsonc`. Every merge to `main` goes live; pull requests get preview
links. There are no deploy credits to run out.

One-time setup (David): in Cloudflare, **Workers & Pages → Create →
Import a repository**, pick `davidpetry-cloud/david-petry-site`, keep the
detected settings (no build command; deploy command `npx wrangler deploy`),
and deploy.

### The old Cloudflare address

On 14 December 2026 the Worker was renamed from `david-petry-site` to `www`,
which moved the site from `david-petry-site.davidpetry.workers.dev` to
`www.davidpetry.workers.dev`. The old address forwards every page to the
same page here with a permanent (301) redirect, from a separate tiny Worker
named `david-petry-site` whose code is `old-address/worker.js` (created in
the Cloudflare dashboard: Workers & Pages → Create → Worker, then paste the
code). Check: https://david-petry-site.davidpetry.workers.dev/music should
land on https://www.davidpetry.workers.dev/music.

### The old Netlify address

**Status (11 December 2026): live.** `david-petry.netlify.app` forwards every
page to the same page here, with a permanent (301) redirect. The rule is
`netlify.toml` on the `netlify-redirect` branch (never on `main`). That
branch was deployed to Netlify by hand, and the published deploy is locked
(Netlify → Deploys → the published deploy → **Lock publishing**), so a build
of `main` can't replace it with a "not found" page.

Check: opening https://david-petry.netlify.app/music should land on
https://www.davidpetry.workers.dev/music.

If the old address ever shows "Page not found" again, the lock was released
or a newer deploy was published. To fix it (David, or a session with the
Netlify connector):

1. Check out `netlify-redirect` so only its two files are in the folder, and
   deploy that folder to the Netlify site.
2. Open the new deploy in Netlify and choose **Lock publishing**.
3. Run the check above.

Optional, to stop `main` spending Netlify credits at all: **Project
configuration → Build & deploy → Continuous deployment → Build settings**,
then **Stop builds**. While publishing is locked these builds can't go live,
but they may still use credits.

Before this repo existed the site was deployed by dragging a folder into
Netlify Drop, which left no version history and no way to tell which local
copy was live. That is the problem this repo solves.

## Related projects

- [grade6-singapore-math-cpa](https://github.com/davidpetry-cloud/grade6-singapore-math-cpa) — Grade 6 Singapore Math curriculum, 149 days ([live](https://davidpetry-cloud.github.io/grade6-singapore-math-cpa/singapore-math-6-hub.html))
- [ai-literacy-module](https://github.com/davidpetry-cloud/ai-literacy-module) — Human-Centered AI Literacy course ([live](https://davidpetry-cloud.github.io/ai-literacy-module/))
- [attestation-ledger](https://github.com/davidpetry-cloud/attestation-ledger) — provenance engine, published on npm
- [live-sound-eq-sop](https://github.com/davidpetry-cloud/live-sound-eq-sop) — FOH channel EQ reference
- [dj-mixing-sop](https://github.com/davidpetry-cloud/dj-mixing-sop) — DJ rig procedures

## License

© 2026 David Petry. Built with the help of AI tools (including Claude Code).

- **Code** (HTML structure, `site.css`, `site.js`, the metronome,
  `art/build-score.py`, `public/_headers`, `wrangler.jsonc`, the tests): open for **noncommercial** use and
  collaboration under the
  [PolyForm Noncommercial License 1.0.0](LICENSES/PolyForm-Noncommercial-1.0.0.txt).
  Keep the `Required Notice` line from [`LICENSE`](LICENSE) and credit David Petry.
- **Content** (the writing, exercise PDFs, prompt book, Suno toolkit, artwork,
  photos and music): **all rights reserved**. The free PDFs may be downloaded
  for your own practice.
- Commercial use needs permission. Third-party fonts and code keep their own
  licences, listed in [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).
