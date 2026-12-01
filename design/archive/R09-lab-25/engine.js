// Design lab engine: renders home, writing, essay, note and about from window.SITE
// for one direction (window.V). Routes: #home #writing #essay/<slug> #note/<slug> #about
(() => {
  const S = window.SITE, V = window.V || {};
  const L = Object.assign({ work: 'work i shipped', figures: S.figures.head, method: S.method.head, path: S.path.head, latest: 'latest writing', essays: 'essays', notes: 'reading notes', writing: 'writing', about: 'about', home: 'home', related: 'related notes', subscribe: 'new essays by email', comments: 'comments and reactions' }, V.labels || {});
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const essays = S.posts.filter((p) => p.kind === 'written'), notes = S.posts.filter((p) => p.kind === 'curated');

  // Line icons (Lucide shapes, 1.5 stroke)
  const P = {
    github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    rss: '<path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/>',
    out: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    msg: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  };
  const icon = (n, s = 18) => `<svg class="ico" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

  // Essay cover diagrams, drawn from the real systems
  function cover(p) {
    const box = (x, y, w, t, cls = '') => `<g class="cv-node ${cls}"><rect x="${x}" y="${y}" width="${w}" height="44" rx="8"/><text x="${x + w / 2}" y="${y + 27}" text-anchor="middle">${esc(t)}</text></g>`;
    const arrow = (x1, y1, x2, y2) => `<path class="cv-edge" d="M${x1} ${y1} L${x2} ${y2}" marker-end="url(#ah)"/>`;
    let g = '';
    if (p.project === 'NammaKural') {
      const steps = S.hero.path, w = 118, gap = 26;
      steps.forEach((t, i) => { const x = 20 + i * (w + gap); g += box(x, 40, w, t, i === 3 ? 'cv-key' : ''); if (i) g += arrow(x - gap + 2, 62, x - 4, 62); });
      g += `<path class="cv-edge cv-dash" d="M${20 + 3 * (w + gap) + w / 2} 86 V128" marker-end="url(#ah)"/>` + box(20 + 3 * (w + gap) - 40, 132, w + 80, 'sealed after 2 confirmations', 'cv-key');
      g += `<text class="cv-note" x="20" y="164">the model drafts, code decides</text>`;
    } else if (p.project === 'AgenticLoop') {
      ['spec', 'failing test', 'smallest fix', 'gate', 'decision', 'state'].forEach((t, i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2, x = 150 + Math.cos(a) * 110 - 50, y = 92 + Math.sin(a) * 66 - 22; g += box(x, y, 100, t); });
      g += arrow(300, 92, 420, 92);
      ['STATE.md', 'DECISIONS.md', 'EVIDENCE.md'].forEach((t, i) => { g += box(440, 30 + i * 54, 220, t, i === 0 ? 'cv-key' : ''); });
      g += `<text class="cv-note" x="440" y="196">a few files, each hashed</text>`;
    } else {
      ['saved link', 'private index', 'what i remember', 'the link'].forEach((t, i) => { const x = 20 + i * 172; g += box(x, 60, 148, t, i === 3 ? 'cv-key' : ''); if (i) g += arrow(x - 22, 82, x - 4, 82); });
      g += `<text class="cv-note" x="20" y="150">search by the advice, not the title</text>`;
    }
    return `<figure class="cover"><svg viewBox="0 0 740 200" role="img" aria-label="Diagram for ${esc(p.title)}"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="currentColor"/></marker></defs>${g}</svg></figure>`;
  }

  // ---------- views ----------
  const header = (here) => `<header class="top"><a class="brand" href="#home">${V.brand ? V.brand(S) : esc(S.site.name)}</a><nav aria-label="Main">${[['home', L.home], ['writing', L.writing], ['about', L.about]].map(([k, t]) => `<a href="#${k}"${here === k ? ' aria-current="page"' : ''}>${esc(t)}</a>`).join('')}</nav></header>`;
  const footer = () => `<footer class="foot"><p class="foot-line">${esc(S.close.line)}</p><ul class="foot-links"><li><a href="mailto:${S.site.email}">${icon('mail')}<span>${S.site.email}</span></a></li>${S.site.links.map((l) => `<li><a href="${l.href}">${icon(l.label)}<span>${l.label}</span></a></li>`).join('')}<li><a href="#writing">${icon('rss')}<span>rss</span></a></li></ul><p class="foot-small">Design lab mockup, ${esc(V.name || '')}. Real content, not deployed.</p></footer>`;

  const postRow = (p) => `<li class="post ${p.kind}"><a href="#${p.kind === 'written' ? 'essay' : 'note'}/${p.slug}"><span class="post-date">${fmt(p.date)}</span><span class="post-title">${esc(p.title)}</span><span class="post-sum">${esc(p.summary)}</span>${p.kind === 'curated' ? `<span class="post-src">${p.format === 'video' ? icon('play', 14) : icon('book', 14)}${esc(p.source)}</span>` : `<span class="post-src">${icon('clock', 14)}${p.minutes} min read</span>`}</a></li>`;

  function home() {
    const h = S.hero;
    const heroHtml = V.hero ? V.hero(S, { esc, icon }) : `<h1 class="hero-head">${esc(h.headBefore)} <em>${esc(h.verb)}</em> ${esc(h.headAfter)}</h1><p class="hero-line">${esc(h.line)}</p>`;
    return `<section class="hero" id="top">${heroHtml}<p class="hero-cta"><a class="btn" href="${h.primary.href}">${icon('mail', 16)}${esc(h.primary.label)}</a><a class="btn ghost" href="#work">${esc(h.secondary.label)}</a></p></section>
<section class="intro r"><img class="intro-photo" src="${S.photos.portrait}" alt="Abishek at home" width="480" height="600"><div><p class="statement">${esc(S.statement.text)}</p><p>${esc(S.statement.line)}</p><p class="loc">${icon('pin', 16)}Chennai, open to Bengaluru, Hyderabad or remote</p></div></section>
<section class="work r" id="work"><h2>${esc(L.work)}</h2><ol class="work-list">${S.work.rows.map((w, i) => `<li class="work-row"><span class="work-n">${String(i + 1).padStart(2, '0')}</span><div><h3>${w.href ? `<a href="${w.href}">${esc(w.name)}${icon('out', 14)}</a>` : esc(w.name)}</h3><p class="work-for">${esc(w.for)}</p><p class="work-what">${esc(w.what)}</p></div><span class="work-years">${esc(w.years)}</span></li>`).join('')}</ol></section>
<section class="figures r"><h2>${esc(L.figures)}</h2><ul class="fig-list">${S.figures.items.map((f) => `<li class="fig"><span class="fig-v">${esc(f.value)}<small>${esc(f.unit)}</small></span><span class="fig-l">${esc(f.label)}</span></li>`).join('')}</ul><ul class="readouts">${h.readouts.map(([k, v]) => `<li><span>${esc(k)}</span><b>${esc(v)}</b></li>`).join('')}</ul></section>
<section class="method r"><h2>${esc(L.method)}</h2><ul class="method-list">${S.method.rows.map((m) => `<li><h3>${esc(m.title)}</h3><p>${esc(m.text)}</p></li>`).join('')}</ul></section>
<section class="latest r"><h2>${esc(L.latest)}</h2><ul class="post-list">${essays.map(postRow).join('')}${notes.slice(0, 3).map(postRow).join('')}</ul><p><a class="more" href="#writing">all ${S.posts.length} posts</a></p></section>
<section class="close r"><h2>${esc(S.close.head)}</h2><p>${esc(S.close.line)}</p><p class="hero-cta"><a class="btn" href="mailto:${S.site.email}">${icon('mail', 16)}email me</a><a class="btn ghost" href="#about">read the route</a></p></section>`;
  }

  const writing = () => `<section class="page-head r"><h1>${esc(L.writing)}</h1><p>What I built and what broke, then short notes on what I read and watched.</p></section>
<section class="essays r"><h2>${esc(L.essays)}</h2><ul class="post-list big">${essays.map(postRow).join('')}</ul></section>
<section class="notes r"><h2>${esc(L.notes)}</h2><ul class="post-list compact">${notes.map(postRow).join('')}</ul></section>`;

  const subscribe = () => `<aside class="subscribe r"><h2>${esc(L.subscribe)}</h2><p>One email when an essay goes up. No tracking, unsubscribe any time.</p><form onsubmit="event.preventDefault();this.querySelector('output').textContent='Mockup: the real box uses Buttondown or Substack.'"><label for="em" class="sr">Email address</label><input id="em" type="email" placeholder="you@example.com" required><button class="btn">subscribe</button><output></output></form></aside>`;
  const comments = () => `<section class="comments r"><h2>${icon('msg', 18)}${esc(L.comments)}</h2><div class="giscus-mock"><p class="reacts">${['👍', '❤️', '🚀', '👀'].map((e) => `<span>${e} 0</span>`).join('')}</p><p>Comments load here from GitHub Discussions (giscus). Sign in with GitHub to reply.</p></div></section>`;

  function essay(slug) {
    const p = essays.find((x) => x.slug === slug) || essays[0];
    return `<article class="essay"><header class="essay-head r"><p class="kicker">essay · ${fmt(p.date)} · ${p.minutes} min read · ${esc(p.project || '')}</p><h1>${esc(p.title)}</h1><p class="dek">${esc(p.summary)}</p></header>${V.cover ? V.cover(p, cover) : cover(p)}
${p.toc.length ? `<nav class="toc r" aria-label="Contents"><h2>contents</h2><ol>${p.toc.map((t) => `<li>${esc(t)}</li>`).join('')}</ol></nav>` : ''}<div class="prose r">${p.html}</div>
<aside class="author r"><img src="${S.photos.avatar}" alt="" width="64" height="64"><div><p><b>${esc(S.site.name)}</b>, AI engineer in Chennai. I build voice agents and write about what broke.</p><p class="author-links"><a href="mailto:${S.site.email}">${icon('mail', 15)}email</a><a href="${S.site.links[0].href}">${icon('github', 15)}github</a></p></div></aside>${comments()}${subscribe()}</article>`;
  }

  function note(slug) {
    const p = notes.find((x) => x.slug === slug) || notes[0];
    const rel = notes.filter((x) => x !== p).slice(0, 3);
    return `<article class="note"><header class="note-head r"><p class="kicker">reading note · ${fmt(p.date)}${p.format === 'video' ? ' · video' : ''}</p><h1>${esc(p.title)}</h1><p class="dek">${esc(p.summary)}</p></header>
<div class="note-card r"><p class="note-src">${p.format === 'video' ? icon('play', 16) : icon('book', 16)}${esc(p.source)}</p><a class="btn ghost" href="${p.link}">read the original${icon('out', 14)}</a></div>
<div class="prose r">${p.html}</div><section class="related r"><h2>${esc(L.related)}</h2><ul class="post-list compact">${rel.map(postRow).join('')}</ul></section></article>`;
  }

  function about() {
    const A = S.about;
    return `<section class="page-head about-head r"><h1>${esc(A.head)}</h1><p class="dek">${esc(A.lead)}</p></section>
<section class="about-split r"><img class="about-photo" src="${S.photos.seated}" alt="Abishek seated at home" width="640" height="800"><div><h2>the route</h2><ol class="route">${A.route.map((r) => `<li><span class="route-when">${esc(r.when)}</span><h3>${esc(r.what)}</h3><p class="route-where">${esc(r.where)}</p><p>${esc(r.note)}</p></li>`).join('')}</ol></div></section>
<section class="side r"><h2>side roads</h2><ul class="side-list">${A.side.map((s) => `<li><h3>${esc(s.what)}</h3><p>${esc(s.where)}${s.note ? `. ${esc(s.note)}` : ''}</p></li>`).join('')}</ul></section>
<section class="about-more r"><div><h2>${esc(L.method)}</h2><ul class="method-list">${S.method.rows.map((m) => `<li><h3>${esc(m.title)}</h3><p>${esc(m.text)}</p></li>`).join('')}</ul></div><div><h2>teaching and play</h2><p>${esc(A.teach)}</p><p>${esc(A.play)}</p><p><b>Languages:</b> ${esc(A.languages)}</p></div></section>
<section class="about-photos r"><img src="${S.photos.veshti}" alt="Abishek in a veshti at home" width="480" height="600" loading="lazy"><img src="${S.photos.avatar}" alt="Portrait of Abishek" width="480" height="480" loading="lazy"></section>
<section class="close r"><h2>what i am looking for</h2><p>${esc(A.looking)}</p><p class="hero-cta"><a class="btn" href="mailto:${S.site.email}">${icon('mail', 16)}email me</a></p></section>`;
  }

  // ---------- motion helpers ----------
  // loop(): rAF loop capped at 2x density, paused off-screen and in background tabs; static frame if reduced.
  function loop(canvas, draw) {
    // draw(ctx, w, h, seconds, fresh) returns false when the motion has settled; the loop then stops.
    // fresh is true on the first frame after a resize (the canvas was cleared). Reduced motion gets the settled frame.
    const ctx = canvas.getContext('2d'); let w, h, on = true, done = false, fresh = true, raf, t0 = performance.now();
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2), r = canvas.getBoundingClientRect(); w = r.width; h = r.height; canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); fresh = true; };
    const still = () => { draw(ctx, w, h, 1e6, true); fresh = false; };
    size(); addEventListener('resize', () => { size(); if (reduced || done) still(); });
    const tick = (n) => { if (!on || done) return; const f = fresh; fresh = false; if (draw(ctx, w, h, (n - t0) / 1000, f) === false) { done = true; return; } raf = requestAnimationFrame(tick); };
    if (reduced) { still(); return; }
    new IntersectionObserver(([e]) => { on = e.isIntersecting && !document.hidden; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(tick); }).observe(canvas);
    document.addEventListener('visibilitychange', () => { on = !document.hidden; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(tick); });
  }
  // stream(): reveal words one by one (partial then final), once.
  function stream(el, ms = 260) {
    const words = el.textContent.trim().split(/\s+/); if (reduced) return Promise.resolve();
    el.innerHTML = words.map((w) => `<span class="w">${esc(w)}</span>`).join(' ');
    const spans = [...el.querySelectorAll('.w')];
    return new Promise((res) => spans.forEach((s, i) => setTimeout(() => { s.classList.add('on'); if (i === spans.length - 1) res(); }, 200 + i * ms)));
  }
  const H = { esc, icon, reduced, loop, stream, S };

  // ---------- router ----------
  const ROUTES = ['home', 'writing', 'essay', 'note', 'about'];
  function render() {
    let [view, slug] = (location.hash.slice(1) || 'home').split('/');
    if (!ROUTES.includes(view)) {
      // In-page anchor such as #work: scroll to it on the home page instead of re-rendering.
      const go = () => document.getElementById(view)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      if (document.body.dataset.view === 'home' && document.getElementById(view)) return go();
      view = 'home'; setTimeout(go, 50);
    }
    const here = view === 'essay' || view === 'note' ? 'writing' : view;
    const body = { home, writing, essay: () => essay(slug), note: () => note(slug), about }[view] || home;
    document.body.dataset.view = view;
    document.getElementById('app').innerHTML = `${header(here)}<main id="main" class="main">${body()}</main>${footer()}`;
    scrollTo(0, 0);
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.r').forEach((el) => (reduced ? el.classList.add('in') : io.observe(el)));
    // Arrival motion plays on the first visit to a view in this tab, then the page arrives settled.
    const key = `arrived:${V.name}:${view}`, first = !sessionStorage.getItem(key);
    sessionStorage.setItem(key, '1');
    if (V.arrive) V.arrive(view, document.getElementById('main'), Object.assign({}, H, { first: first && !reduced }));
  }
  if (V.fonts) document.head.insertAdjacentHTML('beforeend', `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${V.fonts}&display=swap">`);
  document.title = `${V.name || 'Design lab'} · Abishek M`;
  addEventListener('hashchange', render);
  render();
})();
