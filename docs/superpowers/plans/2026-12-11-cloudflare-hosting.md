# Cloudflare hosting move: plan

Spec: `docs/superpowers/specs/2026-12-11-cloudflare-hosting-design.md`.
Native execution in one session; one review at the end.

Security layers (per the standard): published-folder allowlist (`public/`),
strict per-page CSP from `default-src 'none'`, toolkit's own pinned policy
replacing the page policy, no-referrer, HSTS, nosniff, COOP,
Permissions-Policy, frame-ancestors 'none', security.txt, and tests in CI
so none of it can silently disappear.

1. **Tests first** (`package.json` with Playwright pinned and a lockfile;
   `tests/serve.mjs` serving `public/` under `_headers` the way Cloudflare
   does: path rules with `*`, `! Header` detach, `/page` → `page.html`,
   `404.html` for misses). `tests/site.test.mjs` asserts: every page and the
   toolkit load with no CSP violations or page errors; exact headers;
   private files (`CLAUDE.md`, `docs/`, `metronome/`, `art/build-score.py`,
   `netlify.toml`, `_headers`) are 404; `/music` and `/music.html` both
   serve; an unknown path shows the 404 page with status 404 and a link
   home; `security.txt` valid and unexpired; no page names the Netlify
   address. Watch them fail.
2. **Move** the web files into `public/` with `git mv`; point
   `metronome/build.sh` at `../public/metronome.js`.
3. **Add** `public/_headers`, `public/404.html`,
   `public/.well-known/security.txt`, `wrangler.jsonc`
   (`assets.directory: ./public`, `not_found_handling: 404-page`), and the
   GitHub Actions test workflow (as in the Explorer).
4. **Replace** Netlify URLs with relative links, or the new address for
   `og:` and structured data.
5. **Retire** `netlify.toml`; update `README.md` (including the Netlify
   redirect steps), `SECURITY.md`, `THIRD-PARTY-NOTICES.md` (Playwright, dev only).
6. **Redirect branch** `netlify-redirect` (orphan): `netlify.toml` with
   one 301 rule `/*` → new address `/:splat`. Pushed, not merged.
7. `npm test` green; review; draft PR. Merge only on David's yes.
