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
   repository folder, docs and notes included. The new setup publishes the
   web files only (pages, `site.css`, `site.js`, `js/`, `fonts/`, images,
   the PDFs and the metronome build). Repository notes, `docs/`,
   `metronome/` source, `art/` build scripts and config stay private.
2. **Headers move from `netlify.toml` to `_headers`, tightened to the
   security standard (layer 2):**
   - pages: `default-src 'none'`, then only `'self'` for scripts, styles,
     images, fonts and media; `connect-src 'none'`; `base-uri 'none'`;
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

New address: `https://david-petry.davidpetry.workers.dev/` (Cloudflare's
free address; the name is set in `wrangler.jsonc`). A custom domain can be
added later without changing the site.

## Steps only David can do

- In Cloudflare: Workers & Pages → Create → import the
  `david-petry-site` repository (once). After that, every merge to `main`
  deploys, and every pull request gets a preview.
- After the move: update links on the résumé, LinkedIn and anywhere else
  that points to the Netlify address.
- The old Netlify address keeps showing the last published version until
  it is deleted. When credits reset, one last Netlify deploy (15 credits)
  could turn it into a redirect to the new address; David decides.

## Not in this change

The console redesign. It follows as its own design, built on this hosting.
