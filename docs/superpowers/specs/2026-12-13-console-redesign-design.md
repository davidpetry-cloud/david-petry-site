# Console redesign: design

Status: draft for David's approval (2026-12-13).

## Intent and the why

David's site should feel like what he does: an audio engineer's mixing
console, built by someone who also designs interfaces. Visitors should
feel both crafts at once (the studio in the materials, the designer in
the details) while the site still reads quickly. David's words: more
texture, depth, angles that create perspective, and proper colour
coordination; backgrounds that give depth; a design that is fun to
experience and to look at; UX and UI designer hints throughout.

Decisions David made (2026-12-11 to 2026-12-13):

- Light mode palette: **B, Linen & Navy**.
- Direction: **studio and hardware, like a mixing console**.
- How far: **B, console modules** (not subtle materials only, not a full
  channel-strip layout).
- Designer marks: **A, his UX/UI craft on show**, and they live behind a
  **"Spec mode" switch, off by default** (option B).
- Build approach: **1, CSS-first**.
- Hosting: Cloudflare Workers (done, #40–#45), so no deploy budget.

The throwaway mockup of 2026-12-11 (screws, bevels, tilted drum card,
recessed contact wells, LED status dot, scribble-strip tag, raised-cap
buttons, LED meters on the stat boxes) is the visual starting point; its
screenshots are in `2026-12-13-console-mockup/` next to this file (light
and dark, hero and lower page). Its strength is the target: clearly a
console, never a toy (screws small and quiet, tilt slight).

**Checkpoint (Claude's call):** the build starts with the materials,
palette and parts on the home page only, published as a pull-request
preview for David's yes, before the rest of the pages and the fun parts
are built. That is the "mockup when the look is David's to decide".

## Goals

1. **Materials:** every section reads as a panel on a console: brushed-metal
   grain, a bevelled edge, corner screws, and a soft drop onto the chassis.
2. **Depth:** a three-layer background that moves at different speeds as
   the page scrolls:
   - far: a studio wall of acoustic diffusers (soft, low contrast);
   - middle: the console chassis, with two warm pools of lamp light;
   - near: the panels themselves.
3. **Perspective:** the hero's right-hand column (drum, status, contact)
   tilts back slightly like a meter bridge; it straightens on hover/focus.
4. **Colour coordination like a console:** one panel colour per theme, then
   a small set of colours with jobs, used the same way on every page and
   in both themes. The jobs follow today's tokens, which is what David saw
   and chose in the Linen & Navy preview (Claude's call; see "Calls"):
   - `--amber` = **rust** (light) / **amber** (dark): the main accent:
     section labels, links, headings' italic words, primary buttons, the
     VU needle, "Let's talk";
   - `--teal` = **navy** (light) / **teal** (dark): status and signal:
     LEDs, dots, rings, focus;
   - meter colours (green, amber, red) only inside meters;
   - the drum-exercise category colours (`--cat-*`) stay as they are.
5. **Console parts on the existing pieces** (no new content):
   - section labels (`.section-label`) become scribble strips (a tape
     label with a hand-lettered feel, using the existing mono font);
   - primary buttons become raised caps; ghost buttons become flat caps;
   - tags become small rubber-cap chips;
   - the stat boxes (`.proof-stat`) get an LED meter along the bottom;
   - "Currently accepting new projects" gets a glowing green LED;
   - the contact links sit in recessed wells;
   - each card (project, service, lesson, credential, education) gets a
     small knob in its corner.
6. **Fun, all optional to notice:**
   - each section's LED lights when the section scrolls into view;
   - a VU meter in the hero whose needle swings with scroll speed and
     settles back when scrolling stops;
   - the scroll-progress indicator is a fader cap on a slot along the
     right edge (desktop) or the top (phone);
   - a card's knob turns a notch on hover or keyboard focus.
7. **Spec mode:** a switch on the nav, styled as a console's solo button
   labelled "Spec". Off by default; the choice is remembered per visitor.
   When on, a blueprint layer shows the designer at work:
   - an 8 px layout grid over the page;
   - measurement callouts on buttons and links: real rendered size, e.g.
     "48 × 44 px · touch target ✓ (WCAG 2.5.8)";
   - component names on the main pieces, e.g. "Card / Project",
     "Button / Primary", "Label / Scribble strip";
   - the text contrast ratio on headings and body text, measured live,
     e.g. "11.4 : 1 · AA ✓";
   - a small legend explaining what the marks mean, with a "Turn off"
     button.
   Every number is measured from the live page, so Spec mode can never
   show a claim the page doesn't meet.
8. **Both themes:** light becomes Linen & Navy; dark is the same console in
   a dark studio (today's dark palette, with the console materials).

## Non-goals

- No new content, sections, pages or copy changes (Spec mode's labels
  and legend are the only new words).
- No change to page structure or reading order beyond wrapping elements
  the design needs.
- The Suno toolkit is untouched (it is a sealed bundle with its own policy).
- No sound: the console makes no noise (sound only ever follows a press,
  and nothing here is a sound feature).
- No new fonts, images or third-party code.

## Anti-goals (failure even if it "works")

- Decoration competing with reading: text over busy texture, moving
  things beside paragraphs, low-contrast labels.
- A site that is slow or janky on a mid-range phone.
- Motion for people who asked for none.
- Spec mode that is wrong (a "✓" on something that fails) or that traps
  keyboard focus.
- A console so literal it feels like a toy, or a layout that is harder to
  scan than today's.

## Constraints

From `CLAUDE.md` (all binding):

- **UX and UI protocols:** WCAG 2.2 AA, text contrast at least 5:1 in both
  themes, including text on textured panels and on scribble strips;
  keyboard use with visible focus; screen-reader names for every control;
  nothing by colour alone (the LEDs and meters are decorative, and any
  state they show is also in text); touch targets at least 24 px, aiming
  for 44 px; nothing flashes more than 3 times a second; Nielsen, Norman,
  Gestalt; decoration never competes with reading.
- **Reduced motion** (`prefers-reduced-motion: reduce`): no parallax, no
  tilt, no needle swing, no knob turn, no LED fade (LEDs simply show lit),
  no fader movement beyond its static position. Spec mode still works.
- **Security:** the pages' strict policy stays exactly as it is
  (`script-src 'self'`, `style-src 'self'`, `img-src 'self' data:`,
  `connect-src 'none'`). No inline scripts, styles or `style=""`; scripts
  in `public/js/` wired with `addEventListener`. Spec mode's remembered
  choice uses `localStorage` behind try/catch and the page works without it.
- **Design tokens:** all colours, sizes and effects are tokens in
  `site.css`; the hard-coded gold `rgba(232,160,48,…)` values (7 places)
  become tokens so Linen & Navy reaches everywhere.
- **Performance:** textures are CSS gradients or tiny SVG data patterns
  (no image files); total new CSS plus JS under about 15 KB compressed;
  scroll effects use `transform`/`opacity` only; no layout thrash.
- Tests: `npm test` keeps passing; the policy and page-load tests cover the
  new script.

## Approaches considered

1. **CSS-first (chosen by David).** Materials from CSS and small SVG
   patterns; depth layers with CSS scroll-driven animations where the
   browser supports them and a small script fallback; IntersectionObserver
   for LEDs; Spec mode measures the live page. Very light, themeable for
   free, works without a script for everything but the live extras.
2. A live WebGL scene behind the page. Most immersive, but heavy on phones
   and batteries, blank without its script, hard to keep within reduced
   motion and contrast rules.
3. Photographic textures. Most realistic, but hundreds of KB, blurry on
   sharp screens unless large, and new photos for every colour change.

## Design details

### Palette

Light (Linen & Navy), replacing the sandstone tokens in the
`:root[data-theme="light"]` block (all text pairings checked at 5.24:1 or
better on 2026-12-11):

| Token | Value | Role |
|---|---|---|
| `--bg` | `#eeebe5` | linen page |
| `--bg2` | `#e6e2da` | bands |
| `--bg3` | `#ddd8ce` | deeper bands |
| `--surface` | `#f6f4ef` | panels |
| `--text` | `#1e2433` | body text |
| `--white` | `#121826` | headings |
| `--muted` | `#4f5566` | secondary text |
| `--muted2` | `#454b5c` | secondary text |
| `--amber` | `#7d4010` | rust: the hot path |
| `--teal` | `#1f3f73` | navy: links, LEDs |

Dark keeps today's tokens; console materials add their own tokens per
theme (panel highlight and shadow, screw head, grain opacity, lamp glow,
LED on/off, meter green/amber/red, blueprint line colour for Spec mode).
Every new colour that carries text is checked at 5:1 or better.

### Layers and depth

- The far and middle layers are fixed backgrounds drawn by CSS on
  `body::before` / `body::after` (the film grain already uses one of these;
  it moves to the panel material).
- Parallax: the far layer moves at about 0.15× scroll and the middle at
  about 0.3×, via `animation-timeline: scroll()` where supported, else a
  `requestAnimationFrame` script that sets a single custom property.
- Panels sit on the chassis with a layered shadow; on hover a panel lifts
  by 1–2 px (no lift with reduced motion).

### Perspective

- The hero aside tilts with `perspective` and `rotateX` of about 6°,
  straightening on hover or when anything inside has focus. Below 900 px
  wide, no tilt.

### Fun parts

- **LEDs:** one per section label; lit (with a 300 ms fade) when the
  section is 30% in view; stays lit.
- **VU meter:** a small meter in the hero aside; the needle angle follows
  smoothed scroll speed, capped, and falls back over about 600 ms. Purely
  decorative (`aria-hidden`).
- **Fader:** replaces the visual of the scroll progress; decorative; the
  page's own scroll bar and the back-to-top link stay the real controls.
- **Knobs:** decorative; rotate 30° on card hover/focus-within.

### Spec mode

- **Switch:** a `<button aria-pressed>` in the nav on all three pages and
  the 404 page, visible label "Spec", accessible name "Spec mode: show
  design annotations". At least 44 px tall.
- **On:** adds a class on `<html>`; a script builds the annotations as
  absolutely positioned elements in one overlay container
  (`aria-hidden="true"`, since they duplicate what the page already is),
  plus the legend panel, which is a real region (`role="region"`,
  `aria-label="Spec mode legend"`) with the "Turn off" button.
- **Live measures:** sizes from `getBoundingClientRect`; contrast from
  computed colours, with the background resolved through ancestors.
  Annotations update on resize and theme change.
- **Pass and fail are honest:** each mark shows a tick or a cross with
  the number, so nothing relies on colour alone.
- **Contrast rule (Claude's call):** text is measured against the colour
  actually under it: translucent backgrounds are composited over what is
  beneath them, down to the page colour. Where a gradient or texture sits
  behind text, the measure uses its darkest (dark theme: lightest) stop,
  the worst case, and the mark says "worst case". If a background can't
  be resolved, the mark says "not measured", never a tick.
- **Thresholds (Claude's call):** contrast ✓ at 5:1 or more (the site's
  own rule, stricter than AA's 4.5:1). Targets: "✓ 44 px+" at 44 or more,
  "✓ AA (24 px+)" at 24–43, ✗ below 24. Inline text links are not
  annotated (WCAG 2.5.8 exempts them); Spec mode annotates buttons, nav
  links, card actions and the switch itself.
- **No ✗ ships (Claude's call):** anything Spec mode would mark ✗ is a
  real failure of the site's protocols and is fixed before merge; a test
  turns Spec mode on for every page and fails on any ✗.
- **Escape** turns Spec mode off when the legend has focus.

### Pages (Claude's calls)

The three hand-written pages and `404.html` share the console look through
the shared component classes:

- **All four pages:** palette, panel materials, depth layers, raised-cap
  buttons, scribble-strip labels with LEDs, tags as caps, the fader
  scroll indicator (added to the pages that lack one, decorative), and the
  Spec switch.
- **Knobs:** on every card type: home's project, service, lesson,
  credential and education cards (`.edu-card`), and music's `.ed-card`
  and `.eng-card`. Not on the exercise list rows (`.ex-item`): they are a
  dense list to scan, and knobs there would compete with reading.
- **Section labels:** every visible `.section-label` gets an LED,
  including music's sub-heading labels, so the rule is one look for one
  component. Hidden labels stay hidden.
- **Metronome (exercises page):** restyled as a console module by CSS
  only, through its existing classes; the Dart code is not changed.
- **Home only:** VU meter and the tilted hero aside.

## Calls Claude made for David to check

1. Colour jobs follow today's tokens in both themes (labels and links stay
   rust/amber, status and LEDs navy/teal), matching the Linen & Navy
   preview David chose, so dark mode keeps its current accent colours.
2. A checkpoint preview of the home page before the full build.
3. Spec mode's contrast and target rules above, and no ✗ at launch.
4. Which parts go on which page (above).

## What's left to the builder

- Exact gradient recipes for grain, bevels and screws, within the token
  and contrast rules.
- How sections attach their LED (a pseudo-element on `.section-label` is
  likely enough).
- File split for the new script(s) under `public/js/`.
- The exact Spec mode annotation positions and which elements get them,
  following the list above.

## Amendment (David, 2026-12-13): blacker, for clearer grey text

After launch, David found the grey supporting text "barely passes" and
chose "blacker". Grey text (`--muted`, `--muted2`) is now held to 7:1
(WCAG AAA) by the contrast test; everything else stays at 5:1.

- Light: `--muted2 #2f3442`, `--muted #3a3f4d` (near-black greys).
- Dark: blacker, more solid panels (`--card rgba(10,12,18,.80)`,
  `--card-2 rgba(8,10,15,.85)`, `--card-hover rgba(16,19,28,.84)`),
  dimmer lamp and glow (`--lamp .06`, `--glow-a .09`), and slightly lighter
  greys (`--muted2 #b8c0d6`, `--muted #aab3cc`).
- Measured on the services cards: weakest grey 4.4 → 7.4 : 1 (dark),
  6.2 → 8.8 : 1 (light).

## Amendment (David, 2026-12-14): a solid page background

David asked for the page background to go back to one solid colour: the
"3D texture" he had in mind was something else entirely. Removed in both
themes: the acoustic-diffuser stripes and top glow (`body::before`), the
lamp pools (`main::before`) and the film grain (`body::after`), with their
tokens. The panels, LEDs, VU meter, fader, knobs and Spec mode stay. A test
now checks every page in both themes has no background layers. The 404
page's link row moved 28 px clear of the button above it, whose glow had
been spilling under the text.

## Amendment (David, 2026-12-14): dark panels lighter than the page

With the background solid, dark-mode panels were the same colour as the
page (1.01:1), so depth came only from the thin bevels. Panels are now a
deep slate a clear step lighter than the page: `--card #181e2b`,
`--card-2 #151a26`, `--card-hover #1d2433` (at least 1.15:1 against
`--bg`, checked by a test). The dark greys went up a shade
(`--muted2 #c2c9dc`, `--muted #b6bed4`) so grey text on the lighter panels
still reaches 7:1. Light mode is unchanged.
