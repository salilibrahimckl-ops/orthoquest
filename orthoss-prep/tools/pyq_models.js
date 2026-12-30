// PYQ-linked model questions (Salil, 30 Dec 2026): for every past-paper question (FNB recall sets 2014-2024 and
// INI mock in the bank, Kerala PSC 2018/2021) write 2-3 new model questions testing the same topic the way that exam asks it.
//   node pyq_models.js status
//   node pyq_models.js prep [N] [fet|psc|img]  -> writes ../review/pyqm.md with N PYQs that have the fewest linked models
// Write them as "written" entries in ../review/decisions.json with "ref":"<PYQ id>" (and "exam":"Kerala PSC" for PSC PYQs),
// then run node review_apply.js as usual. "img" lists FNB imaging PYQs, to be turned into picture questions (images/HOWTO.md).
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..'), RV = path.join(DIR, 'review');
const readJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch (e) { return d } };
const mine = readJ(path.join(DIR, 'my-questions.json'), { items: [], deleted: [], overrides: {} });
const TOPICS = ["Trauma","Spine","Arthroplasty","Sports & Arthroscopy","Paediatric Ortho","Hand & Upper Limb","Foot & Ankle","Oncology","Basic Sciences","Infection & Metabolic"];
const del = new Set(mine.deleted || []);
const bank = readJ(path.join(DIR, 'questions.json'), { raw: [] }).raw;
const ov = q => { const v = (mine.overrides || {})[q.id]; if (!v) return q; q = Object.assign({}, q); if (v.q) q.q = v.q; if (Array.isArray(v.o) && v.o.length === 4) q.o = v.o.slice(); if (v.aText && q.o.includes(v.aText)) q.a = q.o.indexOf(v.aText); if (v.e) q.e = v.e; return q };
const fet = bank.map((r, i) => ov({ id: 'b' + (i + 1), topic: TOPICS[r[0]], kind: r[1], q: r[2], o: r[3].slice(), a: r[4], e: r[5], set: r[7] || '', ex: 'FET' })).filter(q => /^(fnb|inimock)/.test(q.set) && !del.has(q.id));
const psc = mine.items.filter(q => q.pyq && !del.has(q.id)).map(q => Object.assign(ov(q), { set: q.pyq, ex: 'Kerala PSC' }));
const refs = {}, imgRefs = {}; mine.items.forEach(q => { if (q.ref && !del.has(q.id)) { refs[q.ref] = (refs[q.ref] || 0) + 1; if (q.img) imgRefs[q.ref] = 1 } });
const cmd = process.argv[2] || 'status';
if (cmd === 'status') {
  const c = a => `${a.length} PYQs, ${a.filter(q => refs[q.id]).length} with model questions, ${a.filter(q => (refs[q.id] || 0) >= 2).length} with 2+`;
  const im = fet.filter(q => q.kind === 'Imaging');
  console.log(`FET/FNB: ${c(fet)}; Kerala PSC: ${c(psc)}; FNB imaging PYQs ${im.length}, with a picture model ${im.filter(q => imgRefs[q.id]).length}; PYQ models total ${Object.values(refs).reduce((a, b) => a + b, 0)}`);
} else if (cmd === 'prep') {
  const N = +process.argv[3] || 25, which = process.argv[4] || 'both';
  let src = which === 'fet' ? fet : which === 'psc' ? psc : which === 'img' ? fet.filter(q => q.kind === 'Imaging' && !imgRefs[q.id]) : fet.concat(psc);
  const todo = src.map(q => [(refs[q.id] || 0) + Math.random() * 0.9, q]).sort((x, y) => x[0] - y[0]).slice(0, N).map(x => x[1]);
  const L = [`# PYQ-linked model questions - ${todo.length} PYQs`, '',
    'For each PYQ below write 2-3 NEW model questions (more for high-yield topics) in decisions.json "written", each with "ref":"<id>".',
    'Test the same topic the way that exam asks it: a parallel fact, the next-step/management angle, the classification or sign beside it, or the same fact from another direction - never a reworded copy of the PYQ.',
    'FNB/FET PYQs -> FET style (subspecialty depth, brief vignettes allowed). Kerala PSC PYQs -> "exam":"Kerala PSC", one-line direct stems.',
    'Usual rules: 4 short parallel options, key not the longest, vary key position, 1-3 sentence explanation, facts per standard texts, own words.', ''];
  todo.forEach(q => L.push(`- ${q.id} [${q.ex} ${q.set}${q.kind ? ' ' + q.kind : ''} | ${q.topic}] models so far ${refs[q.id] || 0}\n  Q: ${q.q}\n  A: ${q.o[q.a]}  (others: ${q.o.filter((_, i) => i !== q.a).join(' / ')})\n  E: ${String(q.e || '').slice(0, 300)}`));
  fs.mkdirSync(RV, { recursive: true }); fs.writeFileSync(path.join(RV, 'pyqm.md'), L.join('\n')); console.log(`review/pyqm.md: ${todo.length} PYQs`);
}
