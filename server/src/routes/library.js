// Digital library
const fs = require('fs');
const path = require('path');
const { ROOT } = require('../config');
const { load, save } = require('../db');
const { auth } = require('../middleware/auth');
const { mySchools } = require('../lib/scope');
const { checkContent } = require('../lib/files');
const { log } = require('../lib/notify');

module.exports = app => {
    app.get('/api/library', auth(), (req, res) => {
        const d = load(), u = req.user, ms = mySchools(d, u), staff = ['admin', 'superadmin', 'librarian'].includes(u.role);
        res.json(d.library.filter(b => !ms || b.schoolId === '*' || ms.includes(b.schoolId)).filter(b => staff || b.status === 'Published'));
    });

    const libSchool = (d, req) => {
        const ms = mySchools(d, req.user), w = req.body.schoolId;
        return !ms ? (w || '*') : ms.includes(w) ? w : ms[0];
    };

    const owns = (d, u, b) => {
        const ms = mySchools(d, u);
        return !ms || ms.includes(b.schoolId);
    };

    app.post('/api/library', auth('admin', 'superadmin', 'librarian'), (req, res) => {
        const d = load(), { title, author, category, description, file, fileName, downloadAllowed } = req.body;
        if (!title)
            return res.status(400).json({ error: 'Title is required' });
        let fileUrl = null;
        if (file) { // validate type and size before saving
            const m = /^data:application\/pdf;base64,(.+)$/.exec(file);
            if (!m)
                return res.status(400).json({ error: 'Only PDF files are allowed' });
            const buf = Buffer.from(m[1], 'base64');
            if (buf.length > 20e6)
                return res.status(400).json({ error: 'File is larger than 20 MB' });
            try {
                checkContent(buf, 'application/pdf');
            }
            catch (e) {
                return res.status(400).json({ error: e.message });
            }
            const name = Date.now() + '-' + String(fileName || 'book.pdf').replace(/[^\w.-]/g, '_');
            fs.writeFileSync(path.join(ROOT, 'uploads', name), buf);
            fileUrl = '/files/' + name;
        }
        const b = {
            schoolId: libSchool(d, req), id: Date.now(), title, author, category, description, fileUrl, downloadAllowed: downloadAllowed !== false, status: req.body.publish === false ? 'Draft' : 'Published', cover: (() => {
                const m = /^data:image\/(png|jpeg);base64,(.+)$/.exec(req.body.cover || '');
                if (!m)
                    return null;
                const buf = Buffer.from(m[2], 'base64');
                if (buf.length > 2e6)
                    return null;
                const n = 'cover-' + Date.now() + '.' + (m[1] === 'png' ? 'png' : 'jpg');
                fs.writeFileSync(path.join(ROOT, 'uploads', n), buf);
                return '/files/' + n;
            })(), uploadedBy: req.user.name, date: new Date().toISOString().slice(0, 10)
        };
        d.library.unshift(b);
        save(d);
        res.json(b);
    });

    // Library download statistics
    app.get('/api/library/:id/file', auth(), (req, res) => {
        const d = load(), b = d.library.find(x => x.id == req.params.id);
        if (!b || !b.fileUrl || (b.status !== 'Published' && !['admin', 'superadmin', 'librarian'].includes(req.user.role)))
            return res.status(404).json({ error: 'Not found' });
        if (req.query.download) {
            if (!b.downloadAllowed)
                return res.status(403).json({ error: 'Download is not allowed for this resource' });
            b.downloads = (b.downloads || 0) + 1;
            save(d);
        }
        res.redirect(b.fileUrl);
    });

     // weekly automatic reminders
    // Library management: publish/unpublish, edit, delete
    const libAuth = auth('admin', 'superadmin', 'librarian');

    app.patch('/api/library/:id', libAuth, (req, res) => {
        const d = load(), b = d.library.find(x => x.id == req.params.id);
        if (!b || !owns(d, req.user, b))
            return res.status(404).json({ error: 'Not found' });
        ['title', 'author', 'category', 'description'].forEach(k => {
            if (req.body[k])
                b[k] = req.body[k];
        });
        if (['Draft', 'Published', 'Unpublished'].includes(req.body.status))
            b.status = req.body.status;
        log(d, req.user, `Library: ${b.title} → ${b.status}`);
        save(d);
        res.json(b);
    });

    app.delete('/api/library/:id', libAuth, (req, res) => {
        const d = load(), b = d.library.find(x => x.id == req.params.id);
        if (!b || !owns(d, req.user, b))
            return res.status(404).json({ error: 'Not found' });
        d.library = d.library.filter(x => x !== b);
        log(d, req.user, 'Library: deleted ' + b.title);
        save(d);
        res.json({ ok: true });
    });
};
