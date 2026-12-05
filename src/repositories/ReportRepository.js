// Data access layer: stores reports in a JSON file. Set DATA_DIR to a persistent folder (Railway Volume).
const fs = require('fs'), path = require('path');
const DIR = process.env.DATA_DIR || path.join(__dirname, '..', '..', 'data');
fs.mkdirSync(path.join(DIR, 'uploads'), { recursive: true });
const FILE = path.join(DIR, 'db.json');
let db = { seq: 100, reports: [] };
try { db = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { /* first run */ }
const save = () => fs.writeFileSync(FILE, JSON.stringify(db, null, 1));
module.exports = {
  DIR,
  all: () => db.reports,
  get: id => db.reports.find(r => r.id === id),
  nextId: () => 'HMR-' + (++db.seq),
  add(r) { db.reports.unshift(r); save(); },
  save,
  clear() { db = { seq: 100, reports: [] }; save(); }
};
