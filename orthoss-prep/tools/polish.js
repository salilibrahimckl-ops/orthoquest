// Polishing pass: rewrites existing questions whose options give the answer away
// (key clearly the longest / most specific option), so every question is real-exam standard.
//   node polish.js status
//   node polish.js prep [N]     -> writes ../review/polish.md with N questions to rewrite (default 60)
//   node polish.js apply        -> reads ../review/polish.json [{"id","q","o":[4],"a","e"}] and publishes them
// Bank questions (b…) are changed through overrides, added ones (c…/cai…/fai…) in place; the app syncs both.
// apply also moves the key to a random letter so answers stay evenly spread across A-D.
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..'), RV = path.join(DIR, 'review');
const readJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch (e) { return d } };
const mF = path.join(DIR, 'my-questions.json'), sF = path.join(DIR, 'polish-state.json');
const mine = readJ(mF, { items: [], deleted: [], overrides: {} }); mine.overrides = mine.overrides || {};
const st = readJ(sF, { done: {}, log: [] });
const TOPICS = ["Trauma","Spine","Arthroplasty","Sports & Arthroscopy","Paediatric Ortho","Hand & Upper Limb","Foot & Ankle","Oncology","Basic Sciences","Infection & Metabolic"];
const bank = readJ(path.join(DIR, 'questions.json'), { raw: [] }).raw;
const del = new Set(mine.deleted || []);
function all() {
  const out = bank.map((r, i) => { const id = 'b' + (i + 1), v = mine.overrides[id]; let q = { id, topic: TOPICS[r[0]], q: r[2], o: r[3].slice(), a: r[4], e: r[5] };
    if (v) { if (v.q) q.q = v.q; if (Array.isArray(v.o) && v.o.length === 4) q.o = v.o.slice(); if (v.aText && q.o.includes(v.aText)) q.a = q.o.indexOf(v.aText); if (v.e) q.e = v.e } return q });
  return out.concat(mine.items.filter(q => !del.has(q.id)));
}
const cue = q => { if (!Array.isArray(q.o) || q.o.length !== 4) return 0; const L = q.o.map(o => String(o).length), k = L[q.a], r = Math.max(...L.filter((_, i) => i !== q.a)); return (k >= r * 1.3 && k - r >= 8) ? k / r : 0 };
const cmd = process.argv[2] || 'status';
const pool = all();
if (cmd === 'status') {
  const bad = pool.filter(q => cue(q) && !st.done[q.id]);
  console.log(`questions ${pool.length}; options give the answer away: ${pool.filter(q => cue(q)).length}; polished so far ${Object.keys(st.done).length}; still to polish ${bad.length}`);
} else if (cmd === 'prep') {
  const N = +process.argv[3] || 60;
  const todo = pool.filter(q => cue(q) && !st.done[q.id]).sort((x, y) => cue(y) - cue(x)).slice(0, N);
  fs.mkdirSync(RV, { recursive: true });
  const md = [`# Polish ${todo.length} questions (${pool.filter(q => cue(q) && !st.done[q.id]).length} still to polish)`, '',
    'For each: keep the SAME tested fact and the same correct answer, but rewrite the options (and stem if needed) so all four are parallel — same type, similar length (within ~20%), equal specificity — and the distractors are real, plausible exam alternatives. Fix any factual error you notice. Write ../review/polish.json: [{"id","q","o":[4 options],"a":index,"e":"1-3 sentence explanation"}]. Order of options does not matter (apply shuffles the key to a random letter).', ''];
  todo.forEach(q => md.push(`## ${q.id} (${q.topic})`, q.q, ...q.o.map((o, i) => `${'ABCD'[i]}${i === q.a ? '*' : ' '} ${o}`), `E: ${q.e || ''}`, ''));
  fs.writeFileSync(path.join(RV, 'polish.md'), md.join('\n'));
  console.log(`wrote review/polish.md with ${todo.length} questions`);
} else if (cmd === 'apply') {
  const list = readJ(path.join(RV, 'polish.json'), null);
  if (!Array.isArray(list)) { console.log('NOT APPLIED: review/polish.json must be a JSON array'); process.exit(1) }
  const byId = new Map(pool.map(q => [q.id, q])), errs = [];
  list.forEach((x, i) => { const w = `#${i + 1} ${x && x.id}`;
    if (!x || !byId.has(x.id)) return errs.push(w + ': unknown id');
    if (typeof x.q !== 'string' || x.q.trim().length < 15) errs.push(w + ': question text missing');
    if (!Array.isArray(x.o) || x.o.length !== 4 || x.o.some(o => typeof o !== 'string' || !o.trim())) return errs.push(w + ': needs 4 options');
    if (new Set(x.o.map(o => o.trim().toLowerCase())).size !== 4) errs.push(w + ': options not all different');
    if (!(Number.isInteger(+x.a) && +x.a >= 0 && +x.a < 4)) errs.push(w + ': a must be 0-3');
    if (typeof x.e !== 'string' || x.e.trim().length < 20) errs.push(w + ': explanation too short');
    if (x.o.some(o => /(all|none|both) of the above/i.test(o))) errs.push(w + ': no all/none/both of the above');
    if (cue({ o: x.o, a: +x.a })) errs.push(w + ': the correct option is still clearly the longest');
  });
  if (errs.length) { console.log('NOT APPLIED:\n' + errs.join('\n')); process.exit(1) }
  const t = Date.now(); let n = 0; const spread = [0, 0, 0, 0];
  for (const x of list) {
    const o = x.o.map(s => s.trim()), key = o[+x.a], rest = o.filter((_, i) => i !== +x.a);
    for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]] }
    const pos = Math.floor(Math.random() * 4); rest.splice(pos, 0, key); spread[pos]++;
    const v = { q: x.q.trim(), o: rest, aText: key, e: x.e.trim(), ok: true, t };
    const it = mine.items.find(q => q.id === x.id); if (it) { it.q = v.q; it.o = v.o; it.a = pos; it.e = v.e }
    mine.overrides[x.id] = v; st.done[x.id] = t; n++;
  }
  st.log.push({ at: new Date().toISOString(), n });
  mine.updated = new Date().toISOString();
  fs.writeFileSync(mF, JSON.stringify(mine)); fs.writeFileSync(sF, JSON.stringify(st));
  fs.mkdirSync(RV, { recursive: true });
  const left = all().filter(q => cue(q) && !st.done[q.id]).length;
  fs.writeFileSync(path.join(RV, 'last-message.txt'), `Ortho preSSaleel polish: ${n} questions rewritten to exam standard (balanced options; keys A-D ${spread.join('/')}); ${left} still to polish`);
  console.log(`applied ${n}; ${left} still to polish`);
}
