// Checks the built site in dist/: internal links and downloads resolve, JSON-LD parses,
// titles are at most 60 characters, only association links point to niloforest.com.
// Run after `npm run build`: node scripts/check-dist.mjs
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = resolve(fileURLToPath(new URL('../dist', import.meta.url)));
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const pages = walk(dist).filter((f) => f.endsWith('.html'));
const errors = [];
let links = 0, blocks = 0;

const resolves = (url) => {
  const p = decodeURIComponent(url.split('#')[0].split('?')[0]);
  const f = join(dist, p);
  if (!existsSync(f)) return false;
  return statSync(f).isDirectory() ? existsSync(join(f, 'index.html')) : true;
};

for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const rel = file.slice(dist.length);
  for (const m of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    if (m[1].startsWith('//')) continue;
    links++;
    if (!resolves(m[1])) errors.push(`${rel}: broken link ${m[1]}`);
  }
  for (const m of html.matchAll(/srcset="([^"]*)"/g)) {
    for (const part of m[1].split(',')) {
      const u = part.trim().split(/\s+/)[0];
      if (u.startsWith('/')) { links++; if (!resolves(u)) errors.push(`${rel}: broken srcset ${u}`); }
    }
  }
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    blocks++;
    try { JSON.parse(m[1]); } catch (e) { errors.push(`${rel}: invalid JSON-LD (${e.message})`); }
  }
  const title = (html.match(/<title>([^<]*)<\/title>/) ?? [])[1];
  if (title !== undefined) {
    const t = title.replace(/&amp;/g, '&');
    if (t.length > 60) errors.push(`${rel}: title has ${t.length} characters`);
  }
  for (const m of html.matchAll(/[^\s"'<>]*niloforest\.com[^\s"'<>]*/g)) {
    if (!/^(https:\/\/)?niloforest\.com\/?$/.test(m[0])) errors.push(`${rel}: unexpected niloforest.com reference ${m[0]}`);
  }
  if (/charity/i.test(html)) errors.push(`${rel}: contains "charity"`);
}

for (const f of ['sitemap-index.xml', 'sitemap-0.xml', 'robots.txt', 'site.webmanifest', 'downloads/Nilo_Forest_Lodge_Fact_Sheet.pdf']) {
  if (!existsSync(join(dist, f))) errors.push(`missing ${f}`);
}
const sitemap = existsSync(join(dist, 'sitemap-0.xml')) ? readFileSync(join(dist, 'sitemap-0.xml'), 'utf8') : '';
if (!sitemap.includes('/legal/')) errors.push('sitemap: /legal/ missing');
if (sitemap.includes('/print/')) errors.push('sitemap: /print/ must not be listed');
try { JSON.parse(readFileSync(join(dist, 'site.webmanifest'), 'utf8')); } catch { errors.push('site.webmanifest: invalid JSON'); }

console.log(`${pages.length} pages, ${links} internal links, ${blocks} JSON-LD blocks checked`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('All checks passed');
