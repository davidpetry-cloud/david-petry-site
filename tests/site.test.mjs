// The site as Cloudflare serves it: security headers, every page loading
// cleanly under its policy, private files kept private, old links working,
// the 404 page and security.txt. Runs on every pull request (see
// .github/workflows/test.yml).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { chromium } from 'playwright';
import { startServer, ROOT } from './serve.mjs';

export const PAGE_CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; upgrade-insecure-requests";
// The Suno toolkit unpacks itself: its one inline loader is pinned by hash.
export const TOOLKIT_CSP = "default-src 'none'; script-src 'sha256-H17TXzk+pAbJsWO6df6D5/uuMuT5qjyToDv5xSrFNJA=' blob: 'unsafe-eval'; style-src 'unsafe-inline'; font-src blob: data:; img-src 'self' data: blob:; connect-src 'self' blob: data:; frame-src 'none'; worker-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; upgrade-insecure-requests";
const PAGES = ['/', '/music', '/drum-exercises'];

let server, browser;
before(async () => { server = await startServer(); browser = await chromium.launch(); });
after(async () => { await browser?.close(); await server?.close(); });

const get = (path, opts = {}) => fetch(server.url + path, { redirect: 'manual', ...opts });

test('every page sends the strict policy and the other security headers', async () => {
  for (const path of [...PAGES, '/no-such-page']) {
    const h = (await get(path)).headers;
    assert.equal(h.get('content-security-policy'), PAGE_CSP, path);
    assert.equal(h.get('referrer-policy'), 'no-referrer', path);
    assert.equal(h.get('strict-transport-security'), 'max-age=31536000', path);
    assert.equal(h.get('x-content-type-options'), 'nosniff', path);
    assert.equal(h.get('x-frame-options'), 'DENY', path);
    assert.equal(h.get('cross-origin-opener-policy'), 'same-origin', path);
    assert.equal(h.get('permissions-policy'), 'camera=(), microphone=(), geolocation=(), payment=(), usb=()', path);
  }
});

test('the Suno toolkit gets its own pinned policy, not both', async () => {
  const h = (await get('/suno-toolkit')).headers;
  assert.equal(h.get('content-security-policy'), TOOLKIT_CSP);
  assert.equal(h.get('referrer-policy'), 'no-referrer');
});

test('fonts are cached for 30 days', async () => {
  const fonts = await readdir(join(ROOT, 'fonts'));
  const font = fonts.find((f) => f.endsWith('.woff2'));
  assert.ok(font);
  assert.equal((await get(`/fonts/${font}`)).headers.get('cache-control'), 'public, max-age=2592000');
});

test('every page and the toolkit load with no policy violations or errors', async () => {
  for (const path of [...PAGES, '/suno-toolkit', '/no-such-page', '/old/nested/page']) {
    const page = await browser.newPage();
    const problems = [];
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
    page.on('pageerror', (e) => problems.push(String(e)));
    await page.goto(server.url + path, { waitUntil: 'networkidle' });
    assert.ok((await page.locator('body').innerText()).trim().length > 40, `${path} shows content`);
    assert.deepEqual(problems.filter((p) => !/404 \(Not Found\)/.test(p) || !['/no-such-page', '/old/nested/page'].includes(path)), [], path);
    await page.close();
  }
});

test('private files are never published', async () => {
  for (const path of ['/CLAUDE.md', '/README.md', '/SECURITY.md', '/LICENSE', '/package.json',
    '/netlify.toml', '/wrangler.jsonc', '/docs/BOOKMARK.md', '/metronome/build.sh',
    '/art/build-score.py', '/tests/serve.mjs', '/_headers', '/.git/config']) {
    assert.equal((await get(path)).status, 404, path);
  }
});

test('old links keep working: /music and /music.html both reach the page', async () => {
  assert.equal((await get('/music')).status, 200);
  const old = await get('/music.html');
  assert.equal(old.status, 307);
  assert.equal(old.headers.get('location'), '/music');
  assert.equal((await get('/index.html')).headers.get('location'), '/');
  assert.equal((await get('/drum-exercises.html')).headers.get('location'), '/drum-exercises');
});

test('an unknown address shows the friendly 404 page with a way home', async () => {
  const res = await get('/no-such-page');
  assert.equal(res.status, 404);
  const html = await res.text();
  assert.match(html, /<title>[^<]*David Petry[^<]*<\/title>/);
  assert.match(html, /<a [^>]*href="\/"/);
  assert.doesNotMatch(html, /<script(?![^>]*\ssrc=)|<style|style="|\son[a-z]+=/i, 'no inline code or styles');
});

test('security.txt points to private reporting and has not expired', async () => {
  const res = await get('/.well-known/security.txt');
  assert.equal(res.status, 200);
  const text = await res.text();
  assert.match(text, /^Contact: https:\/\/github\.com\/davidpetry-cloud\/david-petry-site\/security\/advisories\/new$/m);
  assert.match(text, /^Policy: https:\/\/github\.com\/davidpetry-cloud\/david-petry-site\/blob\/main\/SECURITY\.md$/m);
  const expires = new Date(text.match(/^Expires: (.+)$/m)[1]);
  assert.ok(expires > new Date(), 'renew security.txt: it has expired');
  assert.doesNotMatch(text, /@/, 'no email address');
});

async function publicFiles(dir = ROOT) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...await publicFiles(p));
    else out.push(p);
  }
  return out;
}

test('no published page or file names the old Netlify address', async () => {
  for (const file of await publicFiles()) {
    if (!['.html', '.css', '.js', '.txt'].includes(extname(file))) continue;
    assert.doesNotMatch(await readFile(file, 'utf8'), /david-petry\.netlify\.app/, file);
  }
});

test('pages name the site by its address, www.davidpetry.workers.dev, never the old ones', async () => {
  let found = 0;
  for (const file of await publicFiles()) {
    if (!['.html', '.css', '.js', '.txt'].includes(extname(file))) continue;
    const text = await readFile(file, 'utf8');
    assert.doesNotMatch(text, /david-petry-site\.davidpetry\.workers\.dev/, file);
    found += (text.match(/https:\/\/www\.davidpetry\.workers\.dev\//g) || []).length;
  }
  assert.ok(found >= 6, `the new address appears ${found} times`);
});

test('every local link, image, script and style in the pages resolves', async () => {
  const refs = new Set();
  for (const file of (await publicFiles()).filter((f) => f.endsWith('.html') && !f.endsWith('suno-toolkit.html'))) {
    const html = await readFile(file, 'utf8');
    for (const [, url] of html.matchAll(/\s(?:href|src)="([^"#]+)/g)) refs.add(url);
  }
  for (const [, url] of (await readFile(join(ROOT, 'site.css'), 'utf8')).matchAll(/url\(["']?([^"')]+)/g)) {
    if (!/^(data:|%23|#)/.test(url)) refs.add(url); // skip references inside inline SVG
  }
  const local = [...refs].filter((u) => !/^(https?:|mailto:|tel:|data:)/.test(u));
  assert.ok(local.length > 10);
  for (const url of local) {
    const path = url.startsWith('/') ? url : `/${url}`;
    const res = await fetch(server.url + path);
    assert.equal(res.status, 200, url);
  }
});

test('Cloudflare publishes public/ only and uses the 404 page', async () => {
  const cfg = await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
  const json = JSON.parse(cfg.replace(/^\s*\/\/.*$/gm, ''));
  assert.equal(json.name, 'www');  // sets the address www.davidpetry.workers.dev
  assert.equal(json.workers_dev, true);
  assert.equal(json.preview_urls, true);
  assert.equal(json.assets.directory, './public');
  assert.equal(json.assets.not_found_handling, '404-page');
  assert.equal(json.assets.html_handling, 'auto-trailing-slash');
});

test('the old Cloudflare address forwards each page to the same page on www', async () => {
  const { default: worker } = await import('../old-address/worker.js');
  const res = worker.fetch(new Request('https://david-petry-site.davidpetry.workers.dev/music?x=1'));
  assert.equal(res.status, 301);
  assert.equal(res.headers.get('location'), 'https://www.davidpetry.workers.dev/music?x=1');
  assert.equal(worker.fetch(new Request('https://david-petry-site.davidpetry.workers.dev/')).headers.get('location'), 'https://www.davidpetry.workers.dev/');
});

test('the old-address forwarder is never published', async () => {
  assert.equal((await get('/old-address/worker.js')).status, 404);
});
