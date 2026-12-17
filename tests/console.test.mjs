// The console redesign: palette, materials, depth, the playful parts and
// Spec mode, checked in a real browser under the site's real headers.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';

let server, browser;
before(async () => { server = await startServer(); browser = await chromium.launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const PAGES = ['/', '/music', '/drum-exercises', '/accessibility', '/lydian-valley', '/no-such-page'];

// Open a page in a theme; reduced: true asks for reduced motion.
async function open(path, { theme = 'dark', width = 1280, height = 800, reduced = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await ctx.addInitScript((t) => { try { localStorage.setItem('dp-theme', t); } catch {} }, theme);
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(String(e)));
  await page.goto(server.url + path, { waitUntil: 'networkidle' });
  page.done = () => ctx.close();
  return page;
}

// Make sure the measuring script is on the page (pages load it from Task 6).
async function withMeasure(page) {
  if (!(await page.evaluate(() => !!window.SpecMeasure))) await page.addScriptTag({ url: '/js/spec-measure.js' });
}

test('light mode uses the Linen & Navy tokens', async () => {
  const page = await open('/', { theme: 'light' });
  const want = { '--bg': '#eeebe5', '--bg2': '#e6e2da', '--bg3': '#ddd8ce', '--surface': '#f6f4ef', '--text': '#1e2433',
    '--white': '#121826', '--muted': '#3a3f4d', '--muted2': '#2f3442', '--amber': '#7d4010', '--teal': '#1f3f73' };
  const got = await page.evaluate((names) => Object.fromEntries(names.map((n) =>
    [n, getComputedStyle(document.documentElement).getPropertyValue(n).trim()])), Object.keys(want));
  assert.deepEqual(got, want);
  await page.done();
});

test('no hard-coded gold remains outside the dark token block', async () => {
  const css = await readFile(new URL('../public/site.css', import.meta.url), 'utf8');
  const lightStart = css.indexOf(':root[data-theme="light"]');
  const outside = css.slice(lightStart);
  assert.doesNotMatch(outside, /rgba\(232,\s*160,\s*48/);
});

test('spec-measure maths', async () => {
  const page = await open('/');
  await withMeasure(page);
  const r = await page.evaluate(() => ({
    bw: SpecMeasure.contrastRatio('#000', '#fff'),
    grey: SpecMeasure.contrastRatio('#777', '#fff'),
    mix: SpecMeasure.composite({ r: 0, g: 0, b: 0, a: 0.5 }, { r: 255, g: 255, b: 255, a: 1 }),
  }));
  assert.ok(Math.abs(r.bw - 21) < 0.01, String(r.bw));
  assert.ok(Math.abs(r.grey - 4.48) < 0.01, String(r.grey));
  for (const k of ['r', 'g', 'b']) assert.ok(Math.abs(r.mix[k] - 128) <= 1, JSON.stringify(r.mix));
  assert.equal(r.mix.a, 1);
  await page.done();
});

// Every visible piece of text, measured against what is really behind it.
export async function lowContrast(page) {
  await withMeasure(page);
  return page.evaluate(() => {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
    // Grey supporting text (--muted, --muted2) is held to 7:1 (WCAG AAA,
    // David 2026-12-13: "the grey barely passes"); everything else to 5:1.
    const c2d = document.createElement('canvas').getContext('2d');
    const rgb = (v) => { c2d.fillStyle = '#000'; c2d.fillStyle = v; return c2d.fillStyle; };
    const root = getComputedStyle(document.documentElement);
    const greys = new Set(['--muted', '--muted2'].map((t) => rgb(root.getPropertyValue(t).trim())));
    const bad = [];
    for (const el of document.querySelectorAll('body *')) {
      if (!['A', 'P', 'SPAN', 'H1', 'H2', 'H3', 'H4', 'LI', 'DIV', 'BUTTON', 'EM', 'STRONG', 'SMALL', 'LABEL', 'DT', 'DD', 'TD', 'TH', 'FIGCAPTION', 'SUMMARY', 'B', 'I', 'TIME', 'OUTPUT'].includes(el.tagName)) continue;
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const cs = getComputedStyle(el);
      const box = el.getBoundingClientRect();
      if (cs.visibility === 'hidden' || cs.display === 'none' || box.width === 0 || box.height === 0 || box.bottom < -50) continue;
      if (el.closest('[aria-hidden="true"], .skip-link, .spec-layer')) continue;
      const m = SpecMeasure.textContrast(el);
      if (m.ratio === null) { bad.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} not measured`); continue; }
      const floor = greys.has(rgb(cs.color)) ? 7 : 5;
      if (m.ratio < floor) bad.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} "${el.textContent.trim().slice(0, 30)}" ${m.ratio.toFixed(2)} (needs ${floor})`);
    }
    return bad;
  });
}

test('every text is 5:1, grey text 7:1, in both themes', async () => {
  const bad = [];
  for (const theme of ['dark', 'light']) {
    for (const path of PAGES) {
      const page = await open(path, { theme });
      for (const line of await lowContrast(page)) bad.push(`${theme} ${path} ${line}`);
      await page.done();
    }
  }
  assert.deepEqual(bad, []);
});

test('cards are console panels with screws and a knob', async () => {
  for (const theme of ['dark', 'light']) {
    const page = await open('/', { theme });
    const r = await page.evaluate(() => ['.project-card', '.service-card', '.lesson-card', '.cred-card', '.edu-card'].map((q) => {
      const cs = getComputedStyle(document.querySelector(q));
      return { q, shadow: cs.boxShadow, image: cs.backgroundImage };
    }));
    for (const c of r) {
      assert.match(c.shadow, /inset/, `${theme} ${c.q} bevel`);
      assert.ok(c.shadow.split(/,(?![^()]*\))/).length >= 3, `${theme} ${c.q} layered shadow`);
      assert.match(c.image, /data:image\/svg\+xml/, `${theme} ${c.q} screws and knob`);
    }
    await page.done();
  }
});

test('section labels are scribble strips with an LED', async () => {
  const page = await open('/');
  await withMeasure(page);
  const res = await page.evaluate(() => {
    const el = [...document.querySelectorAll('.section-label')].find((e) => e.getBoundingClientRect().height > 0);
    const cs = getComputedStyle(el), led = getComputedStyle(el, '::before');
    return { radius: parseFloat(cs.borderTopLeftRadius), bg: SpecMeasure.parseColor(cs.backgroundColor).a,
      ledW: parseFloat(led.width), ledR: led.borderRadius };
  });
  assert.ok(res.radius <= 4, `tape corners, got ${res.radius}`);
  assert.equal(res.bg, 1, 'tape is opaque');
  assert.ok(res.ledW >= 6);
  assert.equal(res.ledR, '50%');
  await page.done();
});

test('stat boxes have an LED meter', async () => {
  const page = await open('/');
  const m = await page.evaluate(() => {
    const cs = getComputedStyle(document.querySelector('.proof-stat'), '::before');
    return { content: cs.content, image: cs.backgroundImage, h: parseFloat(cs.height) };
  });
  assert.notEqual(m.content, 'none');
  assert.match(m.image, /linear-gradient/);
  assert.ok(m.h > 0 && m.h <= 6, String(m.h));
  await page.done();
});

test('the page background is one solid colour, with no texture or glow layers', async () => {
  for (const path of PAGES) for (const theme of ['dark', 'light']) {
    const page = await open(path, { theme });
    const layers = await page.evaluate(() => {
      const main = document.querySelector('main');
      const look = (el, pseudo) => {
        const cs = getComputedStyle(el, pseudo);
        return { content: cs.content, image: cs.backgroundImage };
      };
      return {
        body: getComputedStyle(document.body).backgroundImage,
        html: getComputedStyle(document.documentElement).backgroundImage,
        bodyBefore: look(document.body, '::before'),
        bodyAfter: look(document.body, '::after'),
        mainBefore: main ? look(main, '::before') : null,
      };
    });
    const empty = (l) => !l || l.content === 'none' || l.image === 'none';
    assert.equal(layers.body, 'none', `${theme} ${path} body`);
    assert.equal(layers.html, 'none', `${theme} ${path} html`);
    for (const k of ['bodyBefore', 'bodyAfter', 'mainBefore']) {
      assert.ok(empty(layers[k]), `${theme} ${path} ${k}: ${JSON.stringify(layers[k])}`);
    }
    await page.done();
  }
});

test('dark mode: panels sit a clear step lighter than the page', async () => {
  const page = await open('/', { theme: 'dark' });
  const res = await page.evaluate(() => {
    const M = window.SpecMeasure;
    const page = M.parseColor(getComputedStyle(document.body).backgroundColor);
    return ['.service-card', '.project-card', '.proof-stat'].map((sel) => {
      const el = document.querySelector(sel);
      const c = M.composite(M.parseColor(getComputedStyle(el).backgroundColor), page);
      return [sel, M.contrastRatio(c, page), M.luminance ? M.luminance(c) > M.luminance(page) : null];
    });
  });
  for (const [sel, ratio] of res) assert.ok(ratio >= 1.15, `${sel} only ${ratio.toFixed(2)}:1 against the page`);
  await page.done();
});

test('buttons stay big enough to press', async () => {
  const page = await open('/');
  const small = await page.evaluate(() => [...document.querySelectorAll('.btn-primary, .btn-ghost, .nav-cta')]
    .filter((e) => e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().height < 44).map((e) => e.textContent.trim()));
  assert.deepEqual(small, []);
  await page.done();
});

test('no sideways scroll at 320 px', async () => {
  for (const theme of ['dark', 'light']) {
    const page = await open('/', { theme, width: 320, height: 640 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, theme);
    await page.done();
  }
});

test('reduced motion: the drum column holds still', async () => {
  const page = await open('/', { reduced: true });
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.hero-aside')).transform), 'none');
  await page.done();
});

test('the drum column tilts back and straightens on focus', async () => {
  const page = await open('/');
  await page.waitForTimeout(1600);
  const t = () => page.evaluate(() => getComputedStyle(document.querySelector('.hero-aside')).transform);
  assert.match(await t(), /^matrix3d\(/, 'tilted back in 3D');
  await page.focus('#drumStrike');
  await page.waitForTimeout(700);
  assert.match(await t(), /^(none|matrix\(1, 0, 0, 1, 0, 0\)|matrix3d\(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1\))$/);
  await page.done();
});

test('no tilt on phones', async () => {
  const page = await open('/', { width: 390, height: 844 });
  await page.waitForTimeout(1600);
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.hero-aside')).transform), 'none');
  await page.done();
});

test('LEDs light as their sections arrive', async () => {
  const page = await open('/');
  const lit = () => page.evaluate(() => document.querySelector('#services .section-label').classList.contains('is-lit'));
  assert.equal(await lit(), false);
  await page.evaluate(() => document.querySelector('#services').scrollIntoView({ behavior: 'instant' }));
  await page.waitForTimeout(400);
  assert.equal(await lit(), true);
  await page.done();
});

const needle = (page) => page.evaluate(() => getComputedStyle(document.querySelector('.vu-needle')).transform);

test('reduced motion: LEDs already lit and the needle still', async () => {
  const page = await open('/', { reduced: true });
  const unlit = await page.evaluate(() => [...document.querySelectorAll('.section-label')]
    .filter((e) => e.getBoundingClientRect().height > 0 && !e.classList.contains('is-lit')).length);
  assert.equal(unlit, 0);
  const rest = await needle(page);
  for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 600); await page.waitForTimeout(16); }
  assert.equal(await needle(page), rest);
  await page.done();
});

test('the VU needle swings with scrolling and settles back', async () => {
  const page = await open('/');
  const rest = await needle(page);
  let moved = false;
  for (let i = 0; i < 10 && !moved; i++) {
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(30);
    moved = (await needle(page)) !== rest;
  }
  assert.ok(moved, 'needle moved while scrolling');
  await page.waitForTimeout(1500);
  assert.equal(await needle(page), rest);
  await page.done();
});

test('the VU meter and fader are hidden from screen readers', async () => {
  const page = await open('/');
  const r = await page.evaluate(() => ['.vu', '.fader'].map((q) => document.querySelector(q)?.getAttribute('aria-hidden')));
  assert.deepEqual(r, ['true', 'true']);
  await page.done();
});

test('the fader cap travels with the page', async () => {
  const page = await open('/');
  const cap = () => page.evaluate(() => document.querySelector('.fader-cap').getBoundingClientRect().top);
  const a = await cap();
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(300);
  assert.ok((await cap()) > a + 50, 'cap moved down');
  await page.done();
});

test('a card knob turns on keyboard focus', async () => {
  const page = await open('/');
  const img = () => page.evaluate(() => getComputedStyle(document.querySelector('.project-card')).backgroundImage);
  const a = await img();
  await page.focus('.project-card a');
  await page.waitForTimeout(100);
  assert.notEqual(await img(), a);
  await page.done();
});

test('LEDs fade once, never flash', async () => {
  const page = await open('/');
  const n = await page.evaluate(() => getComputedStyle(document.querySelector('.section-label'), '::before').animationIterationCount);
  assert.notEqual(n, 'infinite');
  await page.done();
});

test('the console reaches every page', async () => {
  for (const path of ['/music', '/drum-exercises', '/no-such-page']) {
    const page = await open(path, { reduced: true });
    const r = await page.evaluate(() => {
      const label = [...document.querySelectorAll('.section-label')].find((el) => el.offsetParent);
      const led = label ? getComputedStyle(label, '::before') : null;
      return {
        fader: !!document.querySelector('.fader[aria-hidden="true"]'),
        script: [...document.scripts].some((s) => /\/js\/console\.js$/.test(s.src)),
        js: document.documentElement.classList.contains('console-js'),
        led: led ? led.content !== 'none' && led.backgroundColor !== 'rgba(0, 0, 0, 0)' : true,
      };
    });
    assert.deepEqual(r, { fader: true, script: true, js: true, led: true }, path);
    assert.deepEqual(page.errors, [], path);
    await page.done();
  }
});

test('music cards are panels with screws and a knob', async () => {
  const page = await open('/music');
  for (const sel of ['.ed-card', '.eng-card']) {
    const bg = await page.$eval(sel, (el) => getComputedStyle(el).backgroundImage);
    assert.ok((bg.match(/data:image\/svg/g) || []).length >= 4, sel + ': ' + bg.slice(0, 80));
  }
  await page.done();
});

test('exercise rows stay plain', async () => {
  const page = await open('/drum-exercises');
  const r = await page.$eval('.ex-item', (el) => ({
    bg: getComputedStyle(el).backgroundImage,
    before: getComputedStyle(el, '::before').content,
  }));
  assert.doesNotMatch(r.bg, /data:image\/svg/);
  assert.ok(r.before === 'none' || r.before === 'normal' || r.before === '""', r.before);
  await page.done();
});

test('the metronome is a console module', async () => {
  const page = await open('/drum-exercises');
  const r = await page.$eval('.metro', (el) => ({
    shadow: getComputedStyle(el).boxShadow,
    bg: getComputedStyle(el).backgroundImage,
  }));
  assert.match(r.shadow, /inset/);
  assert.match(r.bg, /data:image\/svg/);
  await page.done();
});

// ---- Spec mode -------------------------------------------------------
const specOn = async (page) => { await page.click('#specToggle'); await page.waitForSelector('.spec-layer .spec-mark'); };

test('Spec mode is off by default and turns on', async () => {
  const page = await open('/');
  assert.equal(await page.getAttribute('#specToggle', 'aria-pressed'), 'false');
  assert.equal(await page.$('.spec-layer'), null);
  await specOn(page);
  assert.equal(await page.getAttribute('#specToggle', 'aria-pressed'), 'true');
  assert.ok(await page.$$eval('.spec-layer .spec-mark', (m) => m.length) > 5);
  assert.equal(await page.getAttribute('.spec-layer', 'aria-hidden'), 'true');
  assert.ok(await page.isVisible('.spec-legend[role="region"][aria-label="Spec mode legend"]'));
  assert.deepEqual(page.errors, []);
  await page.done();
});

test('no ✗ ships', async () => {
  for (const theme of ['dark', 'light']) for (const path of PAGES) {
    const page = await open(path, { theme, reduced: true });
    await specOn(page);
    const bad = await page.$$eval('.spec-mark', (m) => m.map((x) => x.textContent).filter((t) => t.includes('✗')));
    assert.deepEqual(bad, [], `${theme} ${path}`);
    await page.done();
  }
});

test('Spec marks are honest', async () => {
  const page = await open('/', { reduced: true });
  await specOn(page);
  const r = await page.evaluate(() => {
    const btn = document.querySelector('.btn-primary');
    const box = btn.getBoundingClientRect();
    const size = document.querySelector(`.spec-mark[data-kind="size"][data-for="${btn.dataset.specId}"]`).textContent;
    const h1 = document.querySelector('h1');
    const con = document.querySelector(`.spec-mark[data-kind="contrast"][data-for="${h1.dataset.specId}"]`).textContent;
    return { size, w: Math.round(box.width), h: Math.round(box.height), con, ratio: SpecMeasure.textContrast(h1).ratio };
  });
  assert.ok(r.size.includes(`${r.w} × ${r.h}`) && r.size.includes('✓'), r.size);
  assert.ok(r.con.startsWith(r.ratio.toFixed(1) + ' : 1'), `${r.con} vs ${r.ratio}`);
  await page.done();
});

test('Spec mode re-measures when the theme changes', async () => {
  const page = await open('/', { reduced: true });
  await specOn(page);
  const mark = () => page.evaluate(() => document.querySelector(
    `.spec-mark[data-kind="contrast"][data-for="${document.querySelector('h1').dataset.specId}"]`).textContent);
  const before = await mark();
  await page.click('#themeToggle');
  await page.waitForFunction((b) => document.querySelector(
    `.spec-mark[data-kind="contrast"][data-for="${document.querySelector('h1').dataset.specId}"]`)?.textContent !== b, before);
  const after = await mark();
  assert.notEqual(after, before);
  assert.match(after, /✓/);
  await page.done();
});

test('keyboard: Escape turns Spec mode off and returns focus', async () => {
  const page = await open('/');
  await specOn(page);
  await page.focus('.spec-legend button');
  await page.keyboard.press('Escape');
  assert.equal(await page.getAttribute('#specToggle', 'aria-pressed'), 'false');
  assert.equal(await page.$('.spec-layer'), null);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'specToggle');
  assert.equal(await page.$$eval('.spec-mark', (m) => m.length), 0);
  await page.done();
});

test('Spec mode works without storage', async () => {
  const ctx = await browser.newContext();
  await ctx.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }));
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(server.url + '/', { waitUntil: 'networkidle' });
  await specOn(page);
  assert.equal(await page.getAttribute('#specToggle', 'aria-pressed'), 'true');
  await page.click('.spec-legend button');
  assert.equal(await page.getAttribute('#specToggle', 'aria-pressed'), 'false');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('Spec mode is remembered between pages', async () => {
  const page = await open('/');
  await specOn(page);
  await page.goto(server.url + '/music', { waitUntil: 'networkidle' });
  assert.equal(await page.getAttribute('#specToggle', 'aria-pressed'), 'true');
  await page.waitForSelector('.spec-layer .spec-mark');
  await page.done();
});

test('Spec mode fits a 320 px phone', async () => {
  for (const path of PAGES) {
    const page = await open(path, { width: 320, height: 640, reduced: true });
    await specOn(page);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path);
    await page.done();
  }
});

test('the Spec switch is at least 44 px tall on every page', async () => {
  for (const path of PAGES) for (const width of [1280, 390]) {
    const page = await open(path, { width });
    const box = await page.locator('#specToggle').boundingBox();
    assert.ok(box && box.height >= 44 && box.width >= 44, `${path} ${width}: ${JSON.stringify(box)}`);
    assert.equal(await page.getAttribute('#specToggle', 'aria-label'), 'Spec mode: show design annotations');
    await page.done();
  }
});

test('the console stays light: new CSS and JS under 15 KB gzip', async () => {
  const { gzipSync } = await import('node:zlib');
  const { execSync } = await import('node:child_process');
  const g = async (rel) => gzipSync(await readFile(new URL('../' + rel, import.meta.url))).length;
  let base;
  try { base = gzipSync(execSync('git show origin/main:public/site.css', { stdio: ['ignore', 'pipe', 'ignore'] })).length; }
  catch { base = 21455; } // site.css on main before the redesign, gzip bytes
  const js = (await g('public/js/console.js')) + (await g('public/js/spec-mode.js')) + (await g('public/js/spec-measure.js'));
  const total = js + (await g('public/site.css')) - base;
  assert.ok(total <= 15 * 1024, `${total} bytes`);
});

test('the Spec legend never hides the focused control (WCAG 2.4.11)', async () => {
  const page = await open('/', { reduced: true });
  await specOn(page);
  const r = await page.evaluate(async () => {
    const el = document.querySelector('.hero .btn-primary') || document.querySelector('.btn-primary');
    const leg = document.querySelector('.spec-legend').getBoundingClientRect();
    // Park the button behind the legend, then focus it as Tab would.
    scrollBy(0, el.getBoundingClientRect().top - (leg.top + 10));
    const before = el.getBoundingClientRect();
    el.focus();
    await new Promise((res) => setTimeout(res, 100));
    const b = el.getBoundingClientRect();
    const overlap = (a) => a.left < leg.right && leg.left < a.right && a.top < leg.bottom && leg.top < a.bottom;
    return { hiddenBefore: overlap(before), hiddenAfter: overlap(b) };
  });
  assert.equal(r.hiddenBefore, true, 'test setup: the button starts behind the legend');
  assert.equal(r.hiddenAfter, false);
  await page.done();
});

test('Escape closes the open phone menu before Spec mode', async () => {
  const page = await open('/', { width: 390, height: 844, reduced: true });
  await specOn(page);
  await page.click('#navToggle');
  await page.keyboard.press('Escape');
  assert.equal(await page.getAttribute('#specToggle', 'aria-pressed'), 'true');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'navToggle');
  await page.keyboard.press('Escape');
  assert.equal(await page.getAttribute('#specToggle', 'aria-pressed'), 'false');
  await page.done();
});

test('every nav control is on screen on phones (WCAG 1.4.10)', async () => {
  for (const path of PAGES) for (const width of [320, 360, 390]) {
    const page = await open(path, { width, height: 700 });
    const off = await page.evaluate(() => [...document.querySelectorAll('nav a, nav button')]
      .filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden')
      .filter((e) => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth; })
      .map((e) => e.id || e.textContent.trim()));
    assert.deepEqual(off, [], `${path} at ${width}`);
    await page.done();
  }
});

// The worst rendered pixel behind an element's text, with the text hidden.
async function renderedContrast(page, sel) {
  const fg = await page.$eval(sel, (el) => {
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    const c = getComputedStyle(el).color;
    for (const n of [el, ...el.querySelectorAll('*')]) { n.style.setProperty('color', 'transparent', 'important'); n.style.setProperty('text-shadow', 'none', 'important'); }
    return c;
  });
  await page.waitForTimeout(150);
  // Only the content box: text sits there, never on the border or padding.
  const clip = await page.$eval(sel, (el) => {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el), n = (v) => parseFloat(cs[v]) || 0;
    const x = r.left + n('borderLeftWidth') + n('paddingLeft'), y = r.top + n('borderTopWidth') + n('paddingTop');
    return { x, y, width: r.right - n('borderRightWidth') - n('paddingRight') - x, height: r.bottom - n('borderBottomWidth') - n('paddingBottom') - y };
  });
  const shot = (await page.screenshot({ clip })).toString('base64');
  return page.evaluate(async ({ shot, fg }) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + shot; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data; const ratios = [];
    for (let i = 0; i < d.length; i += 16) {
      const bg = { r: d[i], g: d[i + 1], b: d[i + 2], a: 1 };
      ratios.push(SpecMeasure.contrastRatio(SpecMeasure.composite(SpecMeasure.parseColor(fg), bg), bg));
    }
    ratios.sort((a, b) => a - b);
    return ratios[Math.floor(ratios.length * 0.01)];
  }, { shot, fg });
}

test('Spec contrast never claims more than the rendered pixels show', async () => {
  const cases = [['dark', '/', '.hero-tag'], ['light', '/', '.hero-tag'], ['dark', '/', '.service-card p'], ['dark', '/drum-exercises', '.ex-count'],
    ['light', '/', '.exp-date'], ['light', '/music', '.timeline-year'], ['dark', '/no-such-page', '.closing p:last-child']];
  const over = [];
  for (const [theme, path, sel] of cases) {
    const page = await open(path, { theme, reduced: true });
    await withMeasure(page);
    const tool = await page.$eval(sel, (el) => { el.scrollIntoView({ block: 'center', behavior: 'instant' }); return SpecMeasure.textContrast(el).ratio; });
    const real = await renderedContrast(page, sel);
    if (tool > real * 1.05) over.push(`${theme} ${path} ${sel}: tool ${tool} vs rendered ${real.toFixed(2)}`);
    await page.done();
  }
  assert.deepEqual(over, []);
});

test('Spec marks sit on their controls with motion on', async () => {
  const page = await open('/', { reduced: false });
  await specOn(page);
  await page.evaluate(() => document.querySelector('.project-links a').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(700);
  const off = await page.evaluate(() => [...document.querySelectorAll('.project-links a')].slice(0, 6).map((a) => {
    const box = document.querySelector(`.spec-box[data-for="${a.dataset.specId}"]`);
    if (!box) return 'no box';
    const r = a.getBoundingClientRect(), b = box.getBoundingClientRect();
    return Math.abs(r.left - b.left) > 2 || Math.abs(r.top - b.top) > 2 ? `${a.textContent.trim()} off by ${Math.round(b.top - r.top)}px` : null;
  }).filter(Boolean));
  assert.deepEqual(off, []);
  await page.done();
});

test('reduced motion: the fader still shows where you are, without animating', async () => {
  const page = await open('/', { reduced: true });
  const top = () => page.$eval('.fader-cap', (c) => c.getBoundingClientRect().top);
  const before = await top();
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await page.waitForTimeout(200);
  assert.ok((await top()) > before + 100, `${before} → ${await top()}`);
  assert.ok(parseFloat(await page.$eval('.fader-cap', (c) => getComputedStyle(c).transitionDuration)) < 0.01);
  await page.done();
});
