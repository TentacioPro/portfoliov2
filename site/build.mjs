// Static build: home, writing index, one page per post, feed, sitemap, 404.
// node site/build.mjs  ->  dist/
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import * as C from './content.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist');
const BASE = '/portfoliov2/';
const ORIGIN = 'https://tentaciopro.github.io';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------- posts ----------
function parsePost(file) {
  const raw = readFileSync(join(root, 'posts', file), 'utf8').replace(/\r\n/g, '\n');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`no front matter: ${file}`);
  const meta = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  for (const k of ['title', 'date', 'kind', 'status', 'summary']) if (!meta[k]) throw new Error(`${file}: missing ${k}`);
  return { ...meta, slug: file.replace(/\.md$/, ''), body: m[2] };
}
const posts = readdirSync(join(root, 'posts'))
  .filter((f) => f.endsWith('.md') && f !== 'README.md')
  .map(parsePost)
  .filter((p) => p.status === 'published')
  .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.kind === 'written' ? -1 : 1));

const fmtDate = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

// ---------- shell ----------
const fonts = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Geist:wght@400;500&family=Geist+Mono:wght@400&display=swap" rel="stylesheet">';

function page({ title, description, path, body, here }) {
  const nav = [
    ['work', `${BASE}#work`, 'work'],
    ['writing', `${BASE}writing/`, 'writing'],
  ];
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${ORIGIN}${BASE}${path}">
<link rel="alternate" type="application/rss+xml" title="Writing" href="${BASE}feed.xml">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta name="color-scheme" content="light dark">
<script>try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}</script>
${fonts}
<link rel="stylesheet" href="${path === '404.html' ? BASE : '../'.repeat(path.split('/').filter(Boolean).length - (path.endsWith('.html') ? 1 : 0))}assets/site.css">
</head>
<body>
<a class="skip" href="#main">skip to content</a>
<header class="nav">
  <div class="container nav__row">
    <a class="wordmark" href="${BASE}" aria-label="Abishek M, home">abishek m</a>
    <nav aria-label="main">
      <ul class="nav__links">
        ${nav.map(([k, href, label]) => `<li><a href="${href}"${here === k ? ' aria-current="page"' : ''}>${label}</a></li>`).join('')}
        <li><button class="theme-toggle" type="button" data-theme-toggle hidden>dark mode</button></li>
        <li><a class="btn btn--secondary btn--small" href="mailto:${C.site.email}">email</a></li>
      </ul>
    </nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="container foot__row">
    <p class="foot__name">Abishek M, Chennai</p>
    <ul class="foot__links">
      <li><a href="mailto:${C.site.email}">${C.site.email}</a></li>
      ${C.site.links.map((l) => `<li><a href="${l.href}">${l.label}</a></li>`).join('')}
      <li><a href="${BASE}feed.xml">rss</a></li>
    </ul>
  </div>
</footer>
<script>
(function () {
  var b = document.querySelector('[data-theme-toggle]'); if (!b) return;
  var r = document.documentElement, m = matchMedia('(prefers-color-scheme: dark)');
  function cur() { return r.dataset.theme || (m.matches ? 'dark' : 'light'); }
  function paint() { var n = cur() === 'dark' ? 'light' : 'dark'; b.textContent = n + ' mode'; b.setAttribute('aria-label', 'Switch to ' + n + ' mode'); }
  b.hidden = false; paint();
  b.addEventListener('click', function () {
    var n = cur() === 'dark' ? 'light' : 'dark', sys = m.matches ? 'dark' : 'light';
    if (n === sys) { delete r.dataset.theme; try { localStorage.removeItem('theme'); } catch (e) {} }
    else { r.dataset.theme = n; try { localStorage.setItem('theme', n); } catch (e) {} }
    paint();
  });
  m.addEventListener('change', paint);
})();
</script>
</body>
</html>
`;
}

// ---------- home ----------
function home() {
  const H = C.hero;
  const diagram = `
    <figure class="callpath well blueprint" aria-label="Diagram of the NammaKural call path">
      <ol class="callpath__lane">
        ${H.path.map((n, i) => `<li class="node${i === 3 ? ' node--code' : ''}">${esc(n)}</li>`).join('')}
      </ol>
      <div class="callpath__seal">
        <span class="node node--code">${esc(H.seal.from)}</span>
        <span class="callpath__rule" aria-hidden="true"></span>
        <span class="node node--code">${esc(H.seal.to)}</span>
      </div>
      <dl class="callpath__readouts">
        ${H.readouts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd class="readout">${esc(v)}</dd></div>`).join('')}
      </dl>
      <figcaption>${esc(H.caption)}</figcaption>
    </figure>`;

  const latest = posts.slice(0, 3);
  const body = `
<section class="hero">
  <div class="container hero__grid">
    <div class="hero__text">
      <h1>${esc(H.headBefore)} <span class="verb">${esc(H.verb)}</span> ${esc(H.headAfter)}</h1>
      <p class="lead">${esc(H.line)}</p>
      <p class="actions">
        <a class="btn btn--primary" href="${H.primary.href}">${esc(H.primary.label)}</a>
        <a class="btn btn--secondary" href="${H.secondary.href}">${esc(H.secondary.label)}</a>
      </p>
    </div>
    ${diagram}
  </div>
</section>

<section class="section" id="work" aria-labelledby="work-h">
  <div class="container">
    <h2 id="work-h">${esc(C.work.head)}</h2>
    <table class="index">
      <thead><tr><th scope="col">project</th><th scope="col">what it does</th><th scope="col" class="num">year</th></tr></thead>
      <tbody>
        ${C.work.rows.map((r) => `<tr><th scope="row">${r.href ? `<a href="${r.href}">${esc(r.name)}</a>` : esc(r.name)}</th><td>${esc(r.what)}</td><td class="num">${esc(r.years)}</td></tr>`).join('')}
      </tbody>
    </table>
  </div>
</section>

<section class="section section--band" aria-labelledby="fig-h">
  <div class="container">
    <h2 id="fig-h">${esc(C.figures.head)}</h2>
    <dl class="figures">
      ${C.figures.items.map((f) => `<div class="figure-cell"><dt>${esc(f.label)}</dt><dd><span class="figure-value">${esc(f.value)}</span> <span class="readout">${esc(f.unit)}</span></dd></div>`).join('')}
    </dl>
  </div>
</section>

<section class="section section--statement">
  <div class="container">
    <p class="statement">${esc(C.statement.text)}</p>
    <p class="lead statement__line">${esc(C.statement.line)}</p>
  </div>
</section>

<section class="section" aria-labelledby="method-h">
  <div class="container rows-grid">
    <h2 id="method-h">${esc(C.method.head)}</h2>
    <dl class="rows">
      ${C.method.rows.map((r) => `<div class="row"><dt>${esc(r.title)}</dt><dd>${esc(r.text)}</dd></div>`).join('')}
    </dl>
  </div>
</section>

<section class="section" aria-labelledby="writing-h">
  <div class="container">
    <div class="split-head">
      <h2 id="writing-h">building in public</h2>
      <p class="lead">What I build and what broke.</p>
    </div>
    <ol class="postlist postlist--compact">
      ${latest.map((p) => postRow(p, true)).join('')}
    </ol>
    <p class="more"><a href="${BASE}writing/">all writing</a></p>
  </div>
</section>

<section class="section section--band" aria-labelledby="path-h">
  <div class="container">
    <h2 id="path-h">${esc(C.path.head)}</h2>
    <table class="index index--path">
      <tbody>
        ${C.path.rows.map(([a, b, c]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td><td class="num">${esc(c)}</td></tr>`).join('')}
      </tbody>
    </table>
  </div>
</section>

<section class="section section--close" aria-labelledby="close-h">
  <div class="container close">
    <h2 id="close-h">${esc(C.close.head)}</h2>
    <p class="lead">${esc(C.close.line)}</p>
    <p class="actions"><a class="btn btn--primary" href="mailto:${C.site.email}">email me</a></p>
  </div>
</section>`;
  return page({ title: C.site.title, description: C.site.description, path: '', body, here: 'home' });
}

function postRow(p, compact = false) {
  return `<li class="postrow"><a href="${BASE}writing/${p.slug}/"><span class="postrow__title">${esc(p.title)}</span>${compact ? '' : `<span class="postrow__summary">${esc(p.summary)}</span>`}</a><span class="postrow__meta"><time datetime="${p.date}">${fmtDate(p.date)}</time><span class="tag">${p.kind === 'written' ? 'essay' : 'note'}</span></span></li>`;
}

// ---------- writing ----------
function writingIndex() {
  const written = posts.filter((p) => p.kind === 'written');
  const notes = posts.filter((p) => p.kind !== 'written');
  const body = `
<section class="section section--first section--banner">
  <div class="container">
    <h1 class="page-head">building in public</h1>
    <p class="lead">Essays on what I build and what broke, then short reading notes.</p>
  </div>
</section>
<section class="section section--tight" aria-labelledby="essays-h">
  <div class="container">
    <h2 id="essays-h">essays</h2>
    <ol class="postlist">${written.map(postRow).join('')}</ol>
  </div>
</section>
<section class="section section--tight" aria-labelledby="notes-h">
  <div class="container">
    <h2 id="notes-h">reading notes</h2>
    <ol class="postlist">${notes.map((p) => postRow(p, true)).join('')}</ol>
  </div>
</section>`;
  return page({ title: 'Writing, Abishek M', description: 'Essays on building voice agents and working with coding agents, plus reading notes.', path: 'writing/', body, here: 'writing' });
}

function postPage(p) {
  const source = p.kind === 'curated' && p.link
    ? `<p class="article__source">From <a href="${esc(p.link)}">${esc(p.source || p.link)}</a>. My notes, not a copy.</p>` : '';
  const body = `
<article class="section section--first article">
  <div class="container article__wrap">
    <p class="article__meta"><time datetime="${p.date}">${fmtDate(p.date)}</time><span class="tag">${p.kind === 'written' ? 'essay' : 'note'}</span></p>
    <h1 class="page-head">${esc(p.title.toLowerCase())}</h1>
    <p class="lead">${esc(p.summary)}</p>
    ${source}
    <div class="prose">${marked.parse(p.body)}</div>
    <p class="more"><a href="${BASE}writing/">all writing</a></p>
  </div>
</article>`;
  return page({ title: `${p.title}, Abishek M`, description: p.summary, path: `writing/${p.slug}/`, body, here: 'writing' });
}

function notFound() {
  const body = `<section class="section section--first"><div class="container"><h1 class="page-head">nothing here</h1><p class="lead">That page moved or never existed. The <a href="${BASE}">home page</a> and <a href="${BASE}writing/">writing</a> are still here.</p></div></section>`;
  return page({ title: 'Not found, Abishek M', description: 'Page not found.', path: '404.html', body });
}

function feed() {
  const items = posts.map((p) => `<item><title>${esc(p.title)}</title><link>${ORIGIN}${BASE}writing/${p.slug}/</link><guid>${ORIGIN}${BASE}writing/${p.slug}/</guid><pubDate>${new Date(`${p.date}T00:00:00Z`).toUTCString()}</pubDate><description>${esc(p.summary)}</description></item>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Abishek M, writing</title><link>${ORIGIN}${BASE}writing/</link><description>Building voice agents in public.</description>${items}</channel></rss>`;
}

// ---------- write ----------
rmSync(out, { recursive: true, force: true });
const write = (rel, html) => { const f = join(out, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); };
write('index.html', home());
write('writing/index.html', writingIndex());
for (const p of posts) write(`writing/${p.slug}/index.html`, postPage(p));
write('404.html', notFound());
write('feed.xml', feed());
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}${BASE}sitemap.xml\n`);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', 'writing/', ...posts.map((p) => `writing/${p.slug}/`)].map((u) => `<url><loc>${ORIGIN}${BASE}${u}</loc></url>`).join('')}</urlset>`);
write('.nojekyll', '');
mkdirSync(join(out, 'assets'), { recursive: true });
// site.css imports tokens.css and base.css (layer base) by relative URL.
for (const f of ['tokens.css', 'base.css', 'site.css']) copyFileSync(join(root, 'site/styles', f), join(out, 'assets', f));
console.log(`built ${posts.length} posts, ${posts.filter((p) => p.kind === 'written').length} essays -> dist/`);
