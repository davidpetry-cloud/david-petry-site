// Lydian Valley, a short story by David Petry and Lydian-Dominant Agent
// (David, 2026-12-17): its own reading page, linked from the home page, all
// eight chapters in order, readable on a 320 px phone, no inline code.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';

let server, browser;
before(async () => { server = await startServer(); browser = await chromium.launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const CHAPTERS = ['I. The Weather Report', 'II. The Agent', 'III. The Twins', 'IV. The Log',
  'V. The Colonel', 'VI. The Bell', 'VII. Dot’s Theory', 'VIII. Coda'];

async function open(path, { width = 390, theme = 'dark' } = {}) {
  const page = await browser.newPage({ viewport: { width, height: 800 } });
  const problems = [];
  page.on('console', (m) => { if (/Content Security Policy|Refused to/.test(m.text())) problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(String(e)));
  await page.addInitScript((t) => { try { localStorage.setItem('dp-theme', t); } catch {} }, theme);
  await page.goto(server.url + path);
  return { page, problems };
}

test('the story page has the title, the byline, all eight chapters in order and the ending', async () => {
  const { page, problems } = await open('/lydian-valley');
  assert.equal(await page.locator('h1').count(), 1);
  assert.match(await page.locator('h1').textContent(), /Lydian\s+Valley/);
  assert.match(await page.locator('.story-byline').textContent(), /A story by David Petry and Lydian-Dominant Agent/);
  assert.deepEqual(await page.locator('.story h2').allTextContents(), CHAPTERS);
  const text = await page.locator('.story').innerText();
  for (const line of ['Population 1,204', 'The name of the note doesn’t matter', 'Ab and F# are the same key', 'There are choices, right?', '— END —'])
    assert.ok(text.includes(line), line);
  assert.deepEqual(problems, []);
  await page.close();
});

test('the contents list jumps to each chapter', async () => {
  const { page } = await open('/lydian-valley');
  const links = await page.locator('.story-toc a').evaluateAll((as) => as.map((a) => [a.textContent, a.getAttribute('href')]));
  assert.deepEqual(links.map((l) => l[0]), CHAPTERS);
  for (const [, href] of links) assert.equal(await page.locator(href).count(), 1, href);
  assert.equal(await page.locator('.story-toc').getAttribute('aria-label'), 'Chapters');
  await page.close();
});

test('the contents list sits in the page flow, above the first chapter, and never over the text', async () => {
  for (const width of [1280, 390, 320]) {
    const { page } = await open('/lydian-valley', { width });
    const m = await page.evaluate(() => {
      const t = document.querySelector('.story-toc'); const r = t.getBoundingClientRect();
      const h = document.querySelector('#ch-1').getBoundingClientRect();
      return { pos: getComputedStyle(t).position, bottom: r.bottom, h2top: h.top };
    });
    assert.equal(m.pos, 'static', `${width} px`);
    assert.ok(m.bottom <= m.h2top, `${width} px: list ends at ${m.bottom}, chapter I starts at ${m.h2top}`);
    await page.close();
  }
});

test('the story fits a 320 px phone in both themes with no sideways scroll', async () => {
  for (const theme of ['dark', 'light']) {
    const { page } = await open('/lydian-valley', { width: 320, theme });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320, theme);
    await page.close();
  }
});

test('story text is easy to read: a comfortable line length and spacing', async () => {
  const { page } = await open('/lydian-valley', { width: 1280 });
  const m = await page.locator('.story p').first().evaluate((p) => {
    const s = getComputedStyle(p);
    return { w: p.getBoundingClientRect().width, size: parseFloat(s.fontSize), lh: parseFloat(s.lineHeight) };
  });
  assert.ok(m.size >= 18, `font ${m.size}px`);
  assert.ok(m.lh / m.size >= 1.5, `line height ${m.lh / m.size}`);
  assert.ok(m.w / m.size <= 45, `line is ${(m.w / m.size).toFixed(0)} em wide`);
  await page.close();
});

test('the home page links to the story, and the story page links home', async () => {
  const { page } = await open('/');
  const link = page.locator('footer a[href="/lydian-valley"]');
  assert.equal(await link.count(), 1);
  assert.ok((await link.boundingBox()).height >= 44, 'link is a big enough target');
  await page.close();
  const story = (await open('/lydian-valley')).page;
  assert.equal(await story.locator('nav.mini-nav a[href="/"]').count(), 1);
  await story.close();
});

test('the story page has no inline script, style or handler, and says all rights reserved', async () => {
  const html = await readFile(new URL('../public/lydian-valley.html', import.meta.url), 'utf8');
  for (const tag of html.match(/<script\b[^>]*>/gi) ?? []) assert.match(tag, /\ssrc=/, tag);
  assert.doesNotMatch(html, /<style/i);
  assert.doesNotMatch(html, /\sstyle=/i);
  assert.doesNotMatch(html, /\son[a-z]+=/i);
  assert.match(html, /All rights reserved/);
  assert.doesNotMatch(html, /@[a-z0-9.-]+\.[a-z]{2,}/i, 'no email address on the page');
});

test('the Music page links to the story in its own card, before the booking section', async () => {
  const { page } = await open('/music', { width: 390 });
  const ids = await page.$$eval('main > section', (s) => s.map((e) => e.id || e.className));
  const i = ids.indexOf('story');
  assert.ok(i > 0, ids.join(','));
  assert.equal(ids[i - 1], 'drum-exercises');
  assert.equal(ids[i + 1], 'closing');
  const link = page.locator('#story a[href="/lydian-valley"]');
  assert.equal(await link.count(), 1);
  assert.match(await link.textContent(), /Lydian Valley/);
  assert.ok((await link.boundingBox()).height >= 44, 'link is a big enough target');
  assert.match(await page.locator('#story .cta-band-sub').textContent(), /short story/);
  await page.close();
});
