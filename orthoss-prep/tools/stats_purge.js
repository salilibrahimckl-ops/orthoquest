// Removes biostatistics / research-methodology questions from the app (Salil: rarely asked in ortho SS exams).
//   node stats_purge.js          -> list what would be removed
//   node stats_purge.js apply    -> remove (added ones dropped, bank ones hidden via "deleted"; the app syncs both)
const fs = require('fs'), path = require('path'), DIR = path.join(__dirname, '..');
const { isStats } = require('./stats_filter.js');
const TOPICS = ["Trauma","Spine","Arthroplasty","Sports & Arthroscopy","Paediatric Ortho","Hand & Upper Limb","Foot & Ankle","Oncology","Basic Sciences","Infection & Metabolic"];
const mF = path.join(DIR, 'my-questions.json'), mine = JSON.parse(fs.readFileSync(mF, 'utf8')); mine.deleted = mine.deleted || [];
const del = new Set(mine.deleted);
const bank = JSON.parse(fs.readFileSync(path.join(DIR, 'questions.json'))).raw.map((r, i) => ({ id: 'b' + (i + 1), topic: TOPICS[r[0]], q: r[2], o: r[3] }));
const hits = bank.concat(mine.items).filter(q => !del.has(q.id) && isStats(q));
hits.forEach(q => console.log(q.id, '|', q.q.slice(0, 110)));
console.log(hits.length + ' statistics questions');
if (process.argv[2] === 'apply') {
  const ids = new Set(hits.map(q => q.id));
  mine.items = mine.items.filter(q => !ids.has(q.id));
  ids.forEach(id => { if (!del.has(id)) mine.deleted.push(id) });
  mine.updated = new Date().toISOString();
  fs.writeFileSync(mF, JSON.stringify(mine));
  console.log('removed ' + ids.size);
}
