// Deploy guard, run by `npm run deploy` after the build and checks.
// The live site is Lumen with analytics. Other designs (Hum, the lab) are stored, never deployed by accident:
// stop if the build used another template or lost the beacon, the Search Console tag or the share tags.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LIVE = 'lumen';
const template = process.env.SITE_TEMPLATE || 'lumen';
const stop = (why) => { console.error(`deploy stopped: ${why}`); process.exit(1); };

if (template !== LIVE) stop(`SITE_TEMPLATE is "${template}"; the live site is ${LIVE}. Other templates stay stored until the owner switches the live one here.`);
const home = join(root, 'dist/index.html');
if (!existsSync(home)) stop('dist/index.html missing; run the build first');
const html = readFileSync(home, 'utf8');
const needs = [
  ['static.cloudflareinsights.com/beacon.min.js', 'Cloudflare beacon (put site/analytics.local.json in this checkout; see docs/ANALYTICS_AND_SEO.md)'],
  ['name="google-site-verification"', 'Search Console tag (same file)'],
  ['property="og:image"', 'share tags'],
  ['"@type":"Person"', 'Person JSON-LD'],
];
for (const [s, what] of needs) if (!html.includes(s)) stop(`home page has no ${what}`);
const T = JSON.parse(readFileSync(join(root, 'site/templates', LIVE, 'template.json'), 'utf8'));
for (const f of T.styles) {
  const built = join(root, 'dist/assets', f);
  if (!existsSync(built) || readFileSync(built, 'utf8') !== readFileSync(join(root, 'site/templates', LIVE, 'styles', f), 'utf8')) stop(`dist/assets/${f} is not Lumen's`);
}
console.log(`deploy guard: ${LIVE}, analytics, search console and share tags present`);
