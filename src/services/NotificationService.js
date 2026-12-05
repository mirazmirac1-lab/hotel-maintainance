// Business layer: simulated notifications (UC12). A real SMS or email gateway would replace send().
const log = [];
module.exports = { log, send(to, text) { log.unshift(to + ': ' + text); if (log.length > 8) log.pop(); } };
