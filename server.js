// Presentation layer (API): routes only call the business layer.
const express = require('express'), multer = require('multer'), path = require('path'), fs = require('fs');
const Repo = require('./src/repositories/ReportRepository');
const Service = require('./src/services/ReportService');
const Notify = require('./src/services/NotificationService');

const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(Repo.DIR, 'uploads'),
    filename: (q, f, cb) => cb(null, Date.now() + '-' + Math.round(Math.random() * 1e6) + path.extname(f.originalname).toLowerCase().replace(/[^.a-z0-9]/g, ''))
  }),
  limits: { fileSize: 5 * 1024 * 1024 }
});

const app = express();
app.use(express.json());
app.use('/uploads', express.static(path.join(Repo.DIR, 'uploads')));
app.use(express.static(path.join(__dirname, 'public')));

const wrap = fn => (req, res, next) => { try { res.json(fn(req)); } catch (e) { next(e); } };
app.get('/health', (q, s) => s.json({ ok: true }));
app.get('/api/techs', wrap(() => Service.TECHS));
app.get('/api/reports', wrap(() => Repo.all()));
app.get('/api/notifications', wrap(() => Notify.log));
app.post('/api/reports', (req, res, next) => upload.single('photo')(req, res, err => {
  if (err) return next(err.code === 'LIMIT_FILE_SIZE' ? Service.error('The photo is larger than 5 MB. Choose a smaller photo.') : err);
  try { res.status(201).json(Service.submit(req.body, req.file)); }
  catch (e) { if (req.file) fs.unlink(req.file.path, () => {}); next(e); }
}));
app.post('/api/reports/:id/cancel', wrap(r => Service.cancel(r.params.id)));
app.post('/api/reports/:id/assign', wrap(r => Service.assign(r.params.id, r.body.techId, r.body.priority)));
app.post('/api/reports/:id/status', wrap(r => Service.update(r.params.id, r.body.status, r.body.note)));
app.post('/api/reset', wrap(() => { Repo.clear(); Notify.log.length = 0; return { ok: true }; }));
app.use((err, q, res, n) => res.status(err.status || 500).json({ error: err.status ? err.message : 'Server error. Try again.' }));

app.listen(process.env.PORT || 3000, '0.0.0.0', () => console.log('Hostel maintenance prototype running'));
