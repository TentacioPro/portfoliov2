// Every word on the home page. Facts come from the CV ledger
// (learning-tracker/career/evidence/master-facts.md); check-facts.mjs enforces it.

export const site = {
  name: 'Abishek M',
  // Search and share copy: D:/career-notebook/discoverability/portfolio.md (4 Dec 2026).
  title: 'Abishek M · Applied AI Engineer, voice AI agents and MCP',
  description: 'Applied AI engineer in Chennai building voice AI agents, MCP tool servers and FastAPI backends on Azure. Open to AI roles in any city in India or remote.',
  url: 'https://abishek.pro/',
  shareAlt: 'Abishek M, Applied AI Engineer: voice agents that listen in Tamil, with the call path caller, speech to text, agent drafts, state api, reply.',
  email: 'abishekmdev@gmail.com',
  links: [
    { label: 'github', href: 'https://github.com/TentacioPro' },
    { label: 'linkedin', href: 'https://www.linkedin.com/in/abishek-maharajan/' },
  ],
};

// Person structured data on the home page, so search engines tie the site, GitHub and LinkedIn to one person.
export const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Abishek M',
  jobTitle: 'Applied AI Engineer',
  url: 'https://abishek.pro/',
  email: 'mailto:abishekmdev@gmail.com',
  address: { '@type': 'PostalAddress', addressLocality: 'Chennai', addressRegion: 'Tamil Nadu', addressCountry: 'IN' },
  knowsAbout: ['Voice AI agents', 'Model Context Protocol', 'LangGraph', 'FastAPI', 'Python', 'Microsoft Azure', 'ElevenLabs', 'LiveKit', 'Sarvam', 'Conversational AI'],
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'St. Joseph’s Institute of Technology' },
  sameAs: ['https://github.com/TentacioPro', 'https://www.linkedin.com/in/abishek-maharajan/'],
};

export const hero = {
  headBefore: 'voice agents that',
  verb: 'listen',
  headAfter: 'in tamil',
  line: 'AI engineer in Chennai, building real-time voice agents and their backends.',
  primary: { label: 'email me', href: 'mailto:abishekmdev@gmail.com' },
  secondary: { label: 'see the work', href: '#work' },
  // The hero diagram: NammaKural's call path, as built in voice-agent-architecture.
  path: ['caller', 'speech to text', 'agent drafts', 'state api', 'reply'],
  seal: { from: 'two confirmations, same draft', to: 'complaint sealed' },
  readouts: [
    ['link drop', 'back in 320 to 450 ms'],
    ['round trip p95', '310 ms direct'],
    ['state api', '176 checks'],
  ],
  caption: 'NammaKural Voice: the model drafts, code decides when a complaint is final.',
};

export const work = {
  head: 'work i shipped',
  rows: [
    { name: 'Dental voice agents', for: 'Dental clinics', what: 'A front desk that books, moves and cancels appointments, tested with real patients; an insurance caller that replaces manual follow ups; and a coach that scores practice calls.', years: '2025 to 26' },
    { name: 'Document translator', for: 'The HR platform', what: 'Office files and PDFs translated with layouts intact, with cost limits per team.', years: '2026' },
    { name: 'Interview agents', for: 'The ATS', what: 'Phone screens graded by an LLM judge that quotes the candidate.', years: '2026' },
    { name: 'Applicant tracking system', for: 'cluBITS HRMS', what: 'The founder’s hiring flows, built end to end.', years: '2025 to 26' },
    { name: 'NammaKural Voice', for: 'Personal, Tamil civic grievances', what: 'LiveKit and Sarvam, tested on bad networks.', years: '2026', href: 'https://github.com/TentacioPro/voice-agent-architecture' },
  ],
};

export const figures = {
  head: 'measured, not guessed',
  items: [
    { value: '119', unit: 'ms', label: 'translator quota query, was 15 s' },
    { value: '758', unit: 'ms', label: 'employee lookup, was 15 s' },
    { value: '<100', unit: 'ms', label: 'to stop playback when a caller interrupts' },
    { value: '0', unit: 'diffs', label: 'after migrating 45 stored procedures' },
  ],
};

export const statement = {
  text: 'Most of it began as a drawing in the founder’s notebook.',
  line: 'I make it a proof of concept, then ship it in the team’s stack after senior review.',
};

export const method = {
  head: 'how i work with agents',
  rows: [
    { title: 'Any coding agent', text: 'Claude Code, Codex, Antigravity or Kiro, from one shared instruction file.' },
    { title: 'State in Markdown', text: 'A few files per project, each versioned with a SHA-256 hash.' },
    { title: 'Evidence before done', text: 'Every claim gets the command that proved it.' },
  ],
};

export const path = {
  head: 'the path so far',
  rows: [
    ['AI Engineer', 'cluBITS Solutions', 'May to Nov 2026'],
    ['Graduate Engineer Trainee', 'cluBITS Solutions', 'Aug 2025 to Apr 2026'],
    ['AI Intern', 'cluBITS Solutions', 'Jan to Jul 2025'],
    ['B.E. Computer Science', 'St. Joseph’s Institute of Technology', '2025'],
    ['Paper on Sybil attack detection', 'ICDSAAI conference', '2025'],
  ],
};

// The WhatsApp group, the last section of the home page: a thank you for reading to the end.
// invite = the group's chat.whatsapp.com link; qr = WhatsApp's own group QR (group info, QR code), cropped into site/images/.
// If the invite link is ever reset, replace both. abishek.pro/join/ also forwards to invite: a counted link to share in posts.
export const community = {
  name: 'Exploration with Abishek',
  head: 'you read to the end',
  line: 'So here is something extra. Exploration with Abishek is a WhatsApp group where I pass on the best of what I read and watch: mostly tech and AI, sometimes life and philosophy.',
  is: [
    'A place where I share what I read, watch and learn, each with a line on why it is worth your time.',
    'Free, run out of goodwill. Nothing is sold here and nothing is asked of you.',
    'Quiet: a few posts a week. Questions and good finds shared back are welcome.',
  ],
  isnt: [
    'A job board or referral channel. Please keep openings and referral requests out of it.',
    'A place for promotions, selling or links to your own products.',
    'A help desk. I may not reply to every message, and it is never personal.',
  ],
  welcome: 'If that sounds like your kind of corner of the internet, you are very welcome.',
  hint: 'A small thank you for reading this far.',
  button: 'show me the group',
  reveal: 'Scan it with your phone camera, or open it here.',
  invite: 'https://chat.whatsapp.com/EE6Pzpci6wbFH2DbFDpW3P',
  qr: 'whatsapp-qr.webp',
};

export const close = {
  head: 'hiring for voice ai?',
  line: 'Available now, anywhere in India or remote.',
};
