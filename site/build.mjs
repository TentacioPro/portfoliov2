// Static build: home, writing index, one page per post, feed, sitemap, 404.
// node site/build.mjs  ->  dist/
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, copyFileSync, existsSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import * as C from './content.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist');
// Builds for https://abishek.pro (root path, dist/CNAME). SITE_DOMAIN= (empty) builds for the old github.io /portfoliov2/ path.
const DOMAIN = process.env.SITE_DOMAIN ?? 'abishek.pro';
const BASE = DOMAIN ? '/' : '/portfoliov2/';
const ORIGIN = DOMAIN ? `https://${DOMAIN}` : 'https://tentaciopro.github.io';

// ---------- analytics and search console (local, git-ignored) ----------
// site/analytics.local.json: { "cloudflareToken": "...", "googleSiteVerification": "..." } (see site/analytics.example.json).
// Env vars CF_BEACON_TOKEN and GOOGLE_SITE_VERIFICATION win over the file. Missing values leave a comment, so the build still works.
const localCfg = (() => { const f = join(root, 'site/analytics.local.json'); try { return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {}; } catch (e) { console.warn(`analytics: ${f} is not valid JSON, ignored`); return {}; } })();
const CF_TOKEN = (process.env.CF_BEACON_TOKEN ?? localCfg.cloudflareToken ?? '').trim();
const GSC_CODE = (process.env.GOOGLE_SITE_VERIFICATION ?? localCfg.googleSiteVerification ?? '').trim();
const safeToken = (v) => /^[A-Za-z0-9_-]+$/.test(v);
if (CF_TOKEN && !safeToken(CF_TOKEN)) { console.error('analytics: cloudflareToken has unexpected characters'); process.exit(1); }
if (GSC_CODE && !safeToken(GSC_CODE)) { console.error('analytics: googleSiteVerification has unexpected characters (paste only the content="..." value)'); process.exit(1); }
// The beacon loads only on the live host, and never in a browser the owner opted out:
// open any page with ?notrack=1 once per browser (phone, laptop) to stop counting it, ?notrack=0 to count it again.
// The flag lives in that browser's localStorage. Cloudflare Web Analytics stores no IPs, so a whole network can't be excluded.
const LIVE_HOST = DOMAIN || 'tentaciopro.github.io';
const beacon = CF_TOKEN
  ? `<script>
(function () {
  var k = 'noanalytics', off = false;
  try {
    var q = new URLSearchParams(location.search);
    if (q.has('notrack')) {
      if (q.get('notrack') === '0') localStorage.removeItem(k); else localStorage.setItem(k, '1');
      q.delete('notrack');
      history.replaceState(null, '', location.pathname + (String(q) ? '?' + q : '') + location.hash);
      alert(localStorage.getItem(k) === '1' ? 'Visits from this browser are no longer counted.' : 'Visits from this browser are counted again.');
    }
    off = localStorage.getItem(k) === '1';
  } catch (e) {}
  if (off || location.hostname !== '${LIVE_HOST}') return;
  var s = document.createElement('script');
  s.type = 'module'; s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', '{"token": "${CF_TOKEN}"}');
  document.body.appendChild(s);
})();
</script>`
  : '<!-- analytics: Cloudflare Web Analytics token not set (site/analytics.local.json) -->';
const verification = GSC_CODE
  ? `<meta name="google-site-verification" content="${GSC_CODE}">`
  : '<!-- search console: verification code not set (site/analytics.local.json) -->';

// ---------- share images (rendered by site/render-og.mjs into site/og/) ----------
const ogDir = join(root, 'site/og');
const OG = { width: 1200, height: 630 };
const ogImage = (rel) => (existsSync(join(ogDir, rel)) ? rel : 'home.png');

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
// Template switch: SITE_TEMPLATE=lumen (default, the live site) or hum (locked; styles arrive with the rebuild).
const TEMPLATE = process.env.SITE_TEMPLATE || 'lumen';
const tdir = join(root, 'site/templates', TEMPLATE);
const T = JSON.parse(readFileSync(join(tdir, 'template.json'), 'utf8'));
if (!T.styles.length) { console.error(`template "${TEMPLATE}": ${T.status}`); process.exit(1); }
const fonts = T.fonts;

function page({ title, description, path, body, here, type = 'website', image = 'home.png', imageAlt = C.site.shareAlt, published, jsonld = [], head = '', noindex = false }) {
  const url = `${ORIGIN}${BASE}${path === '404.html' ? '' : path}`;
  const img = `${ORIGIN}${BASE}og/${image}`;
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
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<link rel="alternate" type="application/rss+xml" title="Writing" href="${BASE}feed.xml">
<meta name="author" content="Abishek M">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="Abishek M">
<meta property="og:locale" content="en_IN">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${img}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="${OG.width}">
<meta property="og:image:height" content="${OG.height}">
<meta property="og:image:alt" content="${esc(imageAlt)}">
${type === 'profile' ? '<meta property="profile:first_name" content="Abishek">\n<meta property="profile:last_name" content="M">\n' : ''}${type === 'article' ? `<meta property="article:published_time" content="${published}">\n<meta property="article:author" content="${ORIGIN}${BASE}">\n` : ''}<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${img}">
<meta name="twitter:image:alt" content="${esc(imageAlt)}">
${head}${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>\n`).join('')}<meta name="color-scheme" content="light dark">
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
        <li><button class="theme-toggle" type="button" data-theme-toggle hidden>dark<span class="theme-toggle__mode"> mode</span></button></li>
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
  function paint() { var n = cur() === 'dark' ? 'light' : 'dark'; b.innerHTML = n + '<span class="theme-toggle__mode"> mode</span>'; b.setAttribute('aria-label', 'Switch to ' + n + ' mode'); }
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
${beacon}
</body>
</html>
`;
}

// ---------- community (WhatsApp group) ----------
// No script: choosing a reason or typing one makes the field valid, and CSS :has() shows the QR.
// COMMUNITY_PREVIEW=1 renders it with a stand-in QR so the layout can be checked before the real link exists.
const PREVIEW_COMMUNITY = process.env.COMMUNITY_PREVIEW === '1';
const communityReady = () => {
  const K = C.community;
  return K && ((K.invite && /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+$/.test(K.invite) && existsSync(join(root, 'site/images', K.qr))) || PREVIEW_COMMUNITY);
};
function communitySection() {
  const K = C.community;
  if (!communityReady()) { console.log('community: invite or QR not set, section left out'); return ''; }
  const href = K.invite || '#community';
  const qr = K.invite ? `<img class="community__qr" src="${BASE}assets/${esc(K.qr)}" width="220" height="220" alt="QR code to join the WhatsApp group" loading="lazy">`
    : '<div class="community__qr community__qr--stand-in" role="img" aria-label="QR code stand-in">qr</div>';
  return `<section class="section" id="community" aria-labelledby="community-h">
  <div class="container community">
    <div class="community__text">
      <h2 id="community-h">${esc(K.head)}</h2>
      <p class="lead">${esc(K.line)}</p>
      <dl class="rows">
        ${K.rules.map(([t, d]) => `<div class="row"><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}
      </dl>
    </div>
    <div class="community__gate well">
      <fieldset class="community__ask">
        <legend>${esc(K.ask)}</legend>
        <div class="community__choices">
          ${K.choices.map((c, i) => `<label class="chip"><input type="radio" name="why" value="${esc(c)}" id="why-${i}"><span>${esc(c)}</span></label>`).join('')}
        </div>
        <label class="community__own"><span>${esc(K.own)}</span><input type="text" name="why-own" required minlength="3" maxlength="80" autocomplete="off" placeholder="I want to read more about…"></label>
      </fieldset>
      <div class="community__reveal" aria-live="polite">
        ${qr}
        <p>${esc(K.reveal)}</p>
        <a class="btn btn--primary" href="${href}" rel="noopener">open in whatsapp</a>
      </div>
    </div>
  </div>
</section>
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

${communitySection()}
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
  return page({ title: C.site.title, description: C.site.description, path: '', body, here: 'home', type: 'profile', jsonld: [C.person], head: `${verification}\n` });
}

function postRow(p, compact = false) {
  return `<li class="postrow"><a href="${BASE}writing/${p.slug}/"><span class="postrow__title">${esc(p.title)}</span>${compact ? '' : `<span class="postrow__summary">${esc(p.summary)}</span>`}</a><span class="postrow__meta"><time datetime="${p.date}">${fmtDate(p.date)}</time><span class="tag">${p.kind === 'written' ? 'essay' : 'note'}</span></span></li>`;
}

// ---------- writing ----------
const minutes = (p) => Math.max(1, Math.round(p.body.split(/\s+/).filter(Boolean).length / 220));
const slugify = (t) => t.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const written = posts.filter((p) => p.kind === 'written');
const notes = posts.filter((p) => p.kind !== 'written');

function essayRow(p) {
  return `<li class="essay">
    <a class="essay__link" href="${BASE}writing/${p.slug}/">
      <span class="essay__meta"><time datetime="${p.date}">${fmtDate(p.date)}</time><span>${minutes(p)} min read</span>${p.project ? `<span class="tag">${esc(p.project)}</span>` : ''}</span>
      <span class="essay__title">${esc(p.title)}</span>
      <span class="essay__summary">${esc(p.summary)}</span>
    </a>
  </li>`;
}
function noteCell(p) {
  return `<li class="note">
    <a class="note__link" href="${BASE}writing/${p.slug}/">
      <span class="note__title">${esc(p.title)}</span>
      <span class="note__summary">${esc(p.summary)}</span>
      <span class="note__source">${esc(p.source || 'reading note')}</span>
    </a>
  </li>`;
}

function writingIndex() {
  const body = `
<section class="section section--first section--banner">
  <div class="container">
    <h1 class="page-head">building in public</h1>
    <p class="lead">Essays on what I build and what broke, then short notes on what I read.</p>
  </div>
</section>
<section class="section section--tight" aria-labelledby="essays-h">
  <div class="container shelf">
    <div class="shelf__head">
      <h2 id="essays-h">essays</h2>
      <p class="shelf__count">${written.length} so far</p>
    </div>
    <ol class="essays">${written.map(essayRow).join('')}</ol>
  </div>
</section>
<section class="section section--band" aria-labelledby="notes-h">
  <div class="container shelf">
    <div class="shelf__head">
      <h2 id="notes-h">reading notes</h2>
      <p class="shelf__count">What I took from someone else’s work, with a link to the original.</p>
    </div>
    <ol class="notes">${notes.map(noteCell).join('')}</ol>
  </div>
</section>`;
  return page({ title: 'Writing, Abishek M', description: 'Essays on building voice agents and working with coding agents, plus reading notes.', path: 'writing/', body, here: 'writing' });
}

function withIds(html) {
  const toc = [];
  const out = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, inner) => { const id = slugify(inner); toc.push([id, inner]); return `<h2 id="${id}">${inner}</h2>`; });
  return { html: out, toc };
}

function author() {
  return `<aside class="author" aria-label="About the author">
    <p class="author__name">Abishek M</p>
    <p class="author__line">AI engineer in Chennai. I build real-time voice agents and the backends behind them, and I am open to AI engineer roles in India or remote.</p>
    <p class="actions"><a class="btn btn--primary btn--small" href="mailto:${C.site.email}">email me</a><a class="btn btn--secondary btn--small" href="${BASE}#work">see the work</a></p>
  </aside>`;
}

function postPage(p) {
  const essay = p.kind === 'written';
  const { html, toc } = withIds(marked.parse(p.body));
  const meta = `<p class="article__meta"><time datetime="${p.date}">${fmtDate(p.date)}</time><span>${minutes(p)} min read</span><span class="tag">${essay ? 'essay' : 'note'}</span>${p.project ? `<span class="tag">${esc(p.project)}</span>` : ''}</p>`;

  if (essay) {
    const i = written.indexOf(p);
    const newer = written[i - 1], older = written[i + 1];
    const pager = (newer || older) ? `<nav class="pager" aria-label="More essays">
      ${older ? `<a class="pager__link" href="${BASE}writing/${older.slug}/"><span class="pager__label">older essay</span><span class="pager__title">${esc(older.title)}</span></a>` : '<span></span>'}
      ${newer ? `<a class="pager__link pager__link--next" href="${BASE}writing/${newer.slug}/"><span class="pager__label">newer essay</span><span class="pager__title">${esc(newer.title)}</span></a>` : ''}
    </nav>` : '';
    const rail = toc.length > 1 ? `<nav class="toc" aria-label="On this page"><p class="toc__label">on this page</p><ol>${toc.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ol></nav>` : '';
    const body = `
<article class="article article--essay">
  <header class="section section--first">
    <div class="container article__head">
      ${meta}
      <h1 class="article__title">${esc(p.title.toLowerCase())}</h1>
      <p class="lead article__dek">${esc(p.summary)}</p>
    </div>
  </header>
  <div class="container article__body">
    <div class="article__rail">${rail}</div>
    <div class="prose prose--essay">${html}</div>
  </div>
  <footer class="container article__end">
    ${author()}
    ${pager}
  </footer>
</article>`;
    return page(postMeta(p, body));
  }

  const others = notes.filter((n) => n !== p).slice(0, 3);
  const source = p.link ? `<div class="source well">
      <p class="source__label">reading note on</p>
      <p class="source__name">${esc(p.source || p.link)}</p>
      <p><a class="btn btn--secondary btn--small" href="${esc(p.link)}">read the original</a></p>
    </div>` : '';
  const body = `
<article class="article article--note">
  <header class="section section--first">
    <div class="container article__head article__head--note">
      ${meta}
      <h1 class="article__title article__title--note">${esc(p.title.toLowerCase())}</h1>
      <p class="lead article__dek">${esc(p.summary)}</p>
    </div>
  </header>
  <div class="container note__body">
    <div class="prose">${html}<p class="note__disclaimer">My notes, not a copy of the original.</p></div>
    ${source}
  </div>
  <footer class="container article__end">
    <h2 class="article__more">more reading notes</h2>
    <ol class="notes notes--more">${others.map(noteCell).join('')}</ol>
    <p class="more"><a href="${BASE}writing/">all writing</a></p>
  </footer>
</article>`;
  return page(postMeta(p, body));
}

function postMeta(p, body) {
  const path = `writing/${p.slug}/`;
  const image = ogImage(`writing/${p.slug}.png`);
  return {
    title: `${p.title}, Abishek M`, description: p.summary, path, body, here: 'writing',
    type: 'article', published: p.date, image,
    imageAlt: image === 'home.png' ? C.site.shareAlt : `${p.title}: ${p.kind === 'written' ? 'an essay' : 'a reading note'} by Abishek M, Applied AI Engineer.`,
    jsonld: [{
      '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.summary,
      datePublished: p.date, url: `${ORIGIN}${BASE}${path}`, image: `${ORIGIN}${BASE}og/${image}`,
      author: { '@type': 'Person', name: C.person.name, url: C.person.url },
      ...(p.kind !== 'written' && p.link ? { isBasedOn: p.link } : {}),
    }],
  };
}

function notFound() {
  const body = `<section class="section section--first"><div class="container"><h1 class="page-head">nothing here</h1><p class="lead">That page moved or never existed. The <a href="${BASE}">home page</a> and <a href="${BASE}writing/">writing</a> are still here.</p></div></section>`;
  return page({ title: 'Not found, Abishek M', description: 'This page moved or never existed. The home page and the writing on abishek.pro are still here.', path: '404.html', body, noindex: true });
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
// Every public page; 404 stays out. lastmod for posts is the post date; home and writing take the newest post's.
const newest = posts[0]?.date;
const urls = [['', newest], ['writing/', newest], ...posts.map((p) => [`writing/${p.slug}/`, p.date])];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `<url><loc>${ORIGIN}${BASE}${u}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);
write('.nojekyll', '');
mkdirSync(join(out, 'assets'), { recursive: true });
// site.css imports tokens.css and base.css (layer base) by relative URL.
if (DOMAIN) writeFileSync(join(out, 'CNAME'), `${DOMAIN}
`);
for (const f of T.styles) copyFileSync(join(tdir, 'styles', f), join(out, 'assets', f));
if (existsSync(ogDir)) cpSync(ogDir, join(out, 'og'), { recursive: true });
if (C.community?.invite && existsSync(join(root, 'site/images', C.community.qr))) copyFileSync(join(root, 'site/images', C.community.qr), join(out, 'assets', C.community.qr));
else console.warn('og: site/og/ missing, share images will 404 (run npm run og)');
console.log(`analytics: cloudflare ${CF_TOKEN ? 'on' : 'off (no token)'}, search console tag ${GSC_CODE ? 'on' : 'off (no code)'}`);
console.log(`built ${posts.length} posts (template ${TEMPLATE}), ${posts.filter((p) => p.kind === 'written').length} essays -> dist/`);
