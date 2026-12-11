// Share and search gate for dist/: every page has title, description, canonical, Open Graph and Twitter tags,
// its og:image exists at 1200x630 under 300 KB, the sitemap lists every public page, robots.txt names the sitemap.
// node site/check-meta.mjs (after the build). Exits 1 on any miss.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const cname = existsSync(join(dist, 'CNAME')) ? readFileSync(join(dist, 'CNAME'), 'utf8').trim() : '';
if (!cname) { console.log('meta: no CNAME (github.io build), skipped'); process.exit(0); }
const ORIGIN = `https://${cname}/`;
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const pages = walk(dist).filter((f) => f.endsWith('.html') && !f.includes(`${sep}.og-src${sep}`));
const misses = [];
const miss = (file, what) => misses.push(`${relative(dist, file)}: ${what}`);
const attr = (html, re) => (html.match(re) || [])[1];
const png = (f) => { const b = readFileSync(f); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), size: b.length }; };

const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
const listed = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
for (const u of listed) if (!u.startsWith(ORIGIN)) misses.push(`sitemap: ${u} is not on ${ORIGIN}`);
if (!readFileSync(join(dist, 'robots.txt'), 'utf8').includes(`Sitemap: ${ORIGIN}sitemap.xml`)) misses.push('robots.txt: no Sitemap line');
// llms.txt names every sitemap page, so AI assistants see the same site search engines do.
const llms = existsSync(join(dist, 'llms.txt')) ? readFileSync(join(dist, 'llms.txt'), 'utf8') : '';
if (!llms.startsWith('# ')) misses.push('llms.txt: missing or no # title');
for (const u of listed) if (llms && !llms.includes(`](${u})`)) misses.push(`llms.txt: ${u} not listed`);
const key = readFileSync(join(dist, '..', 'site/indexnow-key.txt'), 'utf8').trim();
if (!existsSync(join(dist, `${key}.txt`))) misses.push('indexnow: key file not in dist/');

for (const f of pages) {
  const html = readFileSync(f, 'utf8');
  const is404 = f.endsWith('404.html') || /[\\/]join[\\/]index\.html$/.test(f); // pages kept out of search: 404 and the WhatsApp redirect
  if (!/<title>[^<]{10,}<\/title>/.test(html)) miss(f, 'title');
  const desc = attr(html, /<meta name="description" content="([^"]*)"/);
  if (!desc || desc.length < 50 || desc.length > 170) miss(f, `description length ${desc?.length ?? 0}`);
  for (const p of ['og:type', 'og:url', 'og:title', 'og:description', 'og:image', 'og:image:width', 'og:image:height', 'og:image:alt']) if (!html.includes(`property="${p}"`)) miss(f, p);
  for (const n of ['twitter:card" content="summary_large_image', 'twitter:image', 'twitter:image:alt']) if (!html.includes(`name="${n}`)) miss(f, n.split('"')[0]);
  if (is404) { if (!html.includes('content="noindex"')) miss(f, 'noindex'); continue; }
  const canonical = attr(html, /<link rel="canonical" href="([^"]+)"/);
  if (!canonical) { miss(f, 'canonical'); continue; }
  if (!listed.has(canonical)) miss(f, `not in sitemap (${canonical})`);
  const img = attr(html, /property="og:image" content="([^"]+)"/);
  const local = img && join(dist, img.replace(ORIGIN, ''));
  if (!local || !existsSync(local)) { miss(f, `og:image missing (${img})`); continue; }
  const { w, h, size } = png(local);
  if (w !== 1200 || h !== 630) miss(f, `og:image is ${w}x${h}`);
  if (size > 300 * 1024) miss(f, `og:image is ${Math.round(size / 1024)} KB`);
  const type = attr(html, /property="og:type" content="([^"]+)"/);
  const want = canonical === ORIGIN ? 'profile' : (canonical.endsWith('/writing/') || canonical.endsWith('/hire/')) ? 'website' : 'article';
  if (type !== want) miss(f, `og:type ${type}, want ${want}`);
  if (want === 'profile' && !/"@type":"Person"/.test(html)) miss(f, 'Person JSON-LD');
  if (want === 'article' && !/"@type":"BlogPosting"/.test(html)) miss(f, 'BlogPosting JSON-LD');
}
const sitemapOnly = [...listed].filter((u) => !pages.some((f) => readFileSync(f, 'utf8').includes(`rel="canonical" href="${u}"`)));
for (const u of sitemapOnly) misses.push(`sitemap: ${u} has no page`);

for (const m of misses) console.log(`MISS ${m}`);
console.log(misses.length ? `meta: ${misses.length} miss(es)` : `meta: pass (${pages.length} pages, ${listed.size} sitemap URLs)`);
process.exit(misses.length ? 1 : 0);
