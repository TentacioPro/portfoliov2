// Checks every direction: 6 page views x 4 widths for horizontal overflow, console errors and missing content.
// Needs the lab served at http://127.0.0.1:4400 (python -m http.server 4400 --bind 127.0.0.1).
// node design/tools/check.mjs --dir <folder with NN-*.html or x-*.html pages> [shots]
// With "shots", home screenshots at 1440 and 375 go to qa-shots/<folder>/.
import { chromium } from 'playwright';
import { readdirSync, mkdirSync } from 'node:fs';
const DIR = process.argv.includes('--dir') ? process.argv[process.argv.indexOf('--dir') + 1] : 'design/templates/hum';
const files = readdirSync(DIR).filter((f) => /^(\d\d?|[a-z]+)-.*\.html$|^hum\.html$/.test(f));
const pages = ['home', 'writing', 'essay/when-sari-is-not-yes', 'essay/from-agenticloop-to-markdown-state', 'note/agent-evals', 'about'];
const widths = [1440, 1280, 768, 375];
const shots = process.argv.includes('shots'); if (shots) mkdirSync(`qa-shots/${DIR}`, { recursive: true });
const browser = await chromium.launch();
// Width 'rm' = 1280 with prefers-reduced-motion: everything must be visible at once, nothing hidden mid-animation.
const jobs = files.flatMap((f) => [...widths, 'rm'].map((w) => [f, w]));
const out = [];
async function run([f, w]) {
  if (w === 'rm') {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' }); const page = await ctx.newPage();
    await page.goto(`http://127.0.0.1:4400/${DIR}/${f}#home`, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(400);
    const hidden = await page.evaluate(() => [...document.querySelectorAll('main *')].filter((e) => e.checkVisibility && e.innerText?.trim() && getComputedStyle(e).opacity < 0.5).length);
    if (hidden) out.push(`FAIL ${f} reduced motion: ${hidden} element(s) still faded`);
    return ctx.close();
  }
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => m.type() === 'error' && !/fonts\.g|ERR_/.test(m.text()) && errs.push(m.text()));
  await page.goto(`http://127.0.0.1:4400/${DIR}/${f}#home`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(3800);
  for (const p of pages) {
    if (p !== 'home') { await page.evaluate((h) => { location.hash = h; }, p); await page.waitForTimeout(250); }
    const r = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, h1: !!document.querySelector('h1'), text: document.querySelector('main')?.innerText.length || 0 }));
    if (r.over > 1 || !r.h1 || r.text < 200) out.push(`FAIL ${f} @${w} #${p}: overflow ${r.over}px h1 ${r.h1} text ${r.text}`);
    if (shots && p === 'home' && (w === 1440 || w === 375)) await page.screenshot({ path: `qa-shots/${DIR}/${f.replace('.html', '')}-${w}.png` });
  }
  if (errs.length) out.push(`ERR ${f} @${w}: ${[...new Set(errs)].join(' | ')}`);
  await ctx.close();
}
const pool = Array.from({ length: 8 }, async () => { while (jobs.length) await run(jobs.shift()); });
await Promise.all(pool);
await browser.close();
console.log(out.join('\n'));
console.log(out.length ? `lab: ${out.length} problem(s)` : `lab: pass (${files.length} directions x ${pages.length} page views x ${widths.length} widths)`);
process.exit(out.length ? 1 : 0);
