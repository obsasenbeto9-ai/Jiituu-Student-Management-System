// Announcements, celebrations, parents, family links, consent
const { load, save } = require('../db');
const { auth } = require('../middleware/auth');
const { mine, nameOf, sch, today } = require('../lib/scope');
const { push } = require('../lib/realtime');
const { log, notify, notifyAdmins, parentsOf } = require('../lib/notify');
const { photoUrl } = require('../lib/files');
const { ranking } = require('../lib/grades');

module.exports = app => {
    app.get('/api/announcements', auth(), (req, res) => res.json(load().announcements));

    app.post('/api/announcements', auth('admin', 'superadmin'), (req, res) => {
        const d = load();
        if (!req.body.title)
            return res.status(400).json({ error: 'Title is required' });
        d.announcements.unshift({
            title: req.body.title, date: today()
        });
        push('*', '📢 ' + req.body.title);
        log(d, req.user, 'Announcement: ' + req.body.title);
        save(d);
        res.json({ ok: true });
    });

    // Parents and guardian links; consent for publication
    app.get('/api/parents', auth('admin', 'superadmin'), (req, res) => {
        const d = load();
        res.json(sch(req.user, d.users).filter(u => u.role === 'parent').map(u => ({
            name: u.name, username: u.username, children: (u.children || []).map(id => ({
                id, name: nameOf(d, id)
            }))
        })));
    });

    app.post('/api/parents/link', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), p = d.users.find(u => u.username === req.body.username && u.role === 'parent'), s = sch(req.user, d.students).find(x => x.id === req.body.studentId);
        if (!p || !s)
            return res.status(404).json({ error: 'Parent or student not found' });
        p.children = [...new Set([...(p.children || []), s.id])];
        log(d, req.user, `Linked ${p.username} to ${s.name}`);
        save(d);
        res.json({ ok: true });
    });

    app.post('/api/consent/:id', auth('parent', 'admin', 'superadmin'), (req, res) => {
        const d = load(), s = d.students.find(x => x.id === req.params.id);
        if (!s || !mine(req.user, s.id))
            return res.status(403).json({ error: 'Not allowed' });
        s.consent = !!req.body.consent;
        log(d, req.user, `Consent for ${s.name}: ${s.consent ? 'given' : 'withdrawn'}`);
        save(d);
        res.json({ ok: true });
    });

    // Celebrations: admin creates, approves, then it is published and kept as history
    app.get('/api/celebrations', auth(), (req, res) => {
        const d = load(), u = req.user;
        res.json(sch(u, d.celebrations).filter(c => c.approved || ['admin', 'superadmin'].includes(u.role)).map(c => ({
            ...c, top: c.top.map(t => ({
                ...t, photo: photoUrl(d, t.id)
            }))
        })));
    });

    app.post('/api/celebrations', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), year = req.body.kind === 'Student of the Year', top = ranking(d, sch(req.user, d.students), year).filter(x => x.consent).slice(0, year ? 1 : 3);
        const c = {
            id: Date.now(), schoolId: req.user.schoolId || 'S1', kind: req.body.kind, period: year ? d.settings.academicYear : d.settings.semester + ' ' + d.settings.academicYear, top, approved: false, date: today()
        };
        d.celebrations.unshift(c);
        log(d, req.user, 'Prepared celebration: ' + c.kind);
        save(d);
        res.json(c);
    });

    app.post('/api/celebrations/:id/approve', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), c = d.celebrations.find(x => x.id == req.params.id);
        if (!c)
            return res.status(404).json({ error: 'Not found' });
        c.approved = true;
        c.top.forEach(t => {
            notify(d, t.id, `Congratulations! ${c.kind}, rank ${t.rank}`);
            parentsOf(d, t.id).forEach(p => notify(d, p, `${t.name}: ${c.kind}, rank ${t.rank}`));
        });
        log(d, req.user, 'Published celebration: ' + c.kind);
        save(d);
        res.json(c);
    });

    // Family: a student sees the linked parents/guardians, a parent sees the linked children and can ask the school to link another child
    app.get('/api/family', auth('student', 'parent'), (req, res) => {
        const d = load(), u = req.user, pend = d.requests.filter(r => r.kind === 'Parent link' && r.by === u.username && ['Pending', 'Under Review'].includes(r.status)).map(r => ({
            id: r.linkTo, status: r.status
        }));
        const kid = id => {
            const s = d.students.find(x => x.id === id);
            return s && {
                id: s.id, name: s.name, grade: s.grade, section: s.section, status: s.status, photo: !!s.photo
            };
        };
        if (u.role === 'student')
            return res.json({
                role: 'student', parents: d.users.filter(x => x.role === 'parent' && (x.children || []).includes(u.studentId)).map(x => ({
                    name: x.name, email: x.email || '', phone: x.phone || ''
                }))
            });
        const me = d.users.find(x => x.username === u.username) || {};
        res.json({
            role: 'parent', children: (me.children || []).map(kid).filter(Boolean), pending: pend
        });
    });

    app.post('/api/family/link', auth('parent'), (req, res) => {
        const d = load(), id = String(req.body.studentId || '').trim().toUpperCase(), s = sch(req.user, d.students).find(x => x.id.toUpperCase() === id), me = d.users.find(x => x.username === req.user.username);
        if (!s)
            return res.status(404).json({ error: 'No student with this ID number in your school' });
        if ((me.children || []).includes(s.id))
            return res.status(400).json({ error: 'This student is already linked to you' });
        if (d.requests.some(r => r.kind === 'Parent link' && r.by === me.username && r.linkTo === s.id && ['Pending', 'Under Review'].includes(r.status)))
            return res.status(400).json({ error: 'You already asked to link this student' });
        const r = {
            id: Date.now(), schoolId: s.schoolId, by: me.username, name: me.name, kind: 'Parent link', type: `Link parent ${me.name} to student ${s.name} (${s.id})`, note: '', linkTo: s.id, status: 'Pending', date: today()
        };
        d.requests.unshift(r);
        notifyAdmins(d, r.schoolId, `${me.name} asks to be linked to ${s.name} (${s.id})`);
        save(d);
        res.json({ ok: true });
    });
};
