# Security

## What protects this site

Every page is served with a strict Content-Security-Policy (set in
`netlify.toml`) plus `X-Frame-Options`, `X-Content-Type-Options`,
`Referrer-Policy`, `Cross-Origin-Opener-Policy` and a `Permissions-Policy`
that switches off the camera, microphone, location, payment and USB for
every page.

| Page | Policy | What it means |
|---|---|---|
| Home, Music, Exercises | `script-src 'self'`, `style-src 'self'`, `connect-src 'none'` | Only this site's own script and style files run; no inline scripts, `onclick=` attributes or inline styles; and the pages can't send data anywhere. |
| Suno Prompt Toolkit | `default-src 'none'`; scripts: one inline loader pinned by SHA-256 hash, plus the `blob:` files it unpacks | Nothing is loaded from other sites: React, the runtime and the fonts are packed inside the page. The runtime needs `'unsafe-eval'` and inline styles, so its policy is necessarily looser than the other pages', but no outside or injected script can run. |

Tested by injecting inline scripts, outside scripts and `onerror=`
handlers, and by trying to send data out: all blocked on every page.

The site uses no cookies, accounts, analytics or trackers, and collects no
personal data.

## Reporting a vulnerability

Spotted something that looks off? Thank you. I'd much rather hear about it quietly first than watch the whole neighbourhood find out.

Please use GitHub's private vulnerability reporting: **[report it here](https://github.com/davidpetry-cloud/david-petry-site/security/advisories/new)**. Only I (and GitHub) can see what you send. No email address, no public issue, no fuss.

A good report says what you found, where you found it, and how to make it happen again. Screenshots and rough notes are welcome; it doesn't need to be polished.

### What's in scope

This repository and the site at https://david-petry.netlify.app/.

Other people's sites, and the services this project runs on (GitHub, Netlify, Cloudflare, npm and the like), are out of scope here; please report those to their owners.

### What to expect

Reports are welcome, and I'll credit you in the fix if you'd like (or keep you anonymous if you'd rather). Mistakes in the content itself, such as a wrong fact or a typo, aren't security problems: an ordinary issue is the right place for those.

If private reporting isn't available to you for any reason, you can reach me through https://david-petry.netlify.app/ instead.
