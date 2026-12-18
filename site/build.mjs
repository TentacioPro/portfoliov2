// Static build: home, writing index, one page per post, feed, sitemap, 404.
// node site/build.mjs  ->  dist/
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, copyFileSync, existsSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import * as C from './content.mjs';
import * as V from './visuals.mjs';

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
// GoatCounter counts events Cloudflare can't: link clicks, the WhatsApp reveal, reading to the end. Site code = the part before .goatcounter.com.
const GC_CODE = (process.env.GOATCOUNTER_CODE ?? localCfg.goatcounterCode ?? '').trim();
const safeToken = (v) => /^[A-Za-z0-9_-]+$/.test(v);
if (CF_TOKEN && !safeToken(CF_TOKEN)) { console.error('analytics: cloudflareToken has unexpected characters'); process.exit(1); }
if (GC_CODE && !safeToken(GC_CODE)) { console.error('analytics: goatcounterCode has unexpected characters (only the site code, e.g. abishek)'); process.exit(1); }
if (GSC_CODE && !safeToken(GSC_CODE)) { console.error('analytics: googleSiteVerification has unexpected characters (paste only the content="..." value)'); process.exit(1); }
// The beacon loads only on the live host, and never in a browser the owner opted out:
// open any page with ?notrack=1 once per browser (phone, laptop) to stop counting it, ?notrack=0 to count it again.
// The flag lives in that browser's localStorage. Cloudflare Web Analytics stores no IPs, so a whole network can't be excluded.
const LIVE_HOST = DOMAIN || 'tentaciopro.github.io';
const beacon = (CF_TOKEN || GC_CODE)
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
  ${CF_TOKEN ? `var s = document.createElement('script');
  s.type = 'module'; s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', '{"token": "${CF_TOKEN}"}');
  document.body.appendChild(s);` : ''}
  ${GC_CODE ? `var g = document.createElement('script');
  g.async = true; g.src = 'https://gc.zgo.at/count.js';
  g.setAttribute('data-goatcounter', 'https://${GC_CODE}.goatcounter.com/count');
  document.body.appendChild(g);` : ''}
})();
</script>
<script>
// Events for GoatCounter (a no-op when it isn't loaded): outbound links, email, data-track links, data-track-open details, data-track-seen sections.
(function () {
  function ev(name, title, n) {
    var g = window.goatcounter;
    if (g && g.count) g.count({ path: name, title: title || name, event: true });
    else if ((n || 0) < 30) setTimeout(function () { ev(name, title, (n || 0) + 1); }, 500); // count.js loads async: wait up to 15 s
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var t = a.getAttribute('data-track'), h = a.getAttribute('href');
    if (t) ev(t, a.href);
    else if (/^mailto:/.test(h)) ev('click-email');
    else if (/^https?:/.test(h) && a.host !== location.host) ev('out-' + a.host.replace(/^www\./, ''), a.href);
  });
  document.querySelectorAll('details[data-track-open]').forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) ev(d.getAttribute('data-track-open')); });
  });
  var s = document.querySelector('[data-track-seen]');
  if (s && 'IntersectionObserver' in window) {
    var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { ev(s.getAttribute('data-track-seen')); o.disconnect(); } }, { threshold: 0.4 });
    o.observe(s);
  }
})();
</script>`
  : '<!-- analytics: Cloudflare and GoatCounter not set (site/analytics.local.json) -->';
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
    ['hire', `${BASE}hire/`, 'hire'],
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
${head}${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>\n`).join('')}<meta name="color-scheme" content="light">
<script>try{if(localStorage.getItem('theme')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}</script>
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
        <li><button class="theme-toggle theme-toggle--icon" type="button" data-theme-toggle hidden aria-label="Switch to dark mode"><svg class="theme-toggle__icon theme-toggle__icon--moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg><svg class="theme-toggle__icon theme-toggle__icon--sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button></li>
        ${C.site.links.filter((l) => V.navIcons[l.label]).map((l) => `<li><a class="nav__icon" href="${l.href}" aria-label="${l.label === 'github' ? 'GitHub' : 'LinkedIn'}">${V.navIcons[l.label]}</a></li>`).join('')}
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
  // Light for everyone by default; dark only when the visitor picks it (remembered in this browser).
  var r = document.documentElement;
  function cur() { return r.dataset.theme === 'dark' ? 'dark' : 'light'; }
  function paint() { var n = cur() === 'dark' ? 'light' : 'dark'; b.setAttribute('aria-label', 'Switch to ' + n + ' mode'); b.title = 'Switch to ' + n + ' mode'; }
  b.hidden = false; paint();
  b.addEventListener('click', function () {
    if (cur() === 'dark') { delete r.dataset.theme; try { localStorage.removeItem('theme'); } catch (e) {} }
    else { r.dataset.theme = 'dark'; try { localStorage.setItem('theme', 'dark'); } catch (e) {} }
    paint();
  });
})();
</script>
<script>${V.motionScript}</script>
<script>${V.touchScript}</script>
${beacon}
</body>
</html>
`;
}

// ---------- community (WhatsApp group) ----------
// The last home section. A native <details> button reveals the QR and the invite link, so it works without script;
// the event script above counts reaching the section, opening it and clicking through. Left out until invite and QR exist.
const INVITE_RE = /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+$/;
const communityReady = () => { const K = C.community; return !!(K && INVITE_RE.test(K.invite || '') && existsSync(join(root, 'site/images', K.qr))); };
function communitySection() {
  const K = C.community;
  if (!communityReady()) { console.log('community: invite or QR not set, section left out'); return ''; }
  return `
<section class="section section--band section--community" id="community" aria-labelledby="community-h" data-track-seen="community-seen">
  <div class="container community">
    <div class="community__text">
      <h2 id="community-h">${esc(K.head)}</h2>
      <p class="lead">${esc(K.line)}</p>
      <div class="community__terms">
        <div><h3>what it is</h3><ul>${K.is.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
        <div><h3>what it isn't</h3><ul>${K.isnt.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
      </div>
      <p class="community__welcome">${esc(K.welcome)}</p>
    </div>
    <div class="community__gate">
      <p class="community__hint">${esc(K.hint)}</p>
      <details data-track-open="community-reveal">
      <summary class="btn btn--primary">${esc(K.button)}</summary>
      <div class="community__reveal">
        <img class="community__qr" src="${BASE}assets/${esc(K.qr)}" width="280" height="305" alt="WhatsApp QR code for the ${esc(K.name)} group">
        <p>${esc(K.reveal)}</p>
        <a class="btn btn--secondary" href="${esc(K.invite)}" rel="noopener" data-track="community-join">open in whatsapp</a>
      </div>
      </details>
    </div>
  </div>
</section>`;
}

// abishek.pro/join/: a shareable, counted link to the group (both analytics load here), then forward to the invite.
function joinPage() {
  const K = C.community;
  const body = `<section class="section section--first section--close"><div class="container close">
    <h1 class="page-head">opening whatsapp</h1>
    <p class="lead">Taking you to ${esc(K.name)}. If nothing happens, <a href="${esc(K.invite)}" data-track="community-join-qr">open the group here</a>.</p>
  </div></section>
<script>addEventListener('load', function () { setTimeout(function () { location.replace(${JSON.stringify(K.invite)}); }, 1200); });</script>`;
  return page({ title: `${K.name} · WhatsApp group`, description: 'Taking you to Exploration with Abishek, a free WhatsApp group for sharing what I read on tech, AI and life.', path: 'join/', body, here: 'join', noindex: true, head: `<meta http-equiv="refresh" content="5;url=${esc(K.invite)}">\n` });
}

// ---------- hire ----------
// The page a recruiter's AI assistant should land on: plain facts, stack, proof with links, and the questions asked.
function hirePage() {
  const H = C.hire;
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: H.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })), about: { '@id': `${ORIGIN}${BASE}#person` } };
  const body = `<section class="section section--first hire" aria-labelledby="hire-h">
  <div class="container">
    <h1 id="hire-h" class="page-head">${esc(H.head)}</h1>
    <p class="lead hire__lead">${esc(H.lead)}</p>
    <p class="actions"><a class="btn btn--primary" href="mailto:${C.site.email}?subject=Voice%20AI%20role">email me</a> <a class="btn" href="${BASE}#work">see the work</a></p>
    <dl class="hire__facts">${H.facts.map(([k, v]) => `<div class="hire__fact"><dt>${esc(k)}</dt><dd>${k === 'contact' ? `<a href="mailto:${esc(v)}">${esc(v)}</a>` : esc(v)}</dd></div>`).join('')}</dl>
  </div>
</section>
<section class="section" aria-labelledby="stack-h">
  <div class="container">
    <h2 id="stack-h">${esc(H.stackHead)}</h2>
    <dl class="hire__stack">${H.stack.map(([k, v]) => `<div class="hire__row"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  </div>
</section>
<section class="section section--band" aria-labelledby="proof-h">
  <div class="container">
    <h2 id="proof-h">${esc(H.proofHead)}</h2>
    <ol class="hire__proof">${H.proof.map((p, i) => `<li class="hire__claim" style="--i:${i}"><h3>${esc(p.claim)}</h3><p>${esc(p.text)}</p>${p.href ? `<a href="${esc(p.href)}">${esc(p.link)}</a>` : ''}</li>`).join('')}</ol>
  </div>
</section>
<section class="section" aria-labelledby="faq-h">
  <div class="container">
    <h2 id="faq-h">${esc(H.faqHead)}</h2>
    <div class="hire__faq">${H.faq.map(([q, a]) => `<details class="hire__q"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
  </div>
</section>
<section class="section section--close" aria-labelledby="hire-close-h">
  <div class="container close close--photo">
    <div class="close__frame"><img src="${BASE}assets/me-p05-640.webp" width="160" height="160" alt="Abishek M" loading="lazy" decoding="async"></div>
    <h2 id="hire-close-h">${esc(C.close.head)}</h2>
    <p class="lead">${esc(C.close.line)}</p>
    <p class="actions"><a class="btn btn--primary" href="mailto:${C.site.email}?subject=Voice%20AI%20role">email me</a></p>
  </div>
</section>`;
  return page({ title: 'Hire Abishek M · voice AI engineer in Chennai, available now', description: 'Voice AI engineer in Chennai, available now for roles in India or remote. LiveKit, Sarvam, ElevenLabs, Azure Voice Live, Twilio, LangGraph, MCP. Proof for each claim.', path: 'hire/', body, here: 'hire', jsonld: [faqLd] });
}

// ---------- home ----------
// Home structured data: the page is a ProfilePage about the Person, on a WebSite by the same Person.
function homeGraph() {
  const { '@context': _ctx, ...person } = C.person;
  const pid = `${ORIGIN}${BASE}#person`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { ...person, '@id': pid },
      { '@type': 'WebSite', '@id': `${ORIGIN}${BASE}#website`, url: `${ORIGIN}${BASE}`, name: C.site.name, description: C.site.description, publisher: { '@id': pid }, inLanguage: 'en' },
      { '@type': 'ProfilePage', '@id': `${ORIGIN}${BASE}`, url: `${ORIGIN}${BASE}`, name: C.site.title, isPartOf: { '@id': `${ORIGIN}${BASE}#website` }, mainEntity: { '@id': pid }, about: { '@id': pid }, ...(posts[0] ? { dateModified: posts[0].date } : {}) },
    ],
  };
}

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
    <ol class="works">
      ${C.work.rows.map((r) => `<li class="work">${V.workFigures[r.name] ? `<figure class="work__fig well blueprint">${V.workFigures[r.name]}</figure>` : '<span></span>'}<div><h3 class="work__name">${r.href ? `<a href="${r.href}">${esc(r.name)}</a>` : esc(r.name)}</h3><p class="work__text">${esc(r.what)}</p></div><span class="work__year">${esc(r.years)}</span></li>`).join('\n      ')}
    </ol>
  </div>
</section>

<section class="section section--band" aria-labelledby="fig-h">
  <div class="container">
    <h2 id="fig-h">${esc(C.figures.head)}</h2>
    <dl class="figures">
      ${C.figures.items.map((f) => `<div class="figure-cell"><dt>${esc(f.label)}</dt><dd><span class="figure-value">${esc(f.value)}</span> <span class="readout">${esc(f.unit)}</span>${V.figureExtra(f)}</dd></div>`).join('')}
    </dl>
  </div>
</section>

<section class="section section--statement">
  <div class="container">
    <p class="statement">${esc(C.statement.text)}</p>
    <p class="lead statement__line">${esc(C.statement.line)}</p>
    ${V.journey}
    <script>${V.journeyScript}</script>
  </div>
</section>

<section class="section" aria-labelledby="method-h">
  <div class="container rows-grid">
    <h2 id="method-h">${esc(C.method.head)}</h2>
    <dl class="rows">
      ${C.method.rows.map((r) => `<div class="row"><dt>${V.methodIcons[r.title] || ''}${esc(r.title)}</dt><dd>${esc(r.text)}${r.title === 'Any coding agent' ? V.toolLogos : ''}</dd></div>`).join('')}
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
    ${V.timeline}
    <table class="index index--path">
      <tbody>
        ${C.path.rows.map(([a, b, c]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td><td class="num">${esc(c)}</td></tr>`).join('')}
      </tbody>
    </table>
  </div>
</section>

<section class="section section--close" aria-labelledby="close-h">
  <div class="container close close--photo">
    <div class="close__frame"><img src="${BASE}assets/me-p05-640.webp" width="160" height="160" alt="Abishek M" loading="lazy" decoding="async"></div>
    <h2 id="close-h">${esc(C.close.head)}</h2>
    <p class="lead">${esc(C.close.line)}</p>
    <p class="actions"><a class="btn btn--primary" href="mailto:${C.site.email}">email me</a> <a class="btn" href="${BASE}hire/">why hire me</a></p>
  </div>
</section>${communitySection()}`;
  return page({ title: C.site.title, description: C.site.description, path: '', body, here: 'home', type: 'profile', jsonld: [homeGraph()], head: `${verification}\n` });
}

function postRow(p, compact = false) {
  return `<li class="postrow"><a href="${BASE}writing/${p.slug}/">${V.postIcon(p)}<span class="postrow__title">${esc(p.title)}</span>${compact ? '' : `<span class="postrow__summary">${esc(p.summary)}</span>`}</a><span class="postrow__meta"><time datetime="${p.date}">${fmtDate(p.date)}</time><span class="tag">${p.kind === 'written' ? 'essay' : 'note'}</span></span></li>`;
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
  const parsed = withIds(marked.parse(p.body));
  const { toc } = parsed;
  let { html } = parsed;
  const fig = V.essayFigures[p.slug];
  if (fig) {
    const m = new RegExp(`<h2 id="${fig.after}"[^>]*>[\\s\\S]*?</h2>`).exec(html);
    if (!m) { console.error(`visuals: heading #${fig.after} not found in ${p.slug}`); process.exit(1); }
    html = html.slice(0, m.index + m[0].length) + fig.html + html.slice(m.index + m[0].length);
  }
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
      author: { '@type': 'Person', '@id': `${ORIGIN}${BASE}#person`, name: C.person.name, url: C.person.url },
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

// llms.txt (llmstxt.org): who this is, the work, measured results and every page, in plain Markdown for AI assistants.
function llms() {
  const L = C.llms;
  const essays = posts.filter((p) => p.kind === 'written');
  const notes = posts.filter((p) => p.kind !== 'written');
  const line = (p) => `- [${p.title}](${ORIGIN}${BASE}writing/${p.slug}/): ${p.summary}`;
  return [
    `# ${C.site.name}`, '',
    `> ${L.summary}`, '',
    L.distinct, '',
    L.principle, '',
    `Contact: ${C.site.email}`, '',
    '## Hiring', '',
    C.hire.lead,
    ...C.hire.facts.map(([k, v]) => `- ${k}: ${v}`), '',
    '## Work', '',
    ...C.work.rows.map((r) => `- ${r.name} (${r.years}): ${r.what}${r.href ? ` ${r.href}` : ''}`), '',
    '## Measured results', '',
    ...C.figures.items.map((f) => `- ${f.value} ${f.unit}: ${f.label}`),
    `- ${C.hero.caption} Link drop recovery: ${C.hero.readouts[0][1]}; round trip p95: ${C.hero.readouts[1][1]}; state api: ${C.hero.readouts[2][1]}.`, '',
    '## How he works with coding agents', '',
    ...C.method.rows.map((r) => `- ${r.title}: ${r.text}`), '',
    '## Path', '',
    ...C.path.rows.map(([a, b, c]) => `- ${a}, ${b}, ${c}`), '',
    '## Pages', '',
    `- [Home](${ORIGIN}${BASE}): who he is, the work, measured results`,
    `- [Hire](${ORIGIN}${BASE}hire/): availability, location, stack, proof for each claim, and common questions`,
    `- [Writing](${ORIGIN}${BASE}writing/): essays and reading notes`,
    `- [RSS feed](${ORIGIN}${BASE}feed.xml)`, '',
    '## Essays', '',
    ...essays.map(line), '',
    '## Profiles', '',
    ...C.site.links.map((l) => `- ${l.label}: ${l.href}`), '',
    '## Optional', '',
    ...notes.map(line), '',
  ].join('\n');
}

// IndexNow (indexnow.org): Bing, Yandex, Seznam and Naver accept one ping for changed URLs. The key is public by design:
// it is served at /<key>.txt so the engines can check the ping came from this site. site/indexnow.mjs sends the ping.
const INDEXNOW_KEY = readFileSync(join(root, 'site/indexnow-key.txt'), 'utf8').trim();
if (!/^[a-f0-9]{32}$/.test(INDEXNOW_KEY)) { console.error('indexnow: site/indexnow-key.txt must hold 32 hex characters'); process.exit(1); }

// ---------- write ----------
rmSync(out, { recursive: true, force: true });
const write = (rel, html) => { const f = join(out, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); };
write('index.html', home());
write('writing/index.html', writingIndex());
write('hire/index.html', hirePage());
for (const p of posts) write(`writing/${p.slug}/index.html`, postPage(p));
write('404.html', notFound());
write('feed.xml', feed());
write('llms.txt', llms());
write(`${INDEXNOW_KEY}.txt`, INDEXNOW_KEY);
// Every crawler is welcome, search and AI alike; llms.txt is listed for the tools that look for it.
write('robots.txt', `User-agent: *\nAllow: /\n\n# Plain-language summary for AI assistants: ${ORIGIN}${BASE}llms.txt\nSitemap: ${ORIGIN}${BASE}sitemap.xml\n`);
// Every public page; 404 stays out. lastmod for posts is the post date; home and writing take the newest post's.
const newest = posts[0]?.date;
const urls = [['', newest], ['hire/', newest], ['writing/', newest], ...posts.map((p) => [`writing/${p.slug}/`, p.date])];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `<url><loc>${ORIGIN}${BASE}${u}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);
write('.nojekyll', '');
mkdirSync(join(out, 'assets'), { recursive: true });
// site.css imports tokens.css and base.css (layer base) by relative URL.
if (DOMAIN) writeFileSync(join(out, 'CNAME'), `${DOMAIN}
`);
for (const f of T.styles) copyFileSync(join(tdir, 'styles', f), join(out, 'assets', f));
copyFileSync(join(root, 'site/images/me-p05-640.webp'), join(out, 'assets/me-p05-640.webp'));
if (existsSync(ogDir)) cpSync(ogDir, join(out, 'og'), { recursive: true });
if (existsSync(join(root, 'site/files'))) cpSync(join(root, 'site/files'), join(out, 'files'), { recursive: true });
if (communityReady()) { copyFileSync(join(root, 'site/images', C.community.qr), join(out, 'assets', C.community.qr)); write('join/index.html', joinPage()); }
else console.warn('og: site/og/ missing, share images will 404 (run npm run og)');
console.log(`analytics: cloudflare ${CF_TOKEN ? 'on' : 'off (no token)'}, goatcounter ${GC_CODE ? 'on' : 'off (no code)'}, search console tag ${GSC_CODE ? 'on' : 'off (no code)'}`);
console.log(`built ${posts.length} posts (template ${TEMPLATE}), ${posts.filter((p) => p.kind === 'written').length} essays -> dist/`);
