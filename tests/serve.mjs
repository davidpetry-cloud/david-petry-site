// A small static server for tests and local preview. It serves public/ the
// way Cloudflare Workers static assets does for this site, so the tests run
// under the real security policy:
// - public/_headers rules apply in file order; a splat (*) matches anything;
//   a repeated header is joined with ", "; "! Name" removes what earlier
//   rules added.
// - html_handling "auto-trailing-slash": /music serves music.html, and
//   /music.html redirects (307) to /music; /index.html redirects to /.
// - not_found_handling "404-page": a miss serves 404.html with status 404.
// - _headers and _redirects are never served.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('../public/', import.meta.url));
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png',
  '.pdf': 'application/pdf', '.ico': 'image/x-icon',
};

export async function loadRules() {
  const text = await readFile(join(ROOT, '_headers'), 'utf8');
  const rules = [];
  for (const line of text.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      const glob = line.trim().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
      rules.push({ re: new RegExp(`^${glob}$`), ops: [] });
      continue;
    }
    const t = line.trim();
    if (t.startsWith('! ')) rules.at(-1).ops.push({ detach: t.slice(2).trim().toLowerCase() });
    else {
      const at = t.indexOf(':');
      rules.at(-1).ops.push({ name: t.slice(0, at).trim(), value: t.slice(at + 1).trim() });
    }
  }
  return rules;
}

export function headersFor(rules, path) {
  const out = new Map(); // lower-case name -> [name, value]
  for (const rule of rules) {
    if (!rule.re.test(path)) continue;
    for (const op of rule.ops) {
      if (op.detach) { out.delete(op.detach); continue; }
      const key = op.name.toLowerCase();
      out.set(key, out.has(key) ? [op.name, `${out.get(key)[1]}, ${op.value}`] : [op.name, op.value]);
    }
  }
  return Object.fromEntries([...out.values()]);
}

async function isFile(p) {
  try { return (await stat(p)).isFile(); } catch { return false; }
}

export async function startServer({ port = 0 } = {}) {
  const rules = await loadRules();
  const server = createServer(async (req, res) => {
    let path;
    try {
      path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    } catch {
      res.writeHead(400).end('Bad request');
      return;
    }
    const send = async (status, file, extra = {}) => {
      res.writeHead(status, {
        ...headersFor(rules, path),
        'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
        ...extra,
      });
      res.end(await readFile(file));
    };
    const notFound = () => send(404, join(ROOT, '404.html'));
    const inRoot = (p) => p.startsWith(ROOT) && !p.slice(ROOT.length).split(sep).some((s) => s === '_headers' || s === '_redirects');

    if (path.endsWith('.html')) {
      const file = normalize(join(ROOT, path));
      if (inRoot(file) && await isFile(file)) {
        const to = path === '/index.html' ? '/' : path.replace(/(index)?\.html$/, '');
        res.writeHead(307, { ...headersFor(rules, path), Location: to }).end();
        return;
      }
      return notFound();
    }
    const candidates = path.endsWith('/') ? [join(ROOT, path, 'index.html')] : [join(ROOT, path), join(ROOT, `${path}.html`)];
    for (const c of candidates) {
      const file = normalize(c);
      if (inRoot(file) && await isFile(file)) return send(200, file);
    }
    return notFound();
  });
  await new Promise((resolve) => server.listen(port, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  return { url, close: () => new Promise((resolve) => server.close(resolve)) };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { url } = await startServer({ port: Number(process.env.PORT) || 8080 });
  console.log(`David Petry's site: ${url}`);
}
