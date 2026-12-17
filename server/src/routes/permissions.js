// Permission slips (absence, early leave ...)
const { load, save } = require('../db');
const { auth } = require('../middleware/auth');
const { sch } = require('../lib/scope');
const { saveFile } = require('../lib/files');
const { log, notify, notifyAdmins } = require('../lib/notify');

module.exports = app => {
    app.get('/api/permissions', auth(), (req, res) => {
        const d = load(), u = req.user;
        const lim = Date.now() - d.settings.responseDays * 864e5;
        res.json((['admin', 'superadmin'].includes(u.role) ? sch(u, d.permissions) : d.permissions.filter(p => p.by === u.username)).map(p => ({
            ...p, overdue: ['Pending', 'Under Review'].includes(p.status) && new Date(p.date) < lim
        })));
    });

    app.post('/api/permissions', auth('student', 'parent'), (req, res) => {
        const d = load(), { category, details } = req.body;
        if (!details)
            return res.status(400).json({ error: 'Please describe your request' });
        const p = {
            schoolId: req.user.schoolId, id: Date.now(), by: req.user.username, name: req.user.name, category, details, status: 'Pending', date: new Date().toISOString().slice(0, 10)
        };
        try {
            if (req.body.file)
                p.file = saveFile(req.body.file, req.body.fileName, ['application/pdf', 'image/png', 'image/jpeg']);
        }
        catch (e) {
            return res.status(400).json({ error: e.message });
        }
        d.permissions.unshift(p);
        notifyAdmins(d, p.schoolId, `New ${p.category} permission from ${p.name}`);
        save(d);
        res.json(p);
    });

    app.patch('/api/permissions/:id', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), p = d.permissions.find(x => x.id == req.params.id);
        if (!p)
            return res.status(404).json({ error: 'Not found' });
        p.status = req.body.status;
        if (req.body.comment)
            p.comment = req.body.comment;
        if (p.status === 'Approved' && ['Absence', 'Medical'].includes(p.category)) {
            const sid = p.by.startsWith('JT-') ? p.by : (d.users.find(x => x.username === p.by)?.children || [])[0];
            if (sid) {
                d.attendance = d.attendance.filter(a => !(a.studentId === sid && a.date === p.date));
                d.attendance.push({
                    studentId: sid, date: p.date, status: 'Excused'
                });
            }
        }
        notify(d, p.by, 'Your ' + p.category + ' permission was ' + p.status.toLowerCase());
        log(d, req.user, p.status + ' permission #' + p.id);
        save(d);
        res.json(p);
    });
};
