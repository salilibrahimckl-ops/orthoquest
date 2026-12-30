// Finds near-duplicate questions in the live bank (same fact asked again) for the 20,000 cap.
//   node dupes.js [list|apply] [threshold]  -> keeps the best question of each cluster, hides the rest via cull.js state
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..'), RV = path.join(DIR, 'review');
const mF = path.join(DIR, 'my-questions.json'), sF = path.join(DIR, 'cull-state.json');
const mine = JSON.parse(fs.readFileSync(mF)); const st = JSON.parse(fs.readFileSync(sF));
const TOPICS = ["Trauma","Spine","Arthroplasty","Sports & Arthroscopy","Paediatric Ortho","Hand & Upper Limb","Foot & Ankle","Oncology","Basic Sciences","Infection & Metabolic"];
const bank = JSON.parse(fs.readFileSync(path.join(DIR, 'questions.json'))).raw;
const del = new Set(mine.deleted);
const ov = q => { const v = mine.overrides[q.id]; if (!v) return q; q = Object.assign({}, q); if (v.q) q.q = v.q; if (Array.isArray(v.o) && v.o.length === 4) q.o = v.o.slice(); if (v.aText && q.o.includes(v.aText)) q.a = q.o.indexOf(v.aText); return q };
const all = bank.map((r, i) => ov({ id: 'b' + (i + 1), q: r[2], o: r[3].slice(), a: r[4], set: r[7] || '' })).concat(mine.items.map(ov)).filter(q => !del.has(q.id) && q.q && Array.isArray(q.o));
const prot = q => /^(fnb|inimock)/.test(q.set || '') || q.pyq || q.src === 'Recall PYQ' || q.img || q.ref; // never hidden
const stop = new Set('the which what most common with for from that this used after than into over under following best type their seen does true have been when where is in of a an to and or by on at as are be its about'.split(' '));
const tok = s => [...new Set(String(s).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !stop.has(w)))];
const T = all.map(q => new Set(tok(q.q))), K = all.map(q => String(q.o[q.a]).toLowerCase().trim());
const idx = new Map(); T.forEach((s, i) => s.forEach(w => { if (!idx.has(w)) idx.set(w, []); idx.get(w).push(i) }));
const TH = +process.argv[3] || 0.6;
// quality rank: protected > newest model questions (id date) > others
const dnum = q => +((String(q.id).match(/(\d{8})_/) || [])[1] || 0);
const rank = q => (prot(q) ? 1e9 : 0) + dnum(q);
const dig = s => [...s].filter(w => /\d/.test(w)).sort().join(',');
const pr = [];
for (let i = 0; i < all.length; i++) {
  const cnt = new Map(); for (const w of T[i]) { const L = idx.get(w); if (L.length > 400) continue; for (const j of L) if (j > i) cnt.set(j, (cnt.get(j) || 0) + 1) }
  for (const [j, c] of cnt) { if (K[i] !== K[j]) continue; const jac = c / (T[i].size + T[j].size - c);
    if (jac >= TH && dig(T[i]) === dig(T[j])) pr.push([i, j, jac]) }
}
pr.sort((a, b) => b[2] - a[2]);
const gone = new Set(), drop = [], ex = [];
for (const [i, j] of pr) { if (gone.has(i) || gone.has(j)) continue; const [k, d] = rank(all[i]) >= rank(all[j]) ? [i, j] : [j, i];
  if (prot(all[d])) continue; gone.add(d); drop.push(all[d].id); if (ex.length < 60) ex.push(all[k].q.slice(0, 70) + '  ~  ' + all[d].q.slice(0, 70)) }
const pairs = pr.length;
console.log(`live ${all.length}; duplicate pairs ${pairs}; to hide ${drop.length}`); ex.forEach(x => console.log('  ' + x));
if (process.argv[2] === 'apply') {
  const ids = new Set(drop); mine.items = mine.items.filter(q => !ids.has(q.id));
  for (const id of ids) { if (!del.has(id)) mine.deleted.push(id); delete mine.overrides[id]; st.dropped[id] = 'near-duplicate' }
  mine.updated = new Date().toISOString(); fs.writeFileSync(mF, JSON.stringify(mine)); fs.writeFileSync(sF, JSON.stringify(st));
  fs.writeFileSync(path.join(RV, 'last-message.txt'), `Ortho preSSaleel: retired ${ids.size} near-duplicate questions (kept the newest of each)`); console.log('hidden ' + ids.size);
}
