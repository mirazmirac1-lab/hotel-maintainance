// Business layer: all rules live here (validation, status order, technician matching).
const Factory = require('../factories/FaultReportFactory');
const Repo = require('../repositories/ReportRepository');
const Notify = require('./NotificationService');

const TECHS = [
  { id: 1, name: 'Juma', cat: 'Plumbing' }, { id: 2, name: 'Asha', cat: 'Electrical' },
  { id: 3, name: 'Baraka', cat: 'Carpentry' }, { id: 4, name: 'Salma', cat: 'General' }
];
const error = (m, s = 400) => { const e = new Error(m); e.status = s; return e; };
const find = id => Repo.get(id) || (() => { throw error('Report not found.', 404); })();

module.exports = {
  TECHS, error,
  submit(body, file) {                                   // UC2 Report fault
    const d = { category: (body.category || '').trim(), description: (body.description || '').trim(),
                block: (body.block || '').trim(), room: (body.room || '').trim() };
    if (!d.category) throw error('Choose a fault category.');
    if (d.description.length < 5) throw error('Describe the fault in at least 5 characters.');
    if (!d.block || !d.room) throw error('Enter your block and room.');
    if (!file) throw error('Attach a photo of the fault.');
    if (!/^image\//.test(file.mimetype)) throw error('The file must be a photo (JPG or PNG).');
    const r = Factory.create(d);
    r.id = Repo.nextId();
    r.photo = { name: file.originalname, sizeKB: Math.round(file.size / 1024), url: '/uploads/' + file.filename };
    Repo.add(r);
    Notify.send('Warden', 'New ' + r.category.toLowerCase() + ' report ' + r.id + ' from ' + r.block + ' room ' + r.room);
    return r;
  },
  cancel(id) {                                           // UC4 Cancel report
    const r = find(id);
    if (r.status !== 'Submitted') throw error('Only a report that is not yet assigned can be cancelled.');
    r.status = 'Cancelled'; Repo.save(); return r;
  },
  assign(id, techId, priority) {                         // UC7 Assign technician (+ UC8 priority)
    const r = find(id), t = TECHS.find(x => x.id === Number(techId));
    if (r.status !== 'Submitted') throw error('This report is no longer waiting for assignment.');
    if (!t) throw error('Choose a technician.');
    if (t.cat !== r.techCategory) throw error('This technician does not match the fault category.');
    if (!['Low', 'Medium', 'Urgent'].includes(priority)) throw error('Choose a priority.');
    r.techId = t.id; r.priority = priority; r.status = 'Assigned'; Repo.save();
    Notify.send('Resident', 'Report ' + id + ' assigned to ' + t.name);
    Notify.send('Technician ' + t.name, 'New job ' + id);
    return r;
  },
  update(id, status, note) {                             // UC11 Update job status
    const r = find(id), from = { 'In progress': 'Assigned', 'Completed': 'In progress' };
    if (r.status !== from[status]) throw error('A job must be In progress before it can be Completed.');
    r.status = status; if (note) r.note = String(note).trim(); Repo.save();
    Notify.send('Resident', 'Report ' + id + ' is now ' + status);
    return r;
  }
};
