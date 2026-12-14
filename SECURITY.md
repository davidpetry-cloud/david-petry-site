# Security

## What protects this site

The site is served from Cloudflare, which publishes the `public/` folder
only. Every page is served with a strict Content-Security-Policy (set in
`public/_headers`) that starts from nothing (`default-src 'none'`) and
allows only what each page needs, plus HTTPS-only (`Strict-Transport-Security`),
`Referrer-Policy: no-referrer` (links out don't reveal where visitors came
from), `X-Frame-Options`, `X-Content-Type-Options`,
`Cross-Origin-Opener-Policy` and a `Permissions-Policy` that switches off
the camera, microphone, location, payment and USB for every page. No other
site may frame any page.

| Page | Policy | What it means |
|---|---|---|
| Home, Music, Exercises | `script-src 'self'`, `style-src 'self'`, `connect-src 'none'` | Only this site's own script and style files run; no inline scripts, `onclick=` attributes or inline styles; and the pages can't send data anywhere. |
| Suno Prompt Toolkit | `default-src 'none'`; scripts: one inline loader pinned by SHA-256 hash, plus the `blob:` files it unpacks | Nothing is loaded from other sites: React, the runtime and the fonts are packed inside the page. The runtime needs `'unsafe-eval'` and inline styles, so its policy is necessarily looser than the other pages', but no outside or injected script can run. |

Tested by injecting inline scripts, outside scripts and `onerror=`
handlers, and by trying to send data out: all blocked on every page. The
automated tests (`tests/site.test.mjs`, run on every pull request) check
every header value, load every page and the toolkit with no policy
violations, confirm private files are never published, and fail when
`security.txt` expires, so a protection can't quietly disappear.

The site uses no cookies, accounts, analytics or trackers, and collects no
personal data. Two preferences are kept in your own browser only, and only
when it allows: light or dark theme, and whether Spec mode is on. Nothing
is sent anywhere; the policy blocks the pages from making network requests.

## Reporting a vulnerability

Spotted something that looks off? Thank you. I'd much rather hear about it quietly first than watch the whole neighbourhood find out.

Please use GitHub's private vulnerability reporting: **[report it here](https://github.com/davidpetry-cloud/david-petry-site/security/advisories/new)**. Only I (and GitHub) can see what you send. No email address, no public issue, no fuss.

A good report says what you found, where you found it, and how to make it happen again. Screenshots and rough notes are welcome; it doesn't need to be polished.

### What's in scope

This repository and the site at https://www.davidpetry.workers.dev/ (and the old addresses, https://david-petry-site.davidpetry.workers.dev/ and https://david-petry.netlify.app/, which forward there).

Other people's sites, and the services this project runs on (GitHub, Netlify, Cloudflare, npm and the like), are out of scope here; please report those to their owners.

### What to expect

Reports are welcome, and I'll credit you in the fix if you'd like (or keep you anonymous if you'd rather). Mistakes in the content itself, such as a wrong fact or a typo, aren't security problems: an ordinary issue is the right place for those.

If private reporting isn't available to you for any reason, you can reach me through https://www.davidpetry.workers.dev/ instead. The same reporting link is listed at `/.well-known/security.txt`.
