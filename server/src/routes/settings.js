// Settings, audit log, backups, school logo
const fs = require('fs');
const path = require('path');
const { load, save } = require('../db');
const { auth } = require('../middleware/auth');
const { log } = require('../lib/notify');
const { sch } = require('../lib/scope');
const { BK, backup } = require('../lib/backup');
const { assetPath, logoFile } = require('../lib/pdf');
const { saveFile } = require('../lib/files');

module.exports = app => {
    // Marks entry with locking and audit
    app.get('/api/settings', auth(), (req, res) => res.json(load().settings));

    app.post('/api/settings/lock', auth('admin', 'superadmin'), (req, res) => {
        const d = load();
        d.settings.marksLocked = !d.settings.marksLocked;
        log(d, req.user, d.settings.marksLocked ? 'Locked marks' : 'Unlocked marks');
        save(d);
        res.json(d.settings);
    });

    app.get('/api/audit', auth('admin', 'superadmin'), (req, res) => res.json(sch(req.user, load().audit).slice(0, 100)));

    // Settings: school profile, academic year, semesters, grading components, tie-break, structure
    app.put('/api/settings', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), b = req.body, keys = ['school', 'academicYear', 'semesters', 'semester', 'components', 'tieBreak', 'grades', 'sections', 'departments', 'subjects', 'responseDays', 'libraryCategories', 'attendanceMode', 'retention', 'permissionCategories'];
        if (b.components && b.components.reduce((a, c) => a + Number(c.weight), 0) !== 100)
            return res.status(400).json({ error: 'Component weights must add up to 100' });
        keys.forEach(k => {
            if (b[k] !== undefined)
                d.settings[k] = b[k];
        });
        log(d, req.user, 'Updated settings');
        save(d);
        res.json(d.settings);
    });

    app.get('/api/backups', auth('superadmin'), (req, res) => res.json(fs.readdirSync(BK).sort().reverse()));

    app.post('/api/backups', auth('superadmin'), (req, res) => {
        const f = backup();
        const d = load();
        log(d, req.user, 'Created backup ' + f);
        save(d);
        res.json({ file: f });
    });

    app.post('/api/backups/:f/restore', auth('superadmin'), (req, res) => {
        const f = path.join(BK, path.basename(req.params.f));
        if (!fs.existsSync(f))
            return res.status(404).json({ error: 'Backup not found' });
        const snap = JSON.parse(fs.readFileSync(f));
        backup();
        save(snap);
        const d = load();
        log(d, req.user, 'Restored backup ' + req.params.f);
        save(d);
        res.json({ ok: true });
    });

    // School logo: uploaded by the administrator, shown on the site, ID cards and report cards
    app.get('/api/logo', (req, res) => {
        const f = logoFile(load());
        if (!f)
            return res.status(404).end();
        res.set('Cache-Control', 'no-cache');
        res.sendFile(f);
    });

    app.post('/api/logo', auth('admin', 'superadmin'), (req, res) => {
        const d = load();
        let f;
        try {
            f = saveFile(req.body.logo, 'logo.png', ['image/png', 'image/jpeg']);
        }
        catch (e) {
            return res.status(400).json({ error: e.message });
        }
        if (d.settings.logo)
            fs.rm(assetPath(d.settings.logo), () => { });
        d.settings.logo = f;
        log(d, req.user, 'Uploaded the school logo');
        save(d);
        res.json({ ok: true });
    });

    app.delete('/api/logo', auth('admin', 'superadmin'), (req, res) => {
        const d = load();
        if (d.settings.logo)
            fs.rm(assetPath(d.settings.logo), () => { });
        delete d.settings.logo;
        log(d, req.user, 'Removed the school logo');
        save(d);
        res.json({ ok: true });
    });
};
