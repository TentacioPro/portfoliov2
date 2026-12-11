// Inline SVG visuals for the Lumen home page and essays (11 Dec 2026, ported from the reviewed local preview).
// Every diagram uses the theme's CSS variables (classes .box .ln .tx ...), so light and dark both work.
// Labels hold no new numbers: the before/after bars read their values from content.mjs, so check-facts still covers them.

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Arrowheads: ids are per-SVG to keep the page valid when several diagrams share it.
const defs = (id) => `<defs><marker id="ah-${id}" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L6 3L0 6z" class="fill-mute"/></marker><marker id="ahk-${id}" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L6 3L0 6z" class="fill-key"/></marker></defs>`;
const svg = (id, body, label, box = '0 0 220 120', cls = 'dg') => `<svg class="${cls}" viewBox="${box}" role="img" aria-label="${esc(label)}">${defs(id)}${body.replaceAll('#ah)', `#ah-${id})`).replaceAll('#ahk)', `#ahk-${id})`)}</svg>`;
// A signal dot that travels the diagram's flow (CSS offset-path; only moves when motion is allowed).
const sig = (d, delay = 0, dur = 3.2) => `<circle class="signal" r="3.5" style="offset-path:path('${d}');--sd:${delay}s;--dur:${dur}s"/>`;
const box = (x, y, w, t, key = false, h = 24) => `<rect class="box${key ? ' box--key' : ''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/><text class="tx${key ? ' tx--key' : ''}" x="${x + w / 2}" y="${y + h / 2 + 3.5}" text-anchor="middle">${t}</text>`;

const dental = svg('dental',
  box(4, 6, 60, 'book') + box(80, 6, 60, 'move') + box(156, 6, 60, 'cancel')
  + '<path class="ln" d="M34 30 V44 H110 M110 30 V54 M186 30 V44 H110" marker-end="url(#ahk)"/>'
  + box(50, 56, 120, 'confirm twice', true)
  + '<path class="ln ln--key" d="M110 80 V92" marker-end="url(#ahk)"/>'
  + box(70, 94, 80, 'calendar', false, 22)
  + sig('M34 30 V44 H110 V104', 0) + sig('M110 30 V104', 1.1) + sig('M186 30 V44 H110 V104', 2.2),
  'Diagram: book, move or cancel all pass through confirm twice before the calendar changes');

const page = (x, label) => `<rect class="box" x="${x}" y="8" width="64" height="84" rx="4"/><rect class="fill-mute" x="${x + 8}" y="16" width="34" height="6" rx="2" opacity=".9"/><rect class="fill-mute" x="${x + 8}" y="28" width="48" height="22" rx="2" opacity=".45"/><rect class="fill-mute" x="${x + 8}" y="56" width="22" height="26" rx="2" opacity=".45"/><rect class="fill-mute" x="${x + 34}" y="56" width="22" height="26" rx="2" opacity=".45"/><text class="tx" x="${x + 32}" y="106" text-anchor="middle">${label}</text>`;
const translator = svg('translator',
  page(4, 'original') + page(152, 'translated')
  + '<path class="ln ln--key" d="M74 40 H146" marker-end="url(#ahk)"/>'
  + '<text class="tx tx--key" x="110" y="32" text-anchor="middle">same layout</text>'
  + '<rect class="box" x="86" y="58" width="48" height="8" rx="4"/><rect class="fill-key meter" x="86" y="58" width="30" height="8" rx="4"/>'
  + sig('M40 40 H180', 0, 2.6)
  + '<text class="tx" x="110" y="80" text-anchor="middle">cost cap</text><text class="tx" x="110" y="92" text-anchor="middle">per team</text>',
  'Diagram: a page goes in and comes out translated with the same layout, under a cost cap per team');

const interview = svg('interview',
  box(4, 14, 62, 'question') + box(80, 14, 62, 'answer') + box(156, 14, 60, 'judge', true)
  + '<path class="ln" d="M66 26 H78" marker-end="url(#ah)"/><path class="ln" d="M142 26 H154" marker-end="url(#ah)"/>'
  + '<path class="ln ln--key ln--dash" d="M186 38 V58"/>'
  + '<rect class="box box--key" x="40" y="60" width="176" height="44" rx="6"/>'
  + '<text class="tx tx--accent" x="52" y="78">a grade, and the line</text>'
  + '<text class="tx" x="52" y="94">from the call behind it</text>'
  + sig('M35 26 H186 V82', 0, 3.4),
  'Diagram: question, answer, then an LLM judge that grades and quotes the candidate');

const ats = (() => {
  const stages = ['applied', 'screen', 'interview', 'offer'];
  const widths = [50, 46, 62, 40];
  let x = 2, body = '';
  stages.forEach((s, i) => {
    body += box(x, 44, widths[i], s, i === 3);
    if (i < 3) body += `<path class="ln" d="M${x + widths[i]} 56 H${x + widths[i] + 5}" marker-end="url(#ah)"/>`;
    x += widths[i] + 7;
  });
  body += '<path class="ln ln--dash" d="M28 40 C 28 14, 190 14, 190 40"/><text class="tx" x="110" y="16" text-anchor="middle">one flow, end to end</text>';
  body += '<text class="tx" x="110" y="92" text-anchor="middle">the founder’s hiring flows</text>';
  body += sig('M27 56 H201', 0, 3.6);
  return svg('ats', body, 'Diagram: applicants move through applied, screen, interview and offer in one flow');
})();

const voiceBars = (heights, x0, step, mid, scale = 1) => heights.map((h, i) => `<rect class="fill-mute wave" style="--w:${i}" x="${x0 + i * step}" y="${mid - (h * scale) / 2}" width="5" height="${h * scale}" rx="2"/>`).join('');
const flat = (n, x0, y) => Array.from({ length: n }, (_, i) => `<rect class="fill-mute" x="${x0 + i * 9}" y="${y}" width="5" height="2" rx="1" opacity=".6"/>`).join('');
const nammakural = svg('nk',
  voiceBars([10, 22, 34, 18, 40, 28, 14, 36, 24, 30, 16, 26], 8, 9, 50)
  + '<path class="ln ln--key" d="M118 10 V92" stroke-width="1.5"/>' + flat(10, 126, 49)
  + '<text class="tx" x="8" y="80">agent speaking</text>'
  + '<text class="tx tx--key" x="124" y="24">caller cuts in</text>'
  + '<text class="tx tx--accent" x="124" y="80">stops in &lt;100 ms</text>'
  + '<text class="tx" x="8" y="108">LiveKit · Sarvam · bad networks</text>',
  'Diagram: the agent stops speaking within 100 milliseconds when the caller cuts in');

// Work rows, matched by name in content.mjs.
export const workFigures = {
  'Dental voice agents': dental,
  'Document translator': translator,
  'Interview agents': interview,
  'Applicant tracking system': ats,
  'NammaKural Voice': nammakural,
};

// Figures band: a before/after bar where the label says "was N s", a cut waveform for the interrupt figure,
// and one tick per migrated item where the label counts them. Values come from the figure itself.
export function figureExtra(f) {
  const was = /was (\d+(?:\.\d+)?) s\b/.exec(f.label);
  if (was && f.unit === 'ms' && /^\d+$/.test(f.value)) {
    const now = Number(f.value), before = Number(was[1]) * 1000;
    const pct = Math.max((now / before) * 100, 0.6).toFixed(2);
    return `<div class="bar" aria-hidden="true"><div class="bar__track"><span class="bar__now" style="width:${pct}%"></span></div><div class="bar__legend"><b>${esc(f.value)} ${esc(f.unit)}</b><span>was ${was[1]} s</span></div></div>`;
  }
  if (/interrupt/.test(f.label)) {
    return `<svg class="dg cut" viewBox="0 0 220 28" aria-hidden="true">${voiceBars([12, 24, 30, 18, 36, 22, 28, 16, 26, 20, 32, 14], 0, 9, 14, 1 / 1.5)}<path class="ln ln--key" d="M112 0 V28" stroke-width="1.5"/>${flat(11, 118, 13)}</svg>`;
  }
  const count = /migrating (\d+)/.exec(f.label);
  if (count) return `<div class="ticks" aria-hidden="true">${'<i></i>'.repeat(Number(count[1]))}</div>`;
  return '';
}

// Statement band: sketch -> proof of concept -> shipped.
export const strip = svg('strip',
  '<path class="ln ln--dash" d="M6 12 q40 -6 92 2 q60 6 100 -2 l2 44 q-50 4 -96 -2 q-50 -4 -98 2 z"/>'
  + '<text class="tx" x="104" y="38" text-anchor="middle">sketch in a notebook</text>'
  + '<path class="ln" d="M212 34 H244" marker-end="url(#ah)"/>'
  + '<rect class="box" x="250" y="10" width="170" height="48" rx="8"/><text class="tx" x="335" y="38" text-anchor="middle">proof of concept</text>'
  + '<path class="ln ln--key" d="M424 34 H456" marker-end="url(#ahk)"/>'
  + '<rect class="box box--key" x="462" y="10" width="172" height="48" rx="8"/><text class="tx tx--key" x="548" y="32" text-anchor="middle">shipped in the</text><text class="tx tx--key" x="548" y="46" text-anchor="middle">team’s stack, reviewed</text>'
  + sig('M104 34 H548', 0, 4),
  'From a sketch, to a proof of concept, to shipped after senior review', '0 0 640 70', 'dg strip');

// "How i work" icons (Lucide-style strokes), matched by row title.
const ic = (paths) => `<span class="row__icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${paths}</svg></span>`;
export const methodIcons = {
  'Any coding agent': ic('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 20h10M12 16v4M7 9l2 2-2 2M12 13h4"/>'),
  'State in Markdown': ic('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 13h1M9 17h1M13 12l-1 6M16 12l-1 6M11.5 14h5M11 16h5"/>'),
  'Evidence before done': ic('<path d="M4 17l6-6-6-6M12 19h8"/><path d="M15 8l2 2 4-4"/>'),
};

// Header icons.
export const navIcons = {
  github: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>',
};

// Path timeline: Jan 2025 to Dec 2026 over 880 px.
export const timeline = (() => {
  const mx = (m) => 30 + (m / 24) * 880;
  let b = `<path class="ln" d="M${mx(0)} 30 H${mx(24)}"/>`;
  for (const [a, z, label, key] of [[0, 7, 'ai intern', false], [7, 16, 'graduate engineer trainee', false], [16, 23, 'ai engineer', true]]) {
    b += `<rect class="${key ? 'fill-key' : 'fill-mute'}" x="${mx(a) + 2}" y="26" width="${mx(z) - mx(a) - 4}" height="8" rx="4" opacity="${key ? 1 : 0.7}"/>`;
    b += `<text class="tx${key ? ' tx--key' : ''}" x="${mx(a) + 2}" y="16">${label}</text>`;
  }
  for (const [m, lab] of [[0, 'Jan 2025'], [12, 'Jan 2026'], [23, 'Nov 2026']]) b += `<path class="ln" d="M${mx(m)} 38 V46"/><text class="tx" x="${mx(m)}" y="60" text-anchor="${m === 23 ? 'end' : 'start'}">${lab}</text>`;
  b += sig(`M${mx(0)} 30 H${mx(23)}`, 0, 5);
  b += `<circle class="fill-accent2" cx="${mx(5)}" cy="68" r="3"/><text class="tx" x="${mx(5) + 8}" y="71">b.e. and the sybil-attack paper, 2025</text>`;
  return svg('timeline', b, 'Timeline: intern from January 2025, trainee from August 2025, AI engineer from May to November 2026', '0 0 940 76', 'dg timeline');
})();

// Essay figures, inserted after the heading with this id in the post.
export const essayFigures = {
  'from-agenticloop-to-markdown-state': {
    after: 'what-changed',
    html: `<figure class="essay-fig well blueprint"><div class="dg-scroll">${svg('loop',
      '<circle class="ln ln--dash" cx="110" cy="75" r="52" fill="none"/>'
      + box(84, 12, 52, 'read', false, 22) + box(129, 38, 52, 'red', false, 22) + box(129, 90, 52, 'green', false, 22) + box(84, 116, 52, 'gate', true, 22) + box(39, 90, 52, 'record', false, 22) + box(39, 38, 52, 'update', false, 22) + '<text class="tx" x="110" y="73" text-anchor="middle">every task,</text><text class="tx" x="110" y="86" text-anchor="middle">six steps</text>'
      + '<path class="ln ln--key" d="M196 75 H300" marker-end="url(#ahk)"/><text class="tx tx--key" x="248" y="66" text-anchor="middle">models got better</text>'
      + box(312, 14, 172, 'context: where it stands') + box(312, 44, 172, 'tasks: what is open') + box(312, 74, 172, 'log: one line per task') + box(312, 104, 172, 'verify: claim + command', true)
      + '<text class="tx tx--accent" x="398" y="144" text-anchor="middle">evidence before “done” stayed</text>'
      + sig('M110 23 A52 52 0 1 1 109.99 23', 0, 4.2) + sig('M196 75 H312', 1.2, 4.2),
      'Before: every task walked a six-step loop. After: a few Markdown files per project, context, tasks, log and verify; evidence before done stayed', '0 0 492 152')}</div><figcaption>From a six-step loop to four small files; the evidence rule survived.</figcaption></figure>`,
  },
  'finding-a-link-by-what-i-remember': {
    after: 'where-the-shortcut-broke',
    html: `<figure class="essay-fig well blueprint"><div class="dg-scroll">${svg('recall',
      box(4, 14, 216, '“start by running the test suite”') + box(4, 74, 216, '“baseline before editing”')
      + '<path class="ln" d="M220 26 H258 V50 H278" marker-end="url(#ah)"/><path class="ln" d="M220 86 H258 V60 H278" marker-end="url(#ah)"/>'
      + box(282, 40, 110, 'keyword index', true, 30)
      + '<path class="ln ln--key" d="M392 50 H420 V26 H440" marker-end="url(#ahk)"/><path class="ln ln--dash" d="M392 60 H420 V86 H440" marker-end="url(#ah)"/>'
      + box(444, 14, 150, 'found: second result', true) + box(444, 74, 150, 'missed: not in top ten')
      + '<text class="tx tx--accent" x="312" y="132" text-anchor="middle">same article: remembered words match, remembered purpose does not</text>'
      + sig('M112 26 H258 V50 H337 H420 V26 H519', 0, 4) + sig('M112 86 H258 V60 H337 H420 V86 H519', 2, 4),
      'Two queries for the same article through the keyword index: the remembered wording finds it as the second result, the remembered purpose misses the top ten', '0 0 598 140')}</div><figcaption>The words I remembered matched the text; the purpose I remembered did not.</figcaption></figure>`,
  },
  'when-sari-is-not-yes': {
    after: 'the-rule-i-settled-on-first',
    html: `<figure class="essay-fig well blueprint"><div class="dg-scroll">${svg('sari',
      '<rect class="box" x="4" y="20" width="96" height="40" rx="8"/><text class="tx" x="52" y="44" text-anchor="middle">caller: “sari”</text>'
      + '<path class="ln" d="M100 40 H124" marker-end="url(#ah)"/>'
      + '<rect class="box" x="128" y="20" width="110" height="40" rx="8"/><text class="tx" x="183" y="44" text-anchor="middle">agent drafts</text>'
      + '<path class="ln" d="M238 40 H262" marker-end="url(#ah)"/>'
      + '<rect class="box box--key" x="266" y="12" width="140" height="56" rx="8"/><text class="tx tx--key" x="336" y="36" text-anchor="middle">code: is it the</text><text class="tx tx--key" x="336" y="50" text-anchor="middle">same draft, twice?</text>'
      + '<path class="ln ln--key" d="M406 40 H468" marker-end="url(#ahk)"/><text class="tx tx--key" x="414" y="32">yes</text>'
      + '<rect class="box box--key" x="472" y="20" width="160" height="40" rx="8"/><text class="tx tx--key" x="552" y="44" text-anchor="middle">complaint sealed</text>'
      + '<path class="ln ln--dash" d="M336 68 V110 H183 V64" marker-end="url(#ah)"/><text class="tx tx--accent" x="344" y="96">no: a casual “sari” never counts,</text><text class="tx tx--accent" x="344" y="110">and a changed draft resets the count</text>'
      + sig('M52 40 H552', 0, 4),
      'Flow: caller says sari, the agent drafts, code asks whether it is the same draft twice, then the complaint is sealed', '0 0 640 150')}</div><figcaption>The model listens; code decides when a complaint is final.</figcaption></figure>`,
  },
};

// Scroll reveals: content stays visible without JS and with reduced motion. Inlined in every page.
export const motionScript = `(function () {
  if ((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('has-motion');
  var t = document.querySelectorAll('main .section h2, main .section .lead, .work, .figure-cell, .statement, .strip, .row, .postrow, .timeline, .index--path tr, .close > *, .community__text, .community__gate, .essay-fig, .prose > *');
  var seen = new Map();
  t.forEach(function (el) { var p = el.parentElement, n = seen.get(p) || 0; el.style.setProperty('--reveal-delay', Math.min(n, 5) * 70 + 'ms'); seen.set(p, n + 1); el.classList.add('reveal'); });
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  document.querySelectorAll('.reveal .dg').forEach(function (g) {
    var n = 0;
    Array.prototype.forEach.call(g.children, function (c) {
      if (c.tagName === 'defs' || c.tagName === 'path') return;
      c.style.setProperty('--part', Math.min(n++, 24) * 40 + 'ms');
      var o = c.getAttribute('opacity'); if (o) c.style.setProperty('--o', o);
    });
  });
  t.forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight * 0.92) el.classList.add('is-in'); else io.observe(el); });
})();`;
