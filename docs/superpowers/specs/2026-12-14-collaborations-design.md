# Collaborations section: short design

Approved by David on 2026-12-14 ("yes, build the collaborations section").

## Why

Show people who might make something with David (creators, artists,
producers, teachers, organisations) what it is like to collaborate with
him, and invite them in. Audience: collaborators (David, 2026-12-14), not
employers or one-off clients.

## What

- **Where:** a new section on the home page, `#collaborations`, right
  after Projects and before "Where I can help", with a nav link
  ("Collabs", short so the nav still fits). On the Music page, the
  "Shared the Stage" block gains one line pointing to it.
- **First card** (from David, 2026-12-14):
  - **The Technology of Prayer: Mastering the Science of Influencing
    Reality**, *The Remembering with Simone Wright*, YouTube, 2026.
  - Role: wrote and produced the music, *The Remembering (Integration and
    Renewal)* (checked on Spotify: by David "Dave" Petry, 4:49).
  - The series' closing line is left off: it's a spoiler (David,
    2026-12-14).
  - Links, with share tags removed: Spotify
    `https://open.spotify.com/track/3B1SCogbCS9LQapz9DZ8Q7`, the episode
    `https://www.youtube.com/watch?v=nQQKDNiuifs`, the series
    `https://www.youtube.com/@TheRememberingwithSimoneWright`. They open in
    a new tab, as the project links do, and their accessible names say so.
- **Invitation** closing the section, in the existing call-to-action band:
  a question in David's playful voice and a "Let's make something" button
  to `#contact`. A second link points to the musicians list on the Music
  page ("Collaborators & Colleagues").
- **Title:** plainly "Collaborations" (David, 2026-12-14: no "Made
  together"); no separate small label, which would only repeat it.
- **Growing it:** the cards reuse the project-card grid, which looks right
  with one card or many; a new entry is a few lines of HTML.

## Rules

- Reuse existing classes and tokens; no inline styles or scripts; no
  embedded players (plain links), so the CSP and the no-tracking promise
  stay as they are.
- Text at least 5:1, grey text 7:1 (the contrast sweep covers the new
  section automatically); keyboard and screen-reader friendly.
- Truthful: only what David supplied or was checked; no invented results
  or quotes.

## Not now

The resume PDF (less useful for collaborators) and testimonials (need
permission).

## Approaches

Home page (picked: everyone sees it, beside Projects, shows range) versus
the Music page (fewer visitors; non-music work wouldn't fit).
