// The accessibility statement (David, 2026-12-16; UX rule 5): the page says
// the standard, the known gaps and how to report; every page ends with the
// same help link (WCAG 3.2.6); links are big enough and fit a 320 px phone.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';

let server, browser;
before(async () => { server = await startServer(); browser = await chromium.launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const PAGES = ['/', '/music', '/drum-exercises', '/accessibility', '/lydian-valley', '/no-such-page'];

async function open(path, { width = 390, theme = 'dark' } = {}) {
  const page = await browser.newPage({ viewport: { width, height: 800 } });
  const problems = [];
  page.on('console', (m) => { if (/Content Security Policy|Refused to/.test(m.text())) problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(String(e)));
  await page.addInitScript((t) => { try { localStorage.setItem('dp-theme', t); } catch {} }, theme);
  await page.goto(server.url + path);
  return { page, problems };
}

test('the statement names the standard, the known gaps and how to report, and loads cleanly', async () => {
  const { page, problems } = await open('/accessibility');
  assert.equal(await page.locator('h1').count(), 1);
  assert.deepEqual(await page.locator('.statement h2').allTextContents(), ['The standard', 'What is in place', 'Known gaps', 'Tell me about a problem']);
  assert.match(await page.locator('#st-standard + p').textContent(), /WCAG 2\.2/);
  assert.ok(await page.locator('#st-gaps ~ ul li').count() >= 4, 'gaps are listed');
  assert.deepEqual(problems, []);
  await page.close();
});

test('the report links open in a new tab and say so', async () => {
  const { page } = await open('/accessibility');
  for (const id of ['#st-issue', '#st-security']) {
    const a = page.locator(id);
    assert.equal(await a.getAttribute('target'), '_blank');
    assert.match(await a.getAttribute('rel'), /noopener/);
    const name = await a.evaluate((el) => el.getAttribute('aria-labelledby').split(' ').map((i) => document.getElementById(i).textContent).join(' '));
    assert.match(name, /opens in a new tab$/);
  }
  await page.close();
});

test('every page ends with the same Accessibility link, at least 44 px tall (WCAG 3.2.6)', async () => {
  for (const path of PAGES) {
    const { page } = await open(path);
    const link = page.locator('footer a[href="/accessibility"]');
    assert.equal(await link.count(), 1, path);
    const box = await link.boundingBox();
    assert.ok(box.height >= 44, `${path} link is ${box.height} px tall`);
    // It is the last thing in the page's document order, apart from scripts.
    assert.equal(await page.evaluate(() => document.querySelector('footer').compareDocumentPosition(document.querySelector('main')) & Node.DOCUMENT_POSITION_PRECEDING), 2, path);
    await page.close();
  }
});

test('the statement fits a 320 px phone in both themes with no sideways scroll', async () => {
  for (const theme of ['dark', 'light']) {
    const { page } = await open('/accessibility', { width: 320, theme });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320, theme);
    await page.close();
  }
});

test('the statement page has no inline script, style or handler', async () => {
  const { readFile } = await import('node:fs/promises');
  const html = await readFile(new URL('../public/accessibility.html', import.meta.url), 'utf8');
  for (const tag of html.match(/<script\b[^>]*>/gi) ?? []) assert.match(tag, /\ssrc=/, tag);
  assert.doesNotMatch(html, /<style/i);
  assert.doesNotMatch(html, /\sstyle=/i);
  assert.doesNotMatch(html, /\son[a-z]+=/i);
});
