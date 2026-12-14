// Adds PYQ-based questions (own words, same facts as an official past paper) to my-questions.json.
//   node pyq_add.js <file.json> <exam e.g. "Kerala PSC">
// Each item: {topic,q,o[4],a,e,pyq:"psc2021",year:"2021"}. A near-duplicate already among added questions is
// tagged as that PYQ instead of adding a copy. Longest-key and format problems are listed and skipped.
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..');
const TOPICS = ["Trauma","Spine","Arthroplasty","Sports & Arthroscopy","Paediatric Ortho","Hand & Upper Limb","Foot & Ankle","Oncology","Basic Sciences","Infection & Metabolic"];
const norm = t => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const STOPW = new Set('the of a an is in to and for which following all except are with by on at as or most not be from what true false this that patient year old'.split(' '));
const words = t => new Set(norm(t).split(' ').filter(x => x.length > 2 && !STOPW.has(x)));
const jac = (a, b) => { let i = 0; for (const x of a) if (b.has(x)) i++; return i / Math.max(1, a.size + b.size - i) };
const [f, exam] = process.argv.slice(2);
const batch = JSON.parse(fs.readFileSync(f, 'utf8'));
const mF = path.join(DIR, 'my-questions.json'), mine = JSON.parse(fs.readFileSync(mF, 'utf8'));
const W = mine.items.map(q => words(q.q + ' ' + q.o.join(' ')));
const day = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10).replace(/-/g, '');
let added = 0, tagged = 0; const skipped = [];
batch.forEach((x, i) => {
  if (!TOPICS.includes(x.topic) || x.o.length !== 4 || new Set(x.o.map(norm)).size !== 4 || !(x.a >= 0 && x.a < 4)) return skipped.push(`#${i + 1} format | ${x.q}`);
  const L = x.o.map(o => o.length), k = L[x.a], r = Math.max(...L.filter((_, j) => j !== x.a));
  if (k >= r * 1.3 && k - r >= 8) return skipped.push(`#${i + 1} key longest | ${x.q}`);
  const w = words(x.q + ' ' + x.o.join(' ')); let best = 0, bi = -1;
  W.forEach((v, j) => { const s = jac(w, v); if (s > best) { best = s; bi = j } });
  if (best >= 0.6 && !mine.items[bi].pyq) { Object.assign(mine.items[bi], { pyq: x.pyq, src: 'Recall PYQ', exam, year: x.year }); tagged++; return }
  const tag = 'cai' + day + '_' + x.pyq + '_';
  const n = mine.items.filter(q => String(q.id).startsWith(tag)).length + 1;
  const it = { id: tag + String(n).padStart(3, '0'), topic: x.topic, kind: 'PYQ-based', q: x.q.trim(), o: x.o.map(o => o.trim()), a: +x.a, e: x.e.trim(), src: 'Recall PYQ', exam, year: x.year, pyq: x.pyq, fresh: true, proofed: true, reviewed: 'Claude' };
  mine.items.push(it); W.push(w); added++;
});
mine.updated = new Date().toISOString();
fs.writeFileSync(mF, JSON.stringify(mine));
console.log(`added ${added}, tagged existing ${tagged}, skipped ${skipped.length}`); skipped.forEach(s => console.log('  ' + s));
