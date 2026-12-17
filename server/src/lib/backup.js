// Daily backups and data retention
const fs = require('fs');
const path = require('path');
const { ROOT } = require('../config');
const { load, save } = require('../db');

// Automatic daily backups (kept 14 days) and restore by Super Admin
const BK = path.join(ROOT, 'backups');

fs.mkdirSync(BK, { recursive: true });

const backup = () => {
    const f = 'data-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.json';
    fs.writeFileSync(path.join(BK, f), JSON.stringify(load()));
    fs.readdirSync(BK).sort().reverse().slice(14).forEach(x => fs.unlinkSync(path.join(BK, x)));
    return f;
};

backup();

setInterval(backup, 24 * 3600e3);

const purge = () => {
    const d = load(), c = d.settings.retention, cut = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10); // data retention
    d.audit = d.audit.filter(a => a.at.slice(0, 10) >= cut(c.audit));
    d.notifications = d.notifications.filter(n => n.date >= cut(c.notifications));
    save(d);
};

purge();

setInterval(purge, 24 * 3600e3);

module.exports = { BK, backup };
