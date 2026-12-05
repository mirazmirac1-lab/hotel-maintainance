// Business layer: Factory pattern (M3 design). Creates the right kind of fault report.
class FaultReport {
  constructor(d) {
    Object.assign(this, d);
    this.status = 'Submitted';
    this.priority = this.defaultPriority();
    this.techCategory = this.requiredTechnicianCategory();
    this.techId = null;
    this.note = '';
    this.created = new Date().toISOString();
  }
}
class PlumbingFault extends FaultReport { defaultPriority() { return 'Medium'; } requiredTechnicianCategory() { return 'Plumbing'; } }
class ElectricalFault extends FaultReport { defaultPriority() { return 'Urgent'; } requiredTechnicianCategory() { return 'Electrical'; } }
class CarpentryFault extends FaultReport { defaultPriority() { return 'Low'; } requiredTechnicianCategory() { return 'Carpentry'; } }
class GeneralFault extends FaultReport { defaultPriority() { return 'Low'; } requiredTechnicianCategory() { return 'General'; } }

const TYPES = { Plumbing: PlumbingFault, Electrical: ElectricalFault, Carpentry: CarpentryFault, General: GeneralFault };

module.exports = {
  create(d) {
    const C = TYPES[d.category];
    if (!C) { const e = new Error('Choose a fault category.'); e.status = 400; throw e; }
    return new C(d);
  }
};
