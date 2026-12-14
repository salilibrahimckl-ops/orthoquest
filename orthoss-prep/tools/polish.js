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
const mine = readJ(mF, { items: [], deleted: [], overrides: {} }); mine.overrides = mine.overrides || {}; mine.deleted = mine.deleted || [];
const st = readJ(sF, { done: {}, log: [] });
// Pass 2 (from 14 Dec 2026): Salil asked for every question to be re-targeted to FET and Kerala PSC style.
// Pass-1 drops stay deleted; PYQ-based questions and model questions written from 15 Dec onward are already at that standard.
st.done2 = st.done2 || {};
const D = st.done2;
const skip2 = q => q.pyq || (+((String(q.id).match(/^c?a?i?(\d{8})_/) || [])[1] || 0) >= 20261215);
const TOPICS = ["Trauma","Spine","Arthroplasty","Sports & Arthroscopy","Paediatric Ortho","Hand & Upper Limb","Foot & Ankle","Oncology","Basic Sciences","Infection & Metabolic"];
const bank = readJ(path.join(DIR, 'questions.json'), { raw: [] }).raw;
const del = new Set(mine.deleted || []);
function all() {
  const out = bank.map((r, i) => { const id = 'b' + (i + 1), v = mine.overrides[id]; let q = { id, topic: TOPICS[r[0]], q: r[2], o: r[3].slice(), a: r[4], e: r[5] };
    if (v) { if (v.q) q.q = v.q; if (Array.isArray(v.o) && v.o.length === 4) q.o = v.o.slice(); if (v.aText && q.o.includes(v.aText)) q.a = q.o.indexOf(v.aText); if (v.e) q.e = v.e } return q });
  return out.concat(mine.items.filter(q => !del.has(q.id))).filter(q => !skip2(q));
}
const cue = q => { if (!Array.isArray(q.o) || q.o.length !== 4) return 0; const L = q.o.map(o => String(o).length), k = L[q.a], r = Math.max(...L.filter((_, i) => i !== q.a)); return (k >= r * 1.3 && k - r >= 8) ? k / r : 0 };
// how far a question is from real NEET-SS / INI-SS / FET style (higher = polish sooner)
const broken = q => !Array.isArray(q.o) || q.o.length !== 4 || (q.o.map(o => String(o).trim().toUpperCase()).join('') === 'ABCD' && !/\b(grade|type|class|stage|group|zone|pattern)\b/i.test(q.q));
const score = q => { if (broken(q)) return 100; let s = cue(q) ? 10 : 0; const avg = q.o.reduce((t, o) => t + String(o).length, 0) / 4;
  if (String(q.q).length > 230) s += 3; if (avg > 45) s += 3; if (avg > 70) s += 2; if (!/^b\d/.test(q.id)) s += 1; return s };
const cmd = process.argv[2] || 'status';
const pool = all();
if (cmd === 'status') {
  const bad = pool.filter(q => cue(q) && !D[q.id]);
  console.log(`questions ${pool.length} (excluding PYQs and new model questions); options give the answer away: ${pool.filter(q => cue(q)).length}; FET/PSC pass: rewritten ${Object.values(D).filter(v => v !== 'drop').length}, dropped ${Object.values(D).filter(v => v === 'drop').length}; give-away still to polish ${bad.length}; not yet re-targeted ${pool.filter(q => !D[q.id]).length} (first pass polished ${Object.keys(st.done).length})`);
} else if (cmd === 'prep') {
  const N = +process.argv[3] || 60;
  const todo = pool.filter(q => !D[q.id]).map(q => [score(q) + Math.random(), q]).sort((x, y) => y[0] - x[0]).slice(0, N).map(x => x[1]);
  fs.mkdirSync(RV, { recursive: true });
  const md = [`# Polish ${todo.length} questions (${pool.filter(q => !D[q.id]).length} not yet polished)`, '',
    'Goal (FET / Kerala PSC pass): rewrite every question so it reads like a real FET or Kerala PSC Assistant Professor (Orthopaedics) question and tests something likely to be asked there. Choose the exam the fact suits best and add "exam":"FET" or "exam":"Kerala PSC" to the entry.',
    '- FET: subspecialty depth (arthroplasty, spine, sports, hand, trauma, paediatrics, oncology): classifications and how they change management, indications, approaches and danger structures, implant design and biomechanics, named signs/tests, landmark trials, guidelines, complications.',
    '- Kerala PSC: short direct one-line stems: applied anatomy, examination signs and tests, eponyms, normal radiographic angles and values, orthoses/splints/rehabilitation, operative technique details (intervals, entry points, drill sizes, fixation), metabolic bone disease, syndromes.',
    'Both use:',
    '- short stems (usually 1-2 lines; a brief clinical vignette when needed), no padding, no "which of the following statements is true regarding..." essays;',
    '- short options (typically 1-6 words): a diagnosis, structure, classification grade, sign, eponym, investigation/treatment of choice, implant or number;',
    '- high-yield content: most common / investigation of choice / treatment of choice / named signs, tests, classifications, approaches and danger structures, imaging signs described in words, landmark guidelines;',
    '- four parallel options of the same type, similar length and equal specificity, with plausible distractors examiners actually use.',
    'Even if a question was polished before, re-target it now (it may already be close: then tighten it and tag the exam).',
    'For each question write ONE entry in ../review/polish.json:',
    '- rewrite: {"id","exam":"FET"|"Kerala PSC","q","o":[4 options],"a":index,"e":"1-3 sentence explanation"} - keep the same core fact and correct answer, rewritten to the style above; fix any factual error you notice. Option order does not matter (apply shuffles the key to a random letter).',
    '- drop: {"id","drop":true,"reason":"..."} - RARELY (aim for under 1 in 20): only very unlikely in FET or Kerala PSC, non-orthopaedic, statistics/research-methods, or broken beyond rescue. If the topic is examinable but the angle is obscure, REWRITE it around the high-yield fact of that topic instead of dropping it.', ''];
  todo.forEach(q => md.push(`## ${q.id} (${q.topic})`, q.q, ...q.o.map((o, i) => `${'ABCD'[i]}${i === q.a ? '*' : ' '} ${o}`), `E: ${q.e || ''}`, ''));
  fs.writeFileSync(path.join(RV, 'polish.md'), md.join('\n'));
  console.log(`wrote review/polish.md with ${todo.length} questions`);
} else if (cmd === 'apply') {
  const list = readJ(path.join(RV, 'polish.json'), null);
  if (!Array.isArray(list)) { console.log('NOT APPLIED: review/polish.json must be a JSON array'); process.exit(1) }
  const byId = new Map(pool.map(q => [q.id, q])), errs = [];
  list.forEach((x, i) => { const w = `#${i + 1} ${x && x.id}`;
    if (!x || !byId.has(x.id)) return errs.push(w + ': unknown id');
    if (x.drop) { if (typeof x.reason !== 'string' || x.reason.length < 3) errs.push(w + ': drop needs a reason'); return }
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
  let dropped = 0;
  for (const x of list) {
    if (x.drop) { mine.items = mine.items.filter(q => q.id !== x.id); if (!mine.deleted.includes(x.id)) mine.deleted.push(x.id); delete mine.overrides[x.id]; D[x.id] = 'drop'; dropped++; continue }
    const o = x.o.map(s => s.trim()), key = o[+x.a], rest = o.filter((_, i) => i !== +x.a);
    for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]] }
    const pos = Math.floor(Math.random() * 4); rest.splice(pos, 0, key); spread[pos]++;
    const v = { q: x.q.trim(), o: rest, aText: key, e: x.e.trim(), ok: true, t };
    const it = mine.items.find(q => q.id === x.id); if (it) { it.q = v.q; it.o = v.o; it.a = pos; it.e = v.e; if (x.exam === 'FET' || x.exam === 'Kerala PSC') it.exam = x.exam }
    mine.overrides[x.id] = v; D[x.id] = t; n++;
  }
  st.log.push({ at: new Date().toISOString(), n, dropped });
  mine.updated = new Date().toISOString();
  fs.writeFileSync(mF, JSON.stringify(mine)); fs.writeFileSync(sF, JSON.stringify(st));
  fs.mkdirSync(RV, { recursive: true });
  const left = all().filter(q => !D[q.id]).length;
  fs.writeFileSync(path.join(RV, 'last-message.txt'), `Ortho preSSaleel FET/PSC polish: ${n} questions re-targeted to FET / Kerala PSC style, ${dropped} low-yield/broken dropped (keys A-D ${spread.join('/')}); ${left} not yet polished`);
  console.log(`applied ${n}, dropped ${dropped}; ${left} not yet polished`);
}
