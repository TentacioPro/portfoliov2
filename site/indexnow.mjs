// IndexNow ping: tells Bing (and through it Yahoo, DuckDuckGo, Ecosia, Copilot), Yandex, Seznam and Naver
// that the pages in dist/sitemap.xml changed. Run after a deploy has gone live: `npm run indexnow`.
// --dry prints what would be sent. Only URLs on the CNAME host are sent; the key is served at /<key>.txt.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const dry = process.argv.includes('--dry');
const cnamePath = join(dist, 'CNAME');
if (!existsSync(cnamePath)) { console.log('indexnow: no dist/CNAME (github.io build), skipped'); process.exit(0); }
const host = readFileSync(cnamePath, 'utf8').trim();
const key = readFileSync(join(root, 'site/indexnow-key.txt'), 'utf8').trim();
const urlList = [...readFileSync(join(dist, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => new URL(u).host === host);
const body = { host, key, keyLocation: `https://${host}/${key}.txt`, urlList };
if (dry) { console.log(JSON.stringify(body, null, 2)); process.exit(0); }

// The engines fetch the key file before trusting the ping: make sure the live site already serves it.
const live = await fetch(body.keyLocation).then((r) => (r.ok ? r.text() : '')).catch(() => '');
if (live.trim() !== key) { console.error(`indexnow: ${body.keyLocation} does not serve the key yet (deploy first, wait a minute for Pages)`); process.exit(1); }
const res = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) });
// 200 = accepted, 202 = accepted and key check pending. Anything else is a real failure.
console.log(`indexnow: ${res.status} ${res.statusText} for ${urlList.length} URLs`);
process.exit(res.status === 200 || res.status === 202 ? 0 : 1);
