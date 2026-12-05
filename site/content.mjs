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
    { name: 'Dental voice agents', for: 'A US dental-technology partner', what: 'For a US dental-technology partner: a front desk tested with real patients, an insurance caller and a $50-per-call coach.', years: '2025 to 26' },
    { name: 'Document translator', for: 'HRMS, one signed client', what: 'Office files and PDFs translated with layouts intact.', years: '2026' },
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

// The WhatsApp group. The section stays out of the build until invite and the QR file are both set:
// invite = the group's chat.whatsapp.com link; qr = the QR image saved from WhatsApp (group info, invite via link, QR code) into site/images/.
export const community = {
  head: 'what i read, shared',
  line: 'A WhatsApp group where I pass on the best of what I read and watch. Mostly tech and AI, sometimes life and philosophy.',
  rules: [
    ['Knowledge only', 'Links and short notes on them. No job posts, no selling, no promotions.'],
    ['Free, always', 'I run it out of goodwill. Nothing is asked of you.'],
    ['Quiet by design', 'A few posts a week. Leave any time.'],
  ],
  ask: 'What brings you here?',
  choices: ['keep up with AI', 'learn tech', 'the occasional life idea'],
  own: 'or say it in your own words',
  reveal: 'Scan with your phone, or open the link on it.',
  invite: '',
  qr: 'whatsapp-qr.png',
};

export const close = {
  head: 'hiring for voice ai?',
  line: 'Available now, anywhere in India or remote.',
};
