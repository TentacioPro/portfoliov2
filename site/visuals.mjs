// Inline SVG visuals for the Lumen home page and essays (11 Dec 2026, ported from the reviewed local preview).
// Every diagram uses the theme's CSS variables (classes .box .ln .tx ...), so light and dark both work.
// Labels hold no new numbers: the before/after bars read their values from content.mjs, so check-facts still covers them.

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Arrowheads: ids are per-SVG to keep the page valid when several diagrams share it.
const defs = (id) => `<defs><marker id="ah-${id}" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L6 3L0 6z" class="fill-mute"/></marker><marker id="ahk-${id}" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L6 3L0 6z" class="fill-key"/></marker></defs>`;
// Signals are moved to the front of the markup so they paint under the boxes and run along the lines.
const under = (b) => { const sg = b.match(/<circle class="signal"[^>]*\/>/g) || []; return sg.join('') + sg.reduce((x, c) => x.replace(c, ''), b); };
const svg = (id, body, label, box = '0 0 220 120', cls = 'dg') => `<svg class="${cls}" viewBox="${box}" role="img" aria-label="${esc(label)}">${defs(id)}${under(body).replaceAll('#ah)', `#ah-${id})`).replaceAll('#ahk)', `#ahk-${id})`)}</svg>`;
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

// Statement band: an animated journey through real work, sketch -> proof of concept -> shipped.
export const journey = `<div class="journey" data-journey='[["the founder’s hiring flow", "LangGraph agents, in Python", "rebuilt in React, Node and SQL Server for recruiters"], ["book, move, cancel on a call", "first prototype, Jun 2025", "MCP tools, tested with real patients"], ["translate a file, keep its layout", "a FastAPI service", "PDF, Word and Excel, under a cost cap"], ["a phone screen started from the ATS", "the agent asks, a judge scores", "inside the ATS, Aug to Oct 2026"], ["a hardcoded HR chatbot", "a LangGraph workflow", "with LangSmith tracing, Jan 2026"]]'><div class="journey__tabs" aria-label="Examples from work"><button type="button" class="journey__tab" data-i="0" aria-pressed="true">hiring flow</button><button type="button" class="journey__tab" data-i="1" aria-pressed="false">dental front desk</button><button type="button" class="journey__tab" data-i="2" aria-pressed="false">document translator</button><button type="button" class="journey__tab" data-i="3" aria-pressed="false">interview agents</button><button type="button" class="journey__tab" data-i="4" aria-pressed="false">hr assistant</button></div><ol class="journey__track"><li class="journey__stage" data-s="0"><span class="journey__icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></span><b>sketch in a notebook</b><span class="journey__detail" aria-live="polite">the founder’s hiring flow</span></li><li class="journey__link" aria-hidden="true"><i></i></li><li class="journey__stage" data-s="1"><span class="journey__icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6L4.5 18.5A1.6 1.6 0 0 0 6 21h12a1.6 1.6 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/></svg></span><b>proof of concept</b><span class="journey__detail" aria-live="polite">LangGraph agents, in Python</span></li><li class="journey__link" aria-hidden="true"><i></i></li><li class="journey__stage journey__stage--key" data-s="2"><span class="journey__icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3 7h7l-5.5 4.5L18.5 21 12 16.5 5.5 21l2-7.5L2 9h7z"/></svg></span><b>shipped in the team’s stack, reviewed</b><span class="journey__detail" aria-live="polite">rebuilt in React, Node and SQL Server for recruiters</span></li></ol></div>`;
export const journeyScript = "(function(){var j=document.querySelector('[data-journey]');if(!j)return;var D=JSON.parse(j.getAttribute('data-journey')),tabs=j.querySelectorAll('.journey__tab'),st=j.querySelectorAll('.journey__stage'),det=j.querySelectorAll('.journey__detail'),lk=j.querySelectorAll('.journey__link'),cur=0,timers=[],auto=!matchMedia('(prefers-reduced-motion: reduce)').matches,paused=false,seen=false;\nfunction clear(){timers.forEach(clearTimeout);timers=[];}\nfunction at(ms,f){timers.push(setTimeout(f,auto?ms:0));}\nfunction show(i){clear();cur=i;tabs.forEach(function(t,k){t.setAttribute('aria-pressed',k===i?'true':'false');});st.forEach(function(s){s.classList.remove('is-on');});lk.forEach(function(l){l.classList.remove('is-on');});\n[0,1,2].forEach(function(k){at(k*1100,function(){det[k].classList.add('is-swap');at(auto?180:0,function(){det[k].textContent=D[i][k];det[k].classList.remove('is-swap');st[k].classList.add('is-on');});if(k<2)at(k*1100+500,function(){lk[k].classList.add('is-on');});});});\nif(auto)at(5200,function(){if(!paused)show((cur+1)%D.length);else at(1500,function(){show((cur+1)%D.length);});});}\ntabs.forEach(function(t,k){t.addEventListener('click',function(){show(k);});});\nj.addEventListener('mouseenter',function(){paused=true;});j.addEventListener('mouseleave',function(){paused=false;});j.addEventListener('focusin',function(){paused=true;});\nif('IntersectionObserver' in window){new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting&&!seen){seen=true;show(0);}else if(!x.isIntersecting&&seen){clear();seen=false;}});},{threshold:.35}).observe(j);}else show(0);})();";
export const toolLogos = `<span class="tools"><span class="tool" title="Claude Code"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path clip-rule="evenodd" d="M20.998 10.949H24v3.102h-3v3.028h-1.487V20H18v-2.921h-1.487V20H15v-2.921H9V20H7.488v-2.921H6V20H4.487v-2.921H3V14.05H0V10.95h3V5h17.998v5.949zM6 10.949h1.488V8.102H6v2.847zm10.51 0H18V8.102h-1.49v2.847z" fill="#D97757" fill-rule="evenodd"></path></svg><span>Claude Code</span></span><span class="tool" title="Codex"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M19.503 0H4.496A4.496 4.496 0 000 4.496v15.007A4.496 4.496 0 004.496 24h15.007A4.496 4.496 0 0024 19.503V4.496A4.496 4.496 0 0019.503 0z" fill="#fff"></path><path d="M9.064 3.344a4.578 4.578 0 012.285-.312c1 .115 1.891.54 2.673 1.275.01.01.024.017.037.021a.09.09 0 00.043 0 4.55 4.55 0 013.046.275l.047.022.116.057a4.581 4.581 0 012.188 2.399c.209.51.313 1.041.315 1.595a4.24 4.24 0 01-.134 1.223.123.123 0 00.03.115c.594.607.988 1.33 1.183 2.17.289 1.425-.007 2.71-.887 3.854l-.136.166a4.548 4.548 0 01-2.201 1.388.123.123 0 00-.081.076c-.191.551-.383 1.023-.74 1.494-.9 1.187-2.222 1.846-3.711 1.838-1.187-.006-2.239-.44-3.157-1.302a.107.107 0 00-.105-.024c-.388.125-.78.143-1.204.138a4.441 4.441 0 01-1.945-.466 4.544 4.544 0 01-1.61-1.335c-.152-.202-.303-.392-.414-.617a5.81 5.81 0 01-.37-.961 4.582 4.582 0 01-.014-2.298.124.124 0 00.006-.056.085.085 0 00-.027-.048 4.467 4.467 0 01-1.034-1.651 3.896 3.896 0 01-.251-1.192 5.189 5.189 0 01.141-1.6c.337-1.112.982-1.985 1.933-2.618.212-.141.413-.251.601-.33.215-.089.43-.164.646-.227a.098.098 0 00.065-.066 4.51 4.51 0 01.829-1.615 4.535 4.535 0 011.837-1.388zm3.482 10.565a.637.637 0 000 1.272h3.636a.637.637 0 100-1.272h-3.636zM8.462 9.23a.637.637 0 00-1.106.631l1.272 2.224-1.266 2.136a.636.636 0 101.095.649l1.454-2.455a.636.636 0 00.005-.64L8.462 9.23z" fill="url(#lobe-icons-codex-_R_0_)"></path><defs><linearGradient gradientUnits="userSpaceOnUse" id="lobe-icons-codex-_R_0_" x1="12" x2="12" y1="3" y2="21"><stop stop-color="#B1A7FF"></stop><stop offset=".5" stop-color="#7A9DFF"></stop><stop offset="1" stop-color="#3941FF"></stop></linearGradient></defs></svg><span>Codex</span></span><span class="tool" title="Antigravity"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><mask height="23" id="lobe-icons-antigravity-0-_R_0_" maskUnits="userSpaceOnUse" width="24" x="0" y="1"><path d="M21.751 22.607c1.34 1.005 3.35.335 1.508-1.508C17.73 15.74 18.904 1 12.037 1 5.17 1 6.342 15.74.815 21.1c-2.01 2.009.167 2.511 1.507 1.506 5.192-3.517 4.857-9.714 9.715-9.714 4.857 0 4.522 6.197 9.714 9.715z" fill="#fff"></path></mask><g mask="url(#lobe-icons-antigravity-0-_R_0_)"><g filter="url(#lobe-icons-antigravity-1-_R_0_)"><path d="M-1.018-3.992c-.408 3.591 2.686 6.89 6.91 7.37 4.225.48 7.98-2.043 8.387-5.633.408-3.59-2.686-6.89-6.91-7.37-4.225-.479-7.98 2.043-8.387 5.633z" fill="#FFE432"></path></g><g filter="url(#lobe-icons-antigravity-2-_R_0_)"><path d="M15.269 7.747c1.058 4.557 5.691 7.374 10.348 6.293 4.657-1.082 7.575-5.653 6.516-10.21-1.058-4.556-5.691-7.374-10.348-6.292-4.657 1.082-7.575 5.653-6.516 10.21z" fill="#FC413D"></path></g><g filter="url(#lobe-icons-antigravity-3-_R_0_)"><path d="M-12.443 10.804c1.338 4.703 7.36 7.11 13.453 5.378 6.092-1.733 9.947-6.95 8.61-11.652C8.282-.173 2.26-2.58-3.833-.848-9.925.884-13.78 6.1-12.443 10.804z" fill="#00B95C"></path></g><g filter="url(#lobe-icons-antigravity-4-_R_0_)"><path d="M-12.443 10.804c1.338 4.703 7.36 7.11 13.453 5.378 6.092-1.733 9.947-6.95 8.61-11.652C8.282-.173 2.26-2.58-3.833-.848-9.925.884-13.78 6.1-12.443 10.804z" fill="#00B95C"></path></g><g filter="url(#lobe-icons-antigravity-5-_R_0_)"><path d="M-7.608 14.703c3.352 3.424 9.126 3.208 12.896-.483 3.77-3.69 4.108-9.459.756-12.883C2.69-2.087-3.083-1.871-6.853 1.82c-3.77 3.69-4.108 9.458-.755 12.883z" fill="#00B95C"></path></g><g filter="url(#lobe-icons-antigravity-6-_R_0_)"><path d="M9.932 27.617c1.04 4.482 5.384 7.303 9.7 6.3 4.316-1.002 6.971-5.448 5.93-9.93-1.04-4.483-5.384-7.304-9.7-6.301-4.316 1.002-6.971 5.448-5.93 9.93z" fill="#3186FF"></path></g><g filter="url(#lobe-icons-antigravity-7-_R_0_)"><path d="M2.572-8.185C.392-3.329 2.778 2.472 7.9 4.771c5.122 2.3 11.042.227 13.222-4.63 2.18-4.855-.205-10.656-5.327-12.955-5.122-2.3-11.042-.227-13.222 4.63z" fill="#FBBC04"></path></g><g filter="url(#lobe-icons-antigravity-8-_R_0_)"><path d="M-3.267 38.686c-5.277-2.072 3.742-19.117 5.984-24.83 2.243-5.712 8.34-8.664 13.616-6.592 5.278 2.071 11.533 13.482 9.29 19.195-2.242 5.713-23.613 14.298-28.89 12.227z" fill="#3186FF"></path></g><g filter="url(#lobe-icons-antigravity-9-_R_0_)"><path d="M28.71 17.471c-1.413 1.649-5.1.808-8.236-1.878-3.135-2.687-4.531-6.201-3.118-7.85 1.412-1.649 5.1-.808 8.235 1.878s4.532 6.2 3.119 7.85z" fill="#749BFF"></path></g><g filter="url(#lobe-icons-antigravity-10-_R_0_)"><path d="M18.163 9.077c5.81 3.93 12.502 4.19 14.946.577 2.443-3.612-.287-9.727-6.098-13.658-5.81-3.931-12.502-4.19-14.946-.577-2.443 3.612.287 9.727 6.098 13.658z" fill="#FC413D"></path></g><g filter="url(#lobe-icons-antigravity-11-_R_0_)"><path d="M-.915 2.684c-1.44 3.473-.97 6.967 1.05 7.804 2.02.837 4.824-1.3 6.264-4.772 1.44-3.473.97-6.967-1.05-7.804-2.02-.837-4.824 1.3-6.264 4.772z" fill="#FFEE48"></path></g></g><defs><filter color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" height="17.587" id="lobe-icons-antigravity-1-_R_0_" width="19.838" x="-3.288" y="-11.917"><feFlood flood-opacity="0" result="BackgroundImageFix"></feFlood><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"></feBlend><feGaussianBlur result="effect1_foregroundBlur_977_115" stdDeviation="1.117"></feGaussianBlur></filter><filter color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" height="38.565" id="lobe-icons-antigravity-2-_R_0_" width="38.9" x="4.251" y="-13.493"><feFlood flood-opacity="0" result="BackgroundImageFix"></feFlood><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"></feBlend><feGaussianBlur result="effect1_foregroundBlur_977_115" stdDeviation="5.4"></feGaussianBlur></filter><filter color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" height="36.517" id="lobe-icons-antigravity-3-_R_0_" width="40.955" x="-21.889" y="-10.592"><feFlood flood-opacity="0" result="BackgroundImageFix"></feFlood><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"></feBlend><feGaussianBlur result="effect1_foregroundBlur_977_115" stdDeviation="4.591"></feGaussianBlur></filter><filter color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" height="36.517" id="lobe-icons-antigravity-4-_R_0_" width="40.955" x="-21.889" y="-10.592"><feFlood flood-opacity="0" result="BackgroundImageFix"></feFlood><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"></feBlend><feGaussianBlur result="effect1_foregroundBlur_977_115" stdDeviation="4.591"></feGaussianBlur></filter><filter color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" height="36.595" id="lobe-icons-antigravity-5-_R_0_" width="36.632" x="-19.099" y="-10.278"><feFlood flood-opacity="0" result="BackgroundImageFix"></feFlood><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"></feBlend><feGaussianBlur result="effect1_foregroundBlur_977_115" stdDeviation="4.591"></feGaussianBlur></filter><filter color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" height="34.087" id="lobe-icons-antigravity-6-_R_0_" width="33.533" x=".981" y="8.758"><feFlood flood-opacity="0" result="BackgroundImageFix"></feFlood><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"></feBlend><feGaussianBlur result="effect1_foregroundBlur_977_115" stdDeviation="4.363"></feGaussianBlur></filter><filter color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" height="35.276" id="lobe-icons-antigravity-7-_R_0_" width="35.978" x="-6.143" y="-21.659"><feFlood flood-opacity="0" result="BackgroundImageFix"></feFlood><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"></feBlend><feGaussianBlur result="effect1_foregroundBlur_977_115" stdDeviation="3.954"></feGaussianBlur></filter><filter color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" height="46.523" id="lobe-icons-antigravity-8-_R_0_" width="45.114" x="-11.96" y="-.46"><feFlood flood-opacity="0" result="BackgroundImageFix"></feFlood><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"></feBlend><feGaussianBlur result="effect1_foregroundBlur_977_115" stdDeviation="3.531"></feGaussianBlur></filter><filter color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" height="24.054" id="lobe-icons-antigravity-9-_R_0_" width="25.094" x="10.485" y=".58"><feFlood flood-opacity="0" result="BackgroundImageFix"></feFlood><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"></feBlend><feGaussianBlur result="effect1_foregroundBlur_977_115" stdDeviation="3.159"></feGaussianBlur></filter><filter color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" height="30.007" id="lobe-icons-antigravity-10-_R_0_" width="33.508" x="5.833" y="-12.467"><feFlood flood-opacity="0" result="BackgroundImageFix"></feFlood><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"></feBlend><feGaussianBlur result="effect1_foregroundBlur_977_115" stdDeviation="2.669"></feGaussianBlur></filter><filter color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" height="26.151" id="lobe-icons-antigravity-11-_R_0_" width="22.194" x="-8.355" y="-8.876"><feFlood flood-opacity="0" result="BackgroundImageFix"></feFlood><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"></feBlend><feGaussianBlur result="effect1_foregroundBlur_977_115" stdDeviation="3.303"></feGaussianBlur></filter></defs></svg><span>Antigravity</span></span><span class="tool" title="Kiro"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M18.8 0H5.2A5.2 5.2 0 000 5.2v13.6A5.2 5.2 0 005.2 24h13.6a5.2 5.2 0 005.2-5.2V5.2A5.2 5.2 0 0018.8 0z" fill="#9046FF"></path><path d="M7.97 16.376c-1.644 3.642 1.86 4.556 4.443 2.424.76 2.39 3.608.607 4.631-1.247 2.251-4.084 1.342-8.249 1.108-9.108-1.6-5.859-9.6-5.869-10.976.03-.323 1.033-.328 2.206-.507 3.423-.09.617-.16 1.009-.393 1.655-.139.373-.323.7-.62 1.257-.458.865-.264 2.53 2.101 1.665l.224-.1h-.01l-.001.001z" fill="#fff"></path><path d="M12.722 10.985c-.656 0-.755-.785-.755-1.252 0-.423.074-.756.218-.97a.61.61 0 01.537-.283c.229 0 .428.095.567.289.159.218.243.55.243.964 0 .785-.303 1.252-.805 1.252h-.005zm2.703 0c-.656 0-.755-.785-.755-1.252 0-.423.074-.756.219-.97a.61.61 0 01.536-.283c.229 0 .428.095.567.289.159.218.243.55.243.964 0 .785-.303 1.252-.805 1.252h-.005z" fill="#000"></path></svg><span>Kiro</span></span></span>`;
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
  'State in Markdown': `<span class="row__icon row__icon--md" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M22.27 19.385H1.73A1.73 1.73 0 010 17.655V6.345a1.73 1.73 0 011.73-1.73h20.54A1.73 1.73 0 0124 6.345v11.308a1.73 1.73 0 01-1.73 1.731zM5.769 15.923v-4.5l2.308 2.885 2.307-2.885v4.5h2.308V8.078h-2.308l-2.307 2.885-2.308-2.885H3.46v7.847zM21.232 12h-2.309V8.077h-2.307V12h-2.308l3.461 4.039z"/></svg></span>`,
  'Evidence before done': ic('<path d="M4 17l6-6-6-6M12 19h8"/><path d="M15 8l2 2 4-4"/>'),
};

// Writing list icons: one per essay, by subject; reading notes get an open book.
const pi = (paths, cls = '') => `<span class="postrow__icon${cls}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${paths}</svg></span>`;
const postIcons = {
  'when-sari-is-not-yes': pi('<path d="M2 12h2M6 8v8M10 5v14M14 9v6M18 7v10M22 12h-2"/>', ' postrow__icon--voice'),
  'from-agenticloop-to-markdown-state': pi('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M8.5 17v-4l1.75 2 1.75-2v4M15.5 13v4M14 15.5l1.5 1.5 1.5-1.5"/>', ' postrow__icon--md'),
  'finding-a-link-by-what-i-remember': pi('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/><path d="M8.5 10.5h4M10.5 8.5v4"/>', ' postrow__icon--search'),
};
export const postIcon = (p) => postIcons[p.slug] || (p.kind === 'written' ? pi('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>') : pi('<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>', ' postrow__icon--note'));

// Header icons.
export const navIcons = {
  github: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>',
};

// Path timeline, in HTML so it can lay out horizontally on wide screens and vertically on phones.
export const timeline = `<div class="tl" role="img" aria-label="Path: AI intern from January 2025, graduate engineer trainee from August 2025, AI engineer from May to November 2026, with the IEEE paper, B.E., hackathons, AgenticLoop and the Wispr Flow finalist place along the way"><div class="tl__rail" aria-hidden="true"></div><ol aria-hidden="true"><li class="tl__role" style="--a:0;--z:7"><span class="tl__bar"></span><b>ai intern</b><span class="tl__when">Jan to Jul 2025</span></li><li class="tl__m tl__m--a" style="--a:2"><i></i><span>IEEE paper</span><span class="tl__when">Mar 2025</span></li><li class="tl__m tl__m--b" style="--a:5"><i></i><span>b.e. computer science</span><span class="tl__when">2025</span></li><li class="tl__m tl__m--a" style="--a:6"><i></i><span>Google Agentic AI Day</span><span class="tl__when">Jul 2025</span></li><li class="tl__role" style="--a:7;--z:16"><span class="tl__bar"></span><b>graduate engineer trainee</b><span class="tl__when">Aug 2025 to Apr 2026</span></li><li class="tl__m tl__m--b" style="--a:10"><i></i><span>IBM watsonx hackathon</span><span class="tl__when">Nov 2025</span></li><li class="tl__m tl__m--a" style="--a:11"><i></i><span>Qubic hackathon</span><span class="tl__when">Dec 2025</span></li><li class="tl__role tl__role--key" style="--a:16;--z:23"><span class="tl__bar"></span><b>ai engineer</b><span class="tl__when">May to Nov 2026</span></li><li class="tl__m tl__m--b" style="--a:18"><i></i><span>AgenticLoop</span><span class="tl__when">Jul 2026</span></li><li class="tl__m tl__m--a tl__m--key tl__m--end" style="--a:22"><i></i><span>Wispr Flow finalist</span><span class="tl__when">Nov 2026</span></li><li class="tl__m tl__m--now tl__m--b tl__m--end" style="--a:23"><i></i><span>now: open to voice ai roles</span><span class="tl__when">Dec 2026</span></li></ol><div class="tl__ticks" aria-hidden="true"><span class="tl__tick" style="--a:0">Jan 2025</span><span class="tl__tick" style="--a:12">Jan 2026</span><span class="tl__tick" style="--a:23">Dec 2026</span></div></div>`;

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
      'Before: every task walked a six-step loop. After: a few Markdown files per project, context, tasks, log and verify; evidence before done stayed', '0 0 492 152')}</div><ol class="flow" aria-hidden="true"><li class="flow__step" style="--i:0">before: every task walked six steps: read, red, green, gate, record, update</li><li class="flow__step flow__step--note" style="--i:1">models got better</li><li class="flow__step" style="--i:2">context: where it stands</li><li class="flow__step" style="--i:3">tasks: what is open</li><li class="flow__step" style="--i:4">log: one line per task</li><li class="flow__step flow__step--key" style="--i:5">verify: claim + command</li><li class="flow__step flow__step--note" style="--i:6">evidence before “done” stayed</li></ol><figcaption>From a six-step loop to four small files; the evidence rule survived.</figcaption></figure>`,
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
      'Two queries for the same article through the keyword index: the remembered wording finds it as the second result, the remembered purpose misses the top ten', '0 0 598 140')}</div><ol class="flow" aria-hidden="true"><li class="flow__step" style="--i:0">“start by running the test suite”</li><li class="flow__step flow__step--key" style="--i:1">keyword index</li><li class="flow__step flow__step--key" style="--i:2">found: second result</li><li class="flow__step" style="--i:3">“baseline before editing”</li><li class="flow__step" style="--i:4">keyword index</li><li class="flow__step flow__step--note" style="--i:5">missed: not in the top ten</li></ol><figcaption>The words I remembered matched the text; the purpose I remembered did not.</figcaption></figure>`,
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
      'Flow: caller says sari, the agent drafts, code asks whether it is the same draft twice, then the complaint is sealed', '0 0 640 150')}</div><ol class="flow" aria-hidden="true"><li class="flow__step" style="--i:0">caller: “sari”</li><li class="flow__step" style="--i:1">agent drafts the complaint</li><li class="flow__step flow__step--key" style="--i:2">code: is it the same draft, twice?</li><li class="flow__step flow__step--key" style="--i:3">yes → complaint sealed</li><li class="flow__step flow__step--note" style="--i:4">no: a casual “sari” never counts, and a changed draft resets the count</li></ol><figcaption>The model listens; code decides when a complaint is final.</figcaption></figure>`,
  },
};

// Scroll reveals: content stays visible without JS and with reduced motion. Inlined in every page.
// Touch screens have no hover: play each picture's hover moment once as it crosses the middle of the screen, and again on tap.
export const touchScript = `(function () {
  if (!window.matchMedia || !matchMedia('(hover: none)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var sel = '.work, .essay-fig, .figure-cell, .row, .postrow, .close__frame';
  var els = document.querySelectorAll(sel), timers = new WeakMap();
  function play(el) {
    clearTimeout(timers.get(el)); el.classList.remove('is-live'); void el.offsetWidth; el.classList.add('is-live');
    timers.set(el, setTimeout(function () { el.classList.remove('is-live'); }, 2400));
  }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { play(e.target); io.unobserve(e.target); } }); }, { rootMargin: '-40% 0px -40% 0px' });
  els.forEach(function (el) {
    io.observe(el);
    if (el.matches('.work, .essay-fig, .figure-cell, .close__frame, .row')) el.addEventListener('click', function (ev) { if (!ev.target.closest('a')) play(el); });
  });
})();`;

export const motionScript = `(function () {
  if ((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('has-motion');
  var t = document.querySelectorAll('main .section h2, main .section .lead, .work, .tl, .journey, .hire__proof, .hire__facts, .figure-cell, .statement, .strip, .row, .postrow, .timeline, .index--path tr, .close > *, .community__text, .community__gate, .essay-fig, .prose > *');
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
