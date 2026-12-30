// Adds image-based questions (X-rays, clinical photos) to my-questions.json.
//   node img_add.js <batch.json>
// batch item: {"topic","q","o":[4],"a","e","img":"images/<file>.jpg","credit":"Author, CC BY-SA 4.0, Wikimedia Commons",
//              "source":"https://commons.wikimedia.org/wiki/File:...","license":"CC BY-SA 4.0","exam":"FET"}
// Rules: the image file must already be in orthoss-prep/images/ (max 400 KB, resized), the licence must allow reuse
// (public domain, CC0, CC BY, CC BY-SA), and the question must have been written after LOOKING at the image.
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..');
const TOPICS = ["Trauma","Spine","Arthroplasty","Sports & Arthroscopy","Paediatric Ortho","Hand & Upper Limb","Foot & Ankle","Oncology","Basic Sciences","Infection & Metabolic"];
const OK_LIC = /^(public domain|pd|cc0|cc by( \d\.\d)?|cc by-sa( \d\.\d)?)$/i;
const batch = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const mF = path.join(DIR, 'my-questions.json'), mine = JSON.parse(fs.readFileSync(mF, 'utf8'));
const cF = path.join(DIR, 'images', 'CREDITS.json'); const credits = fs.existsSync(cF) ? JSON.parse(fs.readFileSync(cF, 'utf8')) : {};
const day = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10).replace(/-/g, '');
const tag = 'cai' + day + '_img_'; let n = mine.items.filter(q => String(q.id).startsWith(tag)).length;
let added = 0; const errs = [];
batch.forEach((x, i) => {
  const w = `#${i + 1}`, f = path.join(DIR, x.img || '');
  if (!TOPICS.includes(x.topic)) return errs.push(w + ' unknown topic');
  if (!x.img || !fs.existsSync(f)) return errs.push(w + ' image file missing: ' + x.img);
  if (fs.statSync(f).size > 400 * 1024) return errs.push(w + ' image over 400 KB - resize it');
  if (!OK_LIC.test(String(x.license || '').trim())) return errs.push(w + ' licence not reusable: ' + x.license);
  if (!x.credit || !x.source) return errs.push(w + ' credit and source URL required');
  if (!Array.isArray(x.o) || x.o.length !== 4 || new Set(x.o.map(o => o.toLowerCase())).size !== 4 || !(x.a >= 0 && x.a < 4)) return errs.push(w + ' needs 4 different options and a 0-3');
  const L = x.o.map(o => o.length), k = L[x.a], r = Math.max(...L.filter((_, j) => j !== x.a)); if (k >= r * 1.3 && k - r >= 8) return errs.push(w + ' key is clearly the longest option');
  if (!x.e || x.e.length < 20) return errs.push(w + ' explanation too short');
  const exam = x.exam === 'Kerala PSC' ? 'Kerala PSC' : 'FET';
  const it = { id: tag + String(++n).padStart(3, '0'), topic: x.topic, kind: 'Image', q: x.q.trim(), o: x.o.map(o => o.trim()), a: +x.a, e: x.e.trim(), src: 'Exam-style', exam, year: '', img: x.img, credit: x.credit, fresh: true, proofed: true, reviewed: 'Claude' };
  if (x.ref) it.ref = String(x.ref);
  if (exam === 'FET') it.model = 'fet';
  mine.items.push(it); credits[x.img] = { credit: x.credit, source: x.source, license: x.license }; added++;
});
mine.updated = new Date().toISOString();
fs.writeFileSync(mF, JSON.stringify(mine)); fs.writeFileSync(cF, JSON.stringify(credits, null, 1));
console.log(`added ${added} image questions; ${errs.length} problems`); errs.forEach(e => console.log('  ' + e));
