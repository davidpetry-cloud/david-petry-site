// The Collaborations section (docs/superpowers/specs/2026-12-14-collaborations-design.md).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';

let server, browser;
before(async () => { server = await startServer(); browser = await chromium.launch(); });
after(async () => { await browser?.close(); await server?.close(); });

async function open(path) {
  const page = await browser.newPage();
  await page.goto(server.url + path, { waitUntil: 'networkidle' });
  return page;
}

const LINKS = [
  'https://open.spotify.com/track/3B1SCogbCS9LQapz9DZ8Q7',
  'https://www.youtube.com/watch?v=nQQKDNiuifs',
  'https://www.youtube.com/@TheRememberingwithSimoneWright',
];

test('the home page has a Collaborations section between Projects and Where I can help', async () => {
  const page = await open('/');
  const ids = await page.$$eval('main > section', (s) => s.map((e) => e.id));
  const c = ids.indexOf('collaborations');
  assert.ok(c > 0, ids.join(','));
  assert.equal(ids[c - 1], 'projects');
  assert.equal(ids[c + 1], 'services');
  assert.equal(await page.locator('#navLinks a[href="#collaborations"]').count(), 1);
  await page.close();
});

test('the first card names the series and the role, without spoiling the sign-off', async () => {
  const page = await open('/');
  assert.match(await page.textContent('#collab-1-title'), /The Technology of Prayer/);
  const card = await page.$eval('#collab-1-title', (h) => h.closest('.project-card').textContent.replace(/\s+/g, ' '));
  for (const s of ['The Remembering with Simone Wright', '2026', 'Wrote and produced the music',
    'The Remembering (Integration and Renewal)']) assert.ok(card.includes(s), s);
  // The series' closing line is a spoiler (David, 2026-12-14): never on the page.
  assert.ok(!/Remember Who You Are/i.test(await page.textContent('body')), 'sign-off shown');
  await page.close();
});

test('the card links are clean, open in a new tab and say so', async () => {
  const page = await open('/');
  for (const [i, href] of LINKS.entries()) {
    const a = page.locator(`#collab-1-link-${i + 1}`);
    assert.equal(await a.getAttribute('href'), href);
    assert.equal(await a.getAttribute('target'), '_blank');
    assert.match(await a.getAttribute('rel'), /noopener/);
    const name = await a.evaluate((el) => el.getAttribute('aria-labelledby').split(' ')
      .map((id) => document.getElementById(id).textContent.trim()).join(' '));
    assert.match(name, /The Technology of Prayer/);
    assert.match(name, /opens in a new tab$/);
  }
  await page.close();
});

test('the section ends with an invitation to collaborate', async () => {
  const page = await open('/');
  assert.equal(await page.locator('#collaborations .cta-band a[href="#contact"]').count(), 1);
  assert.equal(await page.locator('#collaborations a[href="music.html#shared-stage"]').count(), 1);
  await page.close();
});

test('the Music page points to the Collaborations section', async () => {
  const page = await open('/music');
  assert.equal(await page.locator('#shared-stage a[href="index.html#collaborations"]').count(), 1);
  await page.close();
});

// Projects, trimmed (David, 2026-12-14): Singapore Math, attestation-ledger,
// Two Forecasts, One Sky, Live Sound EQ SOP and DJ Mixing SOP are retired from
// the page (their repositories stay on GitHub); one link leads to every repository.
test('Projects shows four cards, without the five David retired', async () => {
  const page = await open('/');
  const titles = await page.$$eval('#projects .project-card h3', (h) => h.map((e) => e.textContent));
  assert.equal(titles.length, 4, titles.join(' | '));
  for (const gone of ['Singapore Math', 'attestation-ledger', 'Two Forecasts', 'Live Sound EQ SOP', 'DJ Mixing SOP']) {
    assert.ok(!titles.some((t) => t.includes(gone)), gone);
  }
  await page.close();
});

test('Projects links to every repository on GitHub, in a new tab, and says so', async () => {
  const page = await open('/');
  const a = page.locator('#projects .projects-note a[href="https://github.com/davidpetry-cloud"]');
  assert.equal(await a.count(), 1);
  assert.equal(await a.getAttribute('target'), '_blank');
  assert.match(await a.getAttribute('rel'), /noopener/);
  const name = await a.evaluate((el) => el.getAttribute('aria-labelledby').split(' ')
    .map((id) => document.getElementById(id).textContent.trim()).join(' '));
  assert.match(name, /GitHub.*opens in a new tab$/);
  await page.close();
});

test('the kind marker shape says what a project is: circle for curriculum, square otherwise', async () => {
  const page = await open('/');
  const shapes = await page.$$eval('#projects .project-kind', (k) => k.map((e) =>
    [e.textContent.trim(), getComputedStyle(e, '::before').borderRadius]));
  for (const [kind, radius] of shapes) {
    if (/Curriculum/.test(kind)) assert.equal(radius, '50%', kind);
    else assert.equal(radius, '2px', kind);
  }
  await page.close();
});

test('a lone card spans the whole grid instead of leaving half a row empty', async () => {
  const page = await open('/');
  const [card, grid] = await page.$eval('#collaborations .project-card', (c) =>
    [c.getBoundingClientRect().width, c.parentElement.getBoundingClientRect().width]);
  assert.ok(card > grid * 0.95, `${card} of ${grid}`);
  await page.close();
});

test('links inside sentences are underlined, not told apart by colour alone (WCAG 1.4.1)', async () => {
  for (const theme of ['dark', 'light']) {
    for (const [path, sel] of [
      ['/', '#collaborations .cta-band-sub a'],
      ['/', '#projects-github'],
      ['/music', 'a[href="index.html#collaborations"]'],
    ]) {
      const page = await open(path);
      await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
      const deco = await page.$eval(sel, (a) => getComputedStyle(a).textDecorationLine);
      assert.match(deco, /underline/, `${theme} ${path} ${sel}`);
      await page.close();
    }
  }
});

test('the section is titled plainly "Collaborations", like Projects (David, 2026-12-14)', async () => {
  const page = await open('/');
  assert.equal((await page.textContent('#collaborations h2')).trim(), 'Collaborations');
  assert.ok(!/Made\s+together/i.test(await page.textContent('#collaborations')), 'old heading still shown');
  await page.close();
});

test('"See the series" is the one highlighted button on the card (David, 2026-12-14)', async () => {
  const page = await open('/');
  const primary = await page.$$eval('#collaborations .project-links a.primary', (a) => a.map((e) => e.id));
  assert.deepEqual(primary, ['collab-1-link-3']);
  await page.close();
});

test('the Spotify button is Spotify green, with text at 5:1 or better in both themes', async () => {
  const lum = (rgb) => { const [r, g, b] = rgb.match(/\d+/g).slice(0, 3).map((v) => {
    const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  for (const theme of ['dark', 'light']) {
    const page = await open('/');
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
    const [bg, fg] = await page.$eval('#collab-1-link-1', (a) => [getComputedStyle(a).backgroundColor, getComputedStyle(a).color]);
    assert.equal(bg, 'rgb(29, 185, 84)', theme);
    const [hi, lo] = [lum(bg), lum(fg)].sort((x, y) => y - x);
    assert.ok((hi + 0.05) / (lo + 0.05) >= 5, `${theme} ${fg} on ${bg}`);
    await page.close();
  }
});
