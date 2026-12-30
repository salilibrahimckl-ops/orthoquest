// Low-yield cull (Salil, 30 Dec 2026): retire questions that are biased or unlikely in FET / Kerala PSC,
// and keep the bank focused on PYQs, their model questions and exam-style questions.
//   Salil (30 Dec 2026): keep the live bank at about 20,000 - every new question replaces a low-yield, unlikely or repeated one.
//   node cull.js status        -> also says how many to retire to get back to the 20,000 cap
//   node cull.js neet [apply]   -> hide the general NEET-SS-era built-in bank questions (keeps FNB recall + INI mock sets)
//   node cull.js prep [N]       -> writes ../review/cull.md with the N riskiest not-yet-reviewed questions (default 150)
//   node cull.js apply          -> reads ../review/cull.json {"drop":[{"id","reason"}]}; every question in the last
//                                  cull.md is marked reviewed, listed ones are hidden (bank ones via "deleted")
// Never touched: PYQ-based questions (FNB sets, INI mock, PSC 2018/2021, Recall PYQ) and image questions.
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..'), RV = path.join(DIR, 'review');
const readJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch (e) { return d } };
const mF = path.join(DIR, 'my-questions.json'), sF = path.join(DIR, 'cull-state.json');
const mine = readJ(mF, { items: [], deleted: [], overrides: {} }); mine.overrides = mine.overrides || {}; mine.deleted = mine.deleted || [];
const st = readJ(sF, { reviewed: {}, dropped: {}, neet: 0, last: [] });
const TOPICS = ["Trauma","Spine","Arthroplasty","Sports & Arthroscopy","Paediatric Ortho","Hand & Upper Limb","Foot & Ankle","Oncology","Basic Sciences","Infection & Metabolic"];
const bank = readJ(path.join(DIR, 'questions.json'), { raw: [] }).raw;
const del = new Set(mine.deleted);
const ov = (q) => { const v = mine.overrides[q.id]; if (!v) return q; q = Object.assign({}, q);
  if (v.q) q.q = v.q; if (Array.isArray(v.o) && v.o.length === 4) q.o = v.o.slice(); if (v.aText && q.o.includes(v.aText)) q.a = q.o.indexOf(v.aText); if (v.e) q.e = v.e; return q };
const bankQ = bank.map((r, i) => ov({ id: 'b' + (i + 1), topic: TOPICS[r[0]], q: r[2], o: r[3].slice(), a: r[4], e: r[5], set: r[7] || '', exam: '' }));
const isPyq = q => /^(fnb|inimock)/.test(q.set || '') || q.pyq || q.src === 'Recall PYQ' || q.kind === 'PYQ-based';
const live = () => bankQ.concat(mine.items.map(ov)).filter(q => !del.has(q.id));
const pool = () => live().filter(q => !isPyq(q) && !q.img && !q.ref); // PYQ-based, PYQ-linked (ref) and image questions are never culled
// higher = more likely low-yield, reviewed first
const RISK = [[/\btrial\b|\bstudy\b|\bRCT\b|registry/i, 4], [/\b[A-Z0-9]{2,}[0-9][A-Z0-9]*\b.*(fusion|mutation|gene|amplification)|\b(fusion|mutation|gene|translocation)\b/i, 3],
  [/immunostain|immunohisto|marker\b/i, 2], [/named after|credited to|introduced by|first described|war\b|history/i, 4],
  [/inhibitor|-mab\b|tinib\b|stat\b/i, 2], [/\b(ALVAL|microstrain|µm|psi|MPa|GPa)\b/i, 1], [/syndrome\b/i, 1], [/\bmost common\b/i, -1]];
const risk = q => { const t = q.q + ' ' + q.o.join(' '); let s = 0; for (const [re, w] of RISK) if (re.test(t)) s += w; if (/^b\d/.test(q.id)) s += 1; return s };
const save = () => { mine.updated = new Date().toISOString(); fs.writeFileSync(mF, JSON.stringify(mine)); fs.writeFileSync(sF, JSON.stringify(st)) };
const hide = (id) => { mine.items = mine.items.filter(q => q.id !== id); if (!del.has(id)) { mine.deleted.push(id); del.add(id) } delete mine.overrides[id] };
const cmd = process.argv[2] || 'status';
if (cmd === 'status') {
  const p = pool(); console.log(`live questions ${live().length}; cull pool ${p.length}; reviewed ${Object.keys(st.reviewed).length}; dropped ${Object.keys(st.dropped).length}; not yet reviewed ${p.filter(q => !st.reviewed[q.id]).length}; NEET-era built-in hidden ${st.neet}`);
  const n = live().length, CAP = 20000; console.log(n > CAP ? `OVER CAP: ${n} live, retire at least ${n - CAP} (node dupes.js list 0.35, then cull.js prep/apply)` : `within cap: ${n} live (cap ${CAP})`);
} else if (cmd === 'neet') {
  const ids = bankQ.filter(q => !/^(fnb|inimock)/.test(q.set) && !del.has(q.id)).map(q => q.id);
  console.log(ids.length + ' general NEET-SS-era built-in questions still live');
  if (process.argv[3] === 'apply') { ids.forEach(id => { hide(id); st.dropped[id] = 'NEET-SS-era general bank question' }); st.neet += ids.length; save();
    fs.writeFileSync(path.join(RV, 'last-message.txt'), `Ortho preSSaleel: retired ${ids.length} general NEET-SS-era bank questions (FET/PSC focus; FNB recall and INI mock sets kept)`); console.log('hidden ' + ids.length) }
} else if (cmd === 'prep') {
  const N = +process.argv[3] || 150;
  const todo = pool().filter(q => !st.reviewed[q.id]).map(q => [risk(q) + Math.random() * 0.5, q]).sort((x, y) => y[0] - x[0]).slice(0, N).map(x => x[1]);
  st.last = todo.map(q => q.id); fs.writeFileSync(sF, JSON.stringify(st)); fs.mkdirSync(RV, { recursive: true });
  const lines = [`# Low-yield cull - ${todo.length} questions`, '',
    'Drop a question only if it is very unlikely in FET or the Kerala PSC Assistant Professor (Orthopaedics) test: research-trial or registry trivia, history/eponym-origin trivia, ultra-rare entities, gene/drug facts beyond clinical relevance, non-orthopaedic content, a biased or arguable key, or a near-duplicate of another question in this list. Keep everything a well-read candidate could reasonably meet. Aim for roughly 10-25% dropped, never by quota.',
    'Write ../review/cull.json: {"drop":[{"id":"…","reason":"…"}]}. Everything listed here and not dropped counts as kept.', ''];
  todo.forEach(q => lines.push(`- ${q.id} [${q.topic || ''}${q.exam ? '/' + q.exam : ''}] ${q.q} => ${q.o[q.a]}  (${q.o.filter((_, i) => i !== q.a).join(' / ')})`));
  fs.writeFileSync(path.join(RV, 'cull.md'), lines.join('\n')); console.log(`review/cull.md: ${todo.length} questions`);
} else if (cmd === 'apply') {
  const dec = readJ(path.join(RV, 'cull.json'), null); if (!dec || !Array.isArray(dec.drop)) { console.error('NOT APPLIED: review/cull.json missing or has no "drop" array'); process.exit(1) }
  const last = new Set(st.last || []), bad = dec.drop.filter(d => !last.has(d.id) || !d.reason);
  if (bad.length) { console.error('NOT APPLIED: ids not in the last cull.md or missing reason: ' + bad.map(d => d.id).join(', ')); process.exit(1) }
  const t = new Date().toISOString().slice(0, 10);
  for (const id of last) st.reviewed[id] = t;
  for (const d of dec.drop) { hide(d.id); st.dropped[d.id] = d.reason }
  st.last = []; save();
  const left = pool().filter(q => !st.reviewed[q.id]).length;
  const msg = `Ortho preSSaleel: low-yield cull - reviewed ${last.size}, retired ${dec.drop.length}; ${left} not yet reviewed`;
  fs.writeFileSync(path.join(RV, 'last-message.txt'), msg); console.log('APPLIED: ' + msg);
}
