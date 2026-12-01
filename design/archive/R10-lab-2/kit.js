// Design lab 2 kit: routing, escaping, icons, photos and data access only. No layout lives here:
// each direction writes its own templates for home, writing, essay, note and about.
(() => {
  const S = window.SITE;
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (d, o = { day: 'numeric', month: 'short', year: 'numeric' }) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' });
  const essays = S.posts.filter((p) => p.kind === 'written'), notes = S.posts.filter((p) => p.kind === 'curated');
  // The one photograph of Abishek used anywhere on the site (owner's choice, 1 Dec).
  let ME = { src: '../../../site/images/home-seated-1280.webp', small: '../../../site/images/home-seated-640.webp', alt: 'Abishek seated on a carved wooden bench at home, in a veshti', w: 1280, h: 1600 };
  // Photo picker (index.html): ?photo=p07 or the saved choice swaps the one photo in every direction.
  const pick = new URLSearchParams(location.search).get('photo') || localStorage.getItem('lab2-photo');
  // Where the face sits in each candidate (x% y%), so every crop centres on him.
  const FOCUS = { p32: [52, 52], p04: [52, 46], p05: [58, 50] };
  if (pick && /^p\d\d$/.test(pick)) { localStorage.setItem('lab2-photo', pick); ME = { src: `photos/${pick}.webp`, small: `photos/${pick}.webp`, alt: 'Abishek M at home', w: 1280, h: 2276 }; }
  const [fx, fy] = (pick && FOCUS[pick]) || [50, 28]; ME.fy = fy / 100;
  const focus = () => document.querySelectorAll(`img[src="${ME.src}"], img[src="${ME.small}"]`).forEach((i) => { i.style.objectPosition = `${fx}% ${fy}%`; });
  // Library stand-ins (Wikimedia Commons), linked not downloaded; credited in each footer.
  const wm = (f, w = 1280) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f)}?width=${w}`;
  const PHOTOS = {
    mic: { f: 'Neumann U87 Condenser Microphone - Studio A, In Your Ear Studios.jpg', by: 'Will Fisher', lic: 'CC BY-SA 2.0', alt: 'A condenser microphone in a studio' },
    boom: { f: 'Close up view of a microphone set up in a recording studio.jpg', by: 'Shixart1985', lic: 'CC BY 2.0', alt: 'A pencil microphone on a boom in a dim studio' },
    keys: { f: 'Backlit keyboard.jpg', by: 'Colin', lic: 'CC BY-SA 4.0', alt: 'Hands on a backlit keyboard at night' },
    racks: { f: 'NOIRLab HQ Server Racks (6V6A0395-CC).jpg', by: 'NOIRLab/NSF/AURA/T. Slovinský', lic: 'CC BY 4.0', alt: 'Server racks with status lights' },
    spiral: { f: 'Spiralbinderücken -- 2022 -- 9722.jpg', by: 'Dietmar Rabich', lic: 'CC BY-SA 4.0', alt: 'The wire spiral of a grid notebook' },
    reading: { f: 'Salle de lecture Bibliotheque Sainte-Genevieve n03.jpg', by: 'Marie-Lan Nguyen', lic: 'CC BY 2.0 fr', alt: 'A vaulted reading room with green lamps' },
    phone: { f: 'Young businesswoman holding her smartphone in the home office.jpg', by: 'Shixart1985', lic: 'CC BY 2.0', alt: 'A hand holding a phone over a notebook and laptop' },
    street: { f: 'Flowerman.jpg', by: 'Sanjoykumar99', lic: 'CC BY-SA 4.0', alt: 'A flower seller cycling down a misty road' },
    headphones: { f: 'Panasonic, IFA 2018, Berlin (P1070144).jpg', by: 'Matti Blume', lic: 'CC BY-SA 4.0', alt: 'Over-ear headphones on a stand' },
    pcb: { f: 'CanoScan 5600F main PCB top view.jpg', by: 'Mister rf', lic: 'CC BY-SA 4.0', alt: 'A circuit board seen from above' },
  };
  const photo = (k, w) => ({ ...PHOTOS[k], src: wm(PHOTOS[k].f, w) });
  const credits = (keys) => keys.map((k) => `<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(PHOTOS[k].f)}">${esc(PHOTOS[k].by)}</a> (${PHOTOS[k].lic})`).join(', ');

  // Lucide line icons, 1.5 stroke.
  const P = {
    github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    rss: '<path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/>',
    out: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    languages: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>',
    gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
    git: '<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 21V9a9 9 0 0 0 9 9"/>',
    pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    msg: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    graduation: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
    briefcase: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
    zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  };
  const WORK_ICON = ['phone', 'languages', 'users', 'briefcase', 'mic'];
  const icon = (n, s = 20) => `<svg class="ico" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

  const ROUTES = ['home', 'writing', 'essay', 'note', 'about'];
  function start(D) {
    const render = () => {
      let [view, slug] = (location.hash.slice(1) || 'home').split('/');
      if (!ROUTES.includes(view)) {
        const id = view, go = () => document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
        if (document.body.dataset.view === 'home' && document.getElementById(id)) return go();
        view = 'home'; setTimeout(go, 60);
      }
      const post = view === 'essay' ? essays.find((p) => p.slug === slug) || essays[0] : view === 'note' ? notes.find((p) => p.slug === slug) || notes[0] : null;
      document.body.dataset.view = view;
      document.getElementById('app').innerHTML = D[view](post);
      scrollTo(0, 0);
      const key = `arrived2:${D.name}:${view}`, first = !sessionStorage.getItem(key) && !reduced;
      sessionStorage.setItem(key, '1');
      focus(); D.after?.(view, first);
    };
    document.title = `${D.name} · Abishek M`;
    addEventListener('hashchange', render); render();
  }
  // Essay cover diagrams, drawn from the real systems; each direction styles .cv-* in its own material.
  function cover(p) {
    const box = (x, y, w, t, cls = '') => `<g class="cv-node ${cls}"><rect x="${x}" y="${y}" width="${w}" height="44"/><text x="${x + w / 2}" y="${y + 27}" text-anchor="middle">${esc(t)}</text></g>`;
    const arrow = (x1, y1, x2, y2) => `<path class="cv-edge" d="M${x1} ${y1} L${x2} ${y2}" marker-end="url(#ah-${p.slug})"/>`;
    let g = '';
    if (p.project === 'NammaKural') {
      const steps = S.hero.path, w = 118, gap = 26;
      steps.forEach((t, i) => { const x = 20 + i * (w + gap); g += box(x, 30, w, t, i === 3 ? 'cv-key' : ''); if (i) g += arrow(x - gap + 2, 52, x - 4, 52); });
      g += `<path class="cv-edge cv-dash" d="M${20 + 3 * (w + gap) + w / 2} 76 V118" marker-end="url(#ah-${p.slug})"/>` + box(20 + 3 * (w + gap) - 40, 122, w + 80, 'sealed after 2 confirmations', 'cv-key');
      g += `<text class="cv-note" x="20" y="150">the model drafts, code decides</text>`;
    } else if (p.project === 'AgenticLoop') {
      ['spec', 'failing test', 'smallest fix', 'gate', 'decision', 'state'].forEach((t, i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; g += box(150 + Math.cos(a) * 110 - 50, 92 + Math.sin(a) * 66 - 22, 100, t); });
      g += arrow(300, 92, 420, 92);
      ['STATE.md', 'DECISIONS.md', 'EVIDENCE.md'].forEach((t, i) => { g += box(440, 30 + i * 54, 220, t, i === 0 ? 'cv-key' : ''); });
    } else {
      ['saved link', 'private index', 'what i remember', 'the link'].forEach((t, i) => { const x = 20 + i * 178; g += box(x, 60, 150, t, i === 3 ? 'cv-key' : ''); if (i) g += arrow(x - 26, 82, x - 4, 82); });
      g += `<text class="cv-note" x="20" y="150">search by the advice, not the title</text>`;
    }
    return `<svg class="cv" viewBox="0 0 740 200" role="img" aria-label="Diagram for ${esc(p.title)}"><defs><marker id="ah-${p.slug}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="currentColor"/></marker></defs>${g}</svg>`;
  }
  const giscus = () => `<div class="giscus-slot"><p>Comments and reactions load here from GitHub Discussions through giscus. Sign in with GitHub to reply.</p></div>`;
  const href = (p) => `#${p.kind === 'written' ? 'essay' : 'note'}/${p.slug}`;
  window.K = { S, esc, reduced, fmt, essays, notes, ME, photo, credits, icon, WORK_ICON, start, href, cover, giscus };
})();
