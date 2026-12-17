// Document verification, services requests, notifications, files, live stream
const crypto = require('crypto');
const path = require('path');
const { load, save } = require('../db');
const { auth } = require('../middleware/auth');
const { sch, today } = require('../lib/scope');
const { PRIV, saveFile } = require('../lib/files');
const { log, notify, notifyAdmins } = require('../lib/notify');
const { hm } = require('../lib/security');
const { streams } = require('../lib/realtime');

module.exports = app => {
    app.get('/api/verify/:qr', auth('admin', 'superadmin', 'teacher'), (req, res) => {
        const s = load().students.find(x => x.qr === req.params.qr && x.status === 'Active');
        res.json(s ? {
            valid: true, name: s.name, grade: s.grade, school: (load().schools.find(x => x.id === s.schoolId) || {}).name, photo: !!s.photo, id: s.id
        } : { valid: false });
    });

    // Document verification and general services
    app.get('/api/requests', auth(), (req, res) => {
        const d = load(), u = req.user;
        res.json(['admin', 'superadmin'].includes(u.role) ? sch(u, d.requests) : d.requests.filter(r => r.by === u.username));
    });

    app.post('/api/requests', auth('student', 'parent'), (req, res) => {
        const d = load(), { kind, type, note } = req.body;
        if (!type)
            return res.status(400).json({ error: 'Please name the document or service' });
        let file = null;
        try {
            if (req.body.file)
                file = saveFile(req.body.file, req.body.fileName, ['application/pdf', 'image/png', 'image/jpeg']);
        }
        catch (e) {
            return res.status(400).json({ error: e.message });
        }
        const r = {
            id: Date.now(), schoolId: req.user.schoolId || 'S1', by: req.user.username, name: req.user.name, kind, type, note, file, status: kind === 'Document verification' ? 'Submitted' : 'Pending', date: today()
        };
        d.requests.unshift(r);
        notifyAdmins(d, r.schoolId, `New ${r.kind} request from ${r.name}`);
        save(d);
        res.json(r);
    });

    app.patch('/api/requests/:id', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), r = d.requests.find(x => x.id == req.params.id);
        if (!r)
            return res.status(404).json({ error: 'Not found' });
        if (r.kind === 'Student registration' && req.body.status === 'Verified' && !r.studentId) {
            const [g, sec] = String(r.note || '').split(/[ ,/]+/).filter(Boolean);
            const st = {
                schoolId: r.schoolId, id: 'JT-' + (1000 + d.students.length + 1), name: r.type, grade: g || '1', section: (sec || 'A').toUpperCase(), status: 'Active', qr: crypto.randomBytes(8).toString('hex'), marks: [], consent: true
            };
            d.students.push(st);
            r.studentId = st.id;
            const par = d.users.find(x => x.username === r.by && x.role === 'parent');
            if (par)
                par.children = [...(par.children || []), st.id];
        }
        if (r.kind === 'Parent link' && req.body.status === 'Verified' && r.linkTo) {
            const par = d.users.find(x => x.username === r.by && x.role === 'parent');
            if (par)
                par.children = [...new Set([...(par.children || []), r.linkTo])];
        }
        r.status = req.body.status;
        r.reason = req.body.reason || '';
        notify(d, r.by, `${r.type}: ${r.status}${r.reason ? ' — ' + r.reason : ''}`);
        log(d, req.user, `${r.status} request ${r.type}`);
        save(d);
        res.json(r);
    });

    app.get('/api/notifications', auth(), (req, res) => res.json(load().notifications.filter(n => n.to === req.user.username || n.to === req.user.studentId).slice(0, 50)));

    const canOpen = (d, u, f) => {
        const r = d.requests.find(x => x.file === f) || d.permissions.find(x => x.file === f);
        return r && (r.by === u.username || (u.role === 'parent' && u.children.includes(r.by)) || u.role === 'superadmin' || (u.role === 'admin' && u.schoolId === r.schoolId));
    };

    app.get('/api/filelink/:f', auth(), (req, res) => {
        const f = path.basename(req.params.f);
        if (!canOpen(load(), req.user, f))
            return res.status(403).json({ error: 'Not allowed' });
        const exp = Date.now() + 10 * 60e3;
        res.json({ url: `/api/files/${f}?exp=${exp}&sig=${hm(f + exp)}` });
    });

     // link works for 10 minutes only
    app.get('/api/files/:f', (req, res) => {
        const f = path.basename(req.params.f);
        if (!(req.query.exp > Date.now() && hm(f + req.query.exp) === req.query.sig))
            return res.status(403).json({ error: 'Link expired. Open the file again from the app.' });
        res.sendFile(path.join(PRIV, f));
    });

    app.get('/api/stream', auth(), (req, res) => {
        res.set({
            'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive'
        });
        res.flushHeaders();
        const c = {
            res, u: req.user
        };
        streams.add(c);
        req.on('close', () => streams.delete(c));
    });

    app.post('/api/requests/:id/resubmit', auth('student', 'parent'), (req, res) => {
            const d = load(), r = d.requests.find(x => x.id == req.params.id && x.by === req.user.username);
            if (!r || r.status !== 'Resubmission Required')
                return res.status(400).json({ error: 'This request is not waiting for a new document' });
            try {
                r.file = saveFile(req.body.file, req.body.fileName, ['application/pdf', 'image/png', 'image/jpeg']);
            }
            catch (e) {
                return res.status(400).json({ error: e.message });
            }
            (r.history ||= []).push({
                at: today(), reason: r.reason
            });
            r.status = 'Submitted';
            r.reason = '';
            if (req.body.note)
                r.note = req.body.note;
            notifyAdmins(d, r.schoolId, `${r.name} resubmitted: ${r.type}`);
            save(d);
            res.json(r);
        });
};
