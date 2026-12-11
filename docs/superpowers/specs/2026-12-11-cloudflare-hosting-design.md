# Move the site from Netlify to Cloudflare Workers: short design

David, 2026-12-11: "lets use something that is constantly free ... this
netlify thing is disruptive", then "use Cloudflare Workers".

## Why

Netlify's Free plan charges 15 of 300 monthly credits per production
deploy, and when the credits run out, nothing can go live until the reset.
Cloudflare Workers with static assets is free with no deploy credits, and
it is already proven here: the Lydian Chromatic Explorer runs on it.

## Approaches

- **Cloudflare Workers with static assets (chosen).** Free, sends the
  site's security headers from a `_headers` file, same setup as the
  Explorer.
- GitHub Pages: free, but it cannot send HTTP headers, so the strict
  content policy, the frame block and the Suno toolkit's hash pin would be
  lost or weakened. Ruled out by the security standard.
- Stay on Netlify and wait for resets: the disruption David wants gone.

## What changes

1. **Only the site is published.** Today Netlify publishes the whole
   repository folder, docs and notes included. The web files move into
   `public/` (pages, `site.css`, `site.js`, `js/`, `fonts/`, the score
   SVGs, images, the PDFs and the metronome build), and only `public/` is
   published, so a new private file can never go live by accident. Repository notes, `docs/`,
   `metronome/` source, `art/` build scripts and config stay private.
2. **Headers move from `netlify.toml` to `_headers`, tightened to the
   security standard (layer 2):**
   - pages: `default-src 'none'`, then only `'self'` for scripts, styles,
     images (plus `data:`, which `site.css` uses for small inline SVG
     patterns), fonts and media; `connect-src 'none'`; `base-uri 'none'`;
     `form-action 'none'`; `frame-ancestors 'none'`;
     `upgrade-insecure-requests`. `data:` images stay only if a page needs
     them (the tests decide).
   - the Suno toolkit keeps its own policy and SHA-256 pin, replacing (not
     adding to) the page policy.
   - `Referrer-Policy: no-referrer`, `Strict-Transport-Security`, plus the
     existing `nosniff`, `Permissions-Policy` and `Cross-Origin-Opener-Policy`.
3. **`/.well-known/security.txt`** pointing to GitHub's private
   vulnerability reporting, expiring in a year.
4. **Addresses:** links and page metadata that name
   `david-petry.netlify.app` become relative links, or the new address
   for `og:url`, `og:image` and the structured data.
5. **Automated checks:** a small test suite (Node's test runner plus
   Playwright, as in the Explorer) serves the published folder under the
   real `_headers` and checks every page loads with no policy violations,
   the toolkit renders, private files are not served, and `security.txt`
   is valid and unexpired. It runs on every pull request.
6. **Netlify is retired:** `netlify.toml` is removed and `CLAUDE.md`,
   `README.md` and `SECURITY.md` describe Cloudflare.

## Address

New address: `https://david-petry-site.davidpetry.workers.dev/` (Cloudflare's
free address; the name is set in `wrangler.jsonc`). A custom domain can be
added later without changing the site.

## Steps only David can do

- In Cloudflare: Workers & Pages → Create → import the
  `david-petry-site` repository (once). After that, every merge to `main`
  deploys, and every pull request gets a preview.
- After the move: update links on the résumé, LinkedIn and anywhere else
  that points to the Netlify address.
- After the credit reset: in Netlify, set the production branch to
  `netlify-redirect` and stop builds (exact steps in `README.md`).

## The old address redirects (David, 2026-12-11: "yes, add it")

A separate branch, `netlify-redirect`, holds only a Netlify config with one
rule: every path on `david-petry.netlify.app` answers with a permanent
redirect (301) to the same path on the new address. A click on an old
link lands on the same page of the new site, with no extra step; search
engines learn the move. It needs one last Netlify deploy (15 credits), so
it is switched on after the monthly reset; until then the old address
keeps showing the current site, so no link is dead. With builds stopped,
merges to `main` never spend Netlify credits again.

A timed "we've moved" page was ruled out: slower, and a timed redirect
takes control of timing away from visitors (WCAG 2.2.1).

## UX and UI protocols for this move (David, 2026-12-11)

- **Invisible to visitors:** the site looks and behaves the same; old
  paths keep working (`/music` and `/music.html` both open the page).
- **A friendly 404 page** in the site's own style, with a way home, under
  the same strict policy.
- **Accessibility holds:** WCAG 2.2 AA; the tests check every page loads
  cleanly under the new policy.
- The full protocol list lives in `CLAUDE.md` ("UX and UI protocols").

## Not in this change

The console redesign. It follows as its own design, built on this hosting.
