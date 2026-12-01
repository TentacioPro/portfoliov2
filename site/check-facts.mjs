// Facts gate: every number on the home page and in an essay must appear in the CV ledger,
// and private names must not appear at all. Exits 1 on any miss.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LEDGERS = [
  'D:/learning/learning-tracker/career/evidence/master-facts.md',
  'D:/Job Hunt/career-ops/cv.md',
].filter(existsSync);
const NEVER = [/genyus/i, /dentiverify/i, /\b\d{10}\b/, /\+91/];

if (!LEDGERS.length) { console.log('facts: no ledger on this machine, skipped'); process.exit(0); }
const ledger = LEDGERS.map((f) => readFileSync(f, 'utf8')).join('\n').replace(/[\u2013\u2014]/g, '-');

const sources = [join(root, 'site/content.mjs'), ...readdirSync(join(root, 'posts')).filter((f) => f.endsWith('.md')).map((f) => join(root, 'posts', f))];
let misses = 0;
for (const file of sources) {
  const text = readFileSync(file, 'utf8');
  if (file.endsWith('.md') && !/kind:\s*written/.test(text)) continue; // reading notes summarise others' work
  const body = text.replace(/^---[\s\S]*?---/, '').replace(/https?:\/\/\S+/g, '').replace(/\\u[0-9a-f]{4}/gi, ' ');
  for (const re of NEVER) if (re.test(body)) { console.log(`NEVER ${re} in ${file}`); misses++; }
  const nums = body.match(/\d[\d,.]*/g) || [];
  for (const n of new Set(nums)) {
    if (/^(19|20)\d\d$/.test(n) || Number(n) < 10) continue; // years and small counts
    if (!ledger.includes(n)) { console.log(`MISS ${n} in ${file.replace(root, '')}`); misses++; }
  }
}
console.log(misses ? `facts: ${misses} miss(es)` : `facts: pass (${sources.length} files against ${LEDGERS.length} ledger(s))`);
process.exit(misses ? 1 : 0);
