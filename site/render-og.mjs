// Share images, rendered with Playwright from the site's own hero, tokens and fonts.
//   node site/render-og.mjs                 -> site/og/home.png and site/og/writing/<slug>.png (1200x630)
//   node site/render-og.mjs --banner <file> -> also a 1584x396 LinkedIn banner at <file>
// Runs the build first (it needs dist/assets). Commit the PNGs; the build copies site/og/ into dist/og/.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import * as C from './content.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ogDir = join(root, 'site/og');
const work = join(root, 'dist/.og-src');
const LIMIT = 300 * 1024;
const bannerAt = process.argv.indexOf('--banner');
const bannerFile = bannerAt > 0 ? process.argv[bannerAt + 1] : null;

execFileSync(process.execPath, [join(root, 'site/build.mjs')], { stdio: 'inherit' });
const T = JSON.parse(readFileSync(join(root, 'site/templates', process.env.SITE_TEMPLATE || 'lumen', 'template.json'), 'utf8'));
const css = pathToFileURL(join(root, 'dist/assets/site.css')).href;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmtDate = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

const posts = readdirSync(join(root, 'posts'))
  .filter((f) => f.endsWith('.md') && f !== 'README.md')
  .map((f) => {
    const raw = readFileSync(join(root, 'posts', f), 'utf8').replace(/\r\n/g, '\n');
    const meta = Object.fromEntries(raw.split('\n---')[0].split('\n').filter((l) => l.includes(':')).map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]));
    return { ...meta, slug: f.replace(/\.md$/, '') };
  })
  .filter((p) => p.status === 'published');

const H = C.hero;
const lane = (cls = '') => `<ol class="callpath__lane ${cls}">${H.path.map((n, i) => `<li class="node${i === 3 ? ' node--code' : ''}">${esc(n)}</li>`).join('')}</ol>`;

// Card-only layout. Colours, fonts and spacing come from the template tokens.
const cardCss = `
  html, body { margin: 0; background: var(--color-paper); }
  .card { box-sizing: border-box; position: relative; overflow: hidden; display: grid; background: var(--color-paper); color: var(--color-ink); }
  .card .mark { font: 400 var(--text-md)/1 var(--font-outlier); color: var(--color-muted); letter-spacing: 0; }
  .card .mark b { font-weight: 400; color: var(--color-accent); }
  .card h1 { margin: 0; font-family: var(--font-display); font-weight: var(--display-weight); letter-spacing: var(--tracking-display); line-height: 0.98; }
  .card .verb { color: var(--color-accent-2); font-style: italic; }
  .card .lead { margin: 0; color: var(--color-ink-2); }
  .card .callpath { min-height: 0; padding: var(--space-lg); gap: var(--space-lg); }
  .card .node { min-height: 56px; }
  /* home: the hero, cropped to 1200x630 */
  .home { width: 1200px; height: 630px; padding: var(--space-2xl) var(--space-2xl) var(--space-xl); grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); grid-template-rows: 1fr auto; column-gap: var(--space-xl); align-items: center; }
  .home .text { display: grid; gap: var(--space-lg); }
  .home h1 { font-size: 92px; }
  .home .lead { font-size: var(--text-xl); line-height: 1.3; }
  .home .cardfoot { grid-column: 1 / -1; display: flex; justify-content: space-between; border-top: var(--rule-hair) solid var(--color-rule); padding-top: var(--space-md); }
  /* post: title first, the call path as a quiet strip */
  .post { width: 1200px; height: 630px; padding: var(--space-2xl); display: flex; flex-direction: column; gap: var(--space-lg); }
  .post > .mark { margin: 0; }
  .post h1 { font-size: 76px; max-width: 18ch; align-self: end; }
  .post .lead { font-size: var(--text-xl); line-height: 1.35; max-width: 52ch; }
  .post .body { display: grid; gap: var(--space-lg); margin-top: auto; }
  .post .cardfoot { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-xl); align-items: center; border-top: var(--rule-hair) solid var(--color-rule); padding-top: var(--space-lg); }
  .post .callpath__lane .node { min-height: 40px; font-size: var(--text-xs); }
  .who { display: grid; gap: var(--space-2xs); }
  .who strong { font: 500 var(--text-lg)/1.2 var(--font-body); }
  .who span { font: 400 var(--text-sm)/1.2 var(--font-outlier); color: var(--color-muted); }
  /* LinkedIn banner: the photo covers the left third, so text lives in the right two-thirds */
  .banner { width: 1584px; height: 396px; grid-template-columns: 528px minmax(0, 1fr); }
  .banner .side { border-right: var(--rule-hair) solid var(--color-rule); }
  .banner .main { display: grid; align-content: center; justify-items: end; text-align: right; gap: var(--space-sm); padding: var(--space-lg) var(--space-2xl) var(--space-lg) var(--space-xl); }
  .banner h1 { font-size: 60px; max-width: none; }
  .banner p { margin: 0; }
  .banner .keys { font: 500 var(--text-lg)/1.3 var(--font-body); color: var(--color-ink-2); }
  .banner .site { font: 400 var(--text-md)/1.3 var(--font-outlier); color: var(--color-accent); }
  .banner .callpath__lane { width: 720px; margin-top: var(--space-xs); }
  .banner .callpath__lane .node { min-height: 40px; font-size: var(--text-xs); }
`;

const doc = (inner) => `<!doctype html><html lang="en" data-theme="light"><head><meta charset="utf-8">${T.fonts}<link rel="stylesheet" href="${css}"><style>${cardCss}</style></head><body>${inner}</body></html>`;

const homeCard = () => doc(`<main class="card home blueprint">
  <div class="text">
    <h1>${esc(H.headBefore)} <span class="verb">${esc(H.verb)}</span> ${esc(H.headAfter)}</h1>
    <p class="lead">Applied AI Engineer in Chennai, building real-time voice agents and their backends.</p>
  </div>
  <figure class="callpath well">
    ${lane()}
    <div class="callpath__seal"><span class="node node--code">${esc(H.seal.from)}</span><span class="callpath__rule" aria-hidden="true"></span><span class="node node--code">${esc(H.seal.to)}</span></div>
    <dl class="callpath__readouts">${H.readouts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd class="readout">${esc(v)}</dd></div>`).join('')}</dl>
  </figure>
  <div class="cardfoot"><span class="mark">abishek m · <b>abishek.pro</b></span><span class="mark">open to AI roles in India or remote</span></div>
</main>`);

const postCard = (p) => doc(`<main class="card post">
  <p class="mark">${p.kind === 'written' ? 'essay' : 'reading note'} · ${fmtDate(p.date)}</p>
  <div class="body">
    <h1>${esc(p.title.toLowerCase())}</h1>
    <p class="lead">${esc(p.summary)}</p>
  </div>
  <div class="cardfoot">
    <div class="who"><strong>Abishek M</strong><span>Applied AI Engineer · <b style="font-weight:400;color:var(--color-accent)">abishek.pro</b></span></div>
    ${lane()}
  </div>
</main>`);

const bannerCard = () => doc(`<main class="card banner">
  <div class="side blueprint" aria-hidden="true"></div>
  <div class="main">
    <h1>voice agents that <span class="verb">listen</span>, in tamil and english</h1>
    <p class="keys">Applied AI Engineer · LiveKit · MCP · LangGraph · FastAPI · Azure</p>
    <p class="site">abishek.pro · open to roles in India and remote</p>
    ${lane()}
  </div>
</main>`);

const jobs = [{ out: join(ogDir, 'home.png'), html: homeCard(), w: 1200, h: 630 }];
for (const p of posts) jobs.push({ out: join(ogDir, 'writing', `${p.slug}.png`), html: postCard(p), w: 1200, h: 630 });
if (bannerFile) jobs.push({ out: bannerFile, html: bannerCard(), w: 1584, h: 396 });

rmSync(ogDir, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
let bad = 0;
for (const [i, j] of jobs.entries()) {
  const src = join(work, `card-${i}.html`);
  writeFileSync(src, j.html);
  await page.setViewportSize({ width: j.w, height: j.h });
  await page.goto(pathToFileURL(src).href, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.evaluate(() => { const c = document.querySelector('.card'); return [...c.querySelectorAll('h1, .lead, .callpath, .cardfoot, .main')].some((e) => { const r = e.getBoundingClientRect(), b = c.getBoundingClientRect(); return r.bottom > b.bottom + 1 || r.right > b.right + 1; }); });
  mkdirSync(dirname(j.out), { recursive: true });
  await page.screenshot({ path: j.out, clip: { x: 0, y: 0, width: j.w, height: j.h } });
  const kb = Math.round(statSync(j.out).size / 1024);
  const over = statSync(j.out).size > LIMIT;
  if (over || overflow) bad++;
  console.log(`${over || overflow ? 'FAIL' : 'ok  '} ${j.w}x${j.h} ${kb} KB${overflow ? ' (text overflows)' : ''} ${j.out.replace(root, '.')}`);
}
await browser.close();
rmSync(work, { recursive: true, force: true });
execFileSync(process.execPath, [join(root, 'site/build.mjs')], { stdio: 'inherit' });
if (bad) { console.error(`og: ${bad} image(s) over 300 KB or overflowing`); process.exit(1); }
