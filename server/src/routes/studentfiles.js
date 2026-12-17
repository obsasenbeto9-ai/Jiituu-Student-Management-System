// Student files (scanned papers) and the family view
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { load, save } = require('../db');
const { sch } = require('../lib/scope');
const { auth } = require('../middleware/auth');
const { PRIV, saveFile } = require('../lib/files');
const { log, notify } = require('../lib/notify');
const { hm } = require('../lib/security');

module.exports = app => {
    // ---- Student files: scanned papers of each student (birth certificate, transfer papers, health record ...) kept privately, replacing paper folders ----
    const DOC_TYPES = ['birth', 'transfer', 'previous_report', 'health', 'guardian_id', 'other'];

    const stuOf = (req, d) => sch(req.user, d.students).find(x => x.id === req.params.id);

    const docView = ({ file, ...x }) => x;

    app.get('/api/studentfiles', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), all = d.studentFiles || [];
        res.json(sch(req.user, d.students).map(s => {
            const mine = all.filter(f => f.studentId === s.id), types = {};
            mine.forEach(f => {
                types[f.type] = (types[f.type] || 0) + 1;
            });
            return {
                id: s.id, name: s.name, grade: s.grade, section: s.section, status: s.status, types, total: mine.length
            };
        }));
    });

    app.get('/api/studentfiles/:id', auth('admin', 'superadmin'), (req, res) => {
        const d = load();
        if (!stuOf(req, d))
            return res.status(404).json({ error: 'Not found' });
        res.json((d.studentFiles || []).filter(f => f.studentId === req.params.id).map(docView).sort((a, b) => b.date.localeCompare(a.date)));
    });

    app.post('/api/studentfiles/:id', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), st = stuOf(req, d);
        if (!st)
            return res.status(404).json({ error: 'Not found' });
        if (!DOC_TYPES.includes(req.body.type))
            return res.status(400).json({ error: 'Choose the kind of document' });
        d.studentFiles ||= [];
        if (d.studentFiles.filter(f => f.studentId === st.id).length >= 30)
            return res.status(400).json({ error: 'This student already has 30 files' });
        const mime = (/^data:([\w/+.-]+);/.exec(req.body.file || '') || [])[1];
        let file;
        try {
            file = saveFile(req.body.file, 'doc-' + st.id + '-' + (req.body.fileName || 'file'), ['application/pdf', 'image/png', 'image/jpeg']);
        }
        catch (e) {
            return res.status(400).json({ error: e.message });
        }
        const rec = {
            id: crypto.randomBytes(6).toString('hex'), studentId: st.id, type: req.body.type, name: String(req.body.fileName || 'file').slice(0, 120), note: String(req.body.note || '').slice(0, 200), family: !!req.body.family, mime, size: fs.statSync(path.join(PRIV, file)).size, file, date: new Date().toISOString(), by: req.user.name
        };
        d.studentFiles.push(rec);
        log(d, req.user, `Added ${rec.type} file for ${st.name}`);
        if (rec.family)
            notify(d, st.id, 'A new document was added to your school file: ' + rec.name);
        save(d);
        res.json(docView(rec));
    });

    // Share a file with the student and parents, or hide it again (hidden by default: health papers and the like stay with the school)
    app.patch('/api/studentfiles/:id/:docId', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), st = stuOf(req, d), f = st && (d.studentFiles || []).find(x => x.id === req.params.docId && x.studentId === st.id);
        if (!f)
            return res.status(404).json({ error: 'Not found' });
        f.family = !!req.body.family;
        log(d, req.user, `${f.family ? 'Shared' : 'Hid'} ${f.type} file of ${st.name} ${f.family ? 'with' : 'from'} the family`);
        if (f.family)
            notify(d, st.id, 'A new document was added to your school file: ' + f.name);
        save(d);
        res.json(docView(f));
    });

    app.get('/api/studentfiles/:id/:docId/link', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), f = stuOf(req, d) && (d.studentFiles || []).find(x => x.id === req.params.docId && x.studentId === req.params.id);
        if (!f)
            return res.status(404).json({ error: 'Not found' });
        const exp = Date.now() + 5 * 60e3;
        res.json({ url: `/api/studentfile/${f.studentId}/${f.id}?exp=${exp}&sig=${hm('studentfile' + f.id + exp)}` });
    });

    // A student sees the files shared with them; a parent sees the shared files of each linked child (read only)
    const ownIds = u => u.role === 'student' ? [u.studentId] : (u.children || []);

    app.get('/api/myfiles', auth('student', 'parent'), (req, res) => {
        const d = load(), all = d.studentFiles || [];
        res.json(ownIds(req.user).map(id => d.students.find(x => x.id === id)).filter(Boolean).map(st => ({
            id: st.id, name: st.name, files: all.filter(f => f.studentId === st.id && f.family).map(docView).sort((a, b) => b.date.localeCompare(a.date))
        })));
    });

    app.get('/api/myfiles/:id/:docId/link', auth('student', 'parent'), (req, res) => {
        const f = ownIds(req.user).includes(req.params.id) && (load().studentFiles || []).find(x => x.id === req.params.docId && x.studentId === req.params.id && x.family);
        if (!f)
            return res.status(404).json({ error: 'Not found' });
        const exp = Date.now() + 5 * 60e3;
        res.json({ url: `/api/studentfile/${f.studentId}/${f.id}?exp=${exp}&sig=${hm('studentfile' + f.id + exp)}` });
    });

    app.get('/api/studentfile/:id/:docId', (req, res) => {
        const f = (load().studentFiles || []).find(x => x.id === req.params.docId && x.studentId === req.params.id);
        if (!f || !(req.query.exp > Date.now() && hm('studentfile' + f.id + req.query.exp) === req.query.sig))
            return res.status(403).end();
        res.setHeader('Content-Type', f.mime);
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Content-Disposition', `inline; filename="${f.name.replace(/[^\w.-]/g, '_')}"`);
        res.sendFile(path.join(PRIV, f.file));
    });

    app.delete('/api/studentfiles/:id/:docId', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), st = stuOf(req, d), f = st && (d.studentFiles || []).find(x => x.id === req.params.docId && x.studentId === st.id);
        if (!f)
            return res.status(404).json({ error: 'Not found' });
        d.studentFiles = d.studentFiles.filter(x => x !== f);
        fs.rm(path.join(PRIV, f.file), () => { });
        log(d, req.user, `Removed ${f.type} file of ${st.name}`);
        save(d);
        res.json({ ok: true });
    });
};
