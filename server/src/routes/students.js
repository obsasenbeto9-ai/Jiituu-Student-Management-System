// Students: list, add, edit, photo, bulk import, ID card, conduct, incomplete (INC)
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { load, save } = require('../db');
const { auth } = require('../middleware/auth');
const { attClasses, mine, myClasses, sch, today } = require('../lib/scope');
const { avg, ranking } = require('../lib/grades');
const { log, notify, notifyAdmins, parentsOf } = require('../lib/notify');
const { PRIV, photoUrl, saveFile } = require('../lib/files');
const { hm } = require('../lib/security');
const { assetPath, idCardPdf, semInfo0 } = require('../lib/pdf');

module.exports = app => {
    app.get('/api/students', auth(), (req, res) => {
        const d = load(), u = req.user;
        let list = sch(u, d.students);
        if (u.role === 'student')
            list = list.filter(s => s.id === u.studentId);
        if (u.role === 'teacher') {
            const c = req.query.for === 'attendance' ? attClasses(d, u) : myClasses(d, u).map(a => a.cls);
            if (c)
                list = list.filter(s => c.includes(s.grade + s.section));
        }
        if (req.query.for === 'attendance')
            return res.json(list.map(s => ({
                id: s.id, name: s.name, grade: s.grade, section: s.section
            }))); // no marks exposed
        if (u.role === 'parent')
            list = list.filter(s => u.children.includes(s.id));
        res.json(list.map(s => ({
            ...s, average: avg(s)
        })));
    });

    app.post('/api/students', auth('superadmin', 'admin'), (req, res) => {
        const d = load(), { name, grade, section } = req.body;
        if (!name || !grade)
            return res.status(400).json({ error: 'Name and grade are required' });
        const s = {
            schoolId: req.user.schoolId || req.body.schoolId || 'S1', id: 'JT-' + (1000 + d.students.length + 1), name, grade, section: section || 'A', status: 'Active',
            qr: crypto.randomBytes(8).toString('hex'), marks: []
        };
        d.students.push(s);
        log(d, req.user, 'Registered student ' + s.name);
        save(d);
        res.json(s);
    });

     // short-lived signed link
    app.get('/api/top3', auth(), (req, res) => {
        const d = load();
        res.json(ranking(d, sch(req.user, d.students).filter(s => (!req.query.grade || s.grade === req.query.grade) && (!req.query.section || s.section === req.query.section))).filter(x => x.consent).slice(0, 3).map(x => ({
            ...x, photo: photoUrl(d, x.id)
        })));
    });

    // Bulk import from Excel (rows parsed in the browser)
    app.post('/api/students/bulk', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), rows = (req.body.rows || []).filter(r => r.name && r.grade);
        let n = 0;
        rows.forEach(r => {
            d.students.push({
                schoolId: req.user.schoolId || 'S1', id: 'JT-' + (1000 + d.students.length + 1), name: String(r.name), grade: String(r.grade),
                section: String(r.section || 'A'), status: 'Active', qr: crypto.randomBytes(8).toString('hex'), marks: []
            });
            n++;
        });
        log(d, req.user, 'Imported ' + n + ' students from Excel');
        save(d);
        res.json({
            imported: n, skipped: (req.body.rows || []).length - n
        });
    });

    // Edit student, status, photo, ID reissue
    app.patch('/api/students/:id', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), s = sch(req.user, d.students).find(x => x.id === req.params.id);
        if (!s)
            return res.status(404).json({ error: 'Not found' });
        ['name', 'grade', 'section'].forEach(k => {
            if (req.body[k])
                s[k] = req.body[k];
        });
        if (['Pending', 'Active', 'Transferred', 'Graduated', 'Suspended'].includes(req.body.status)) {
            const was = s.status;
            s.status = req.body.status; // non-active IDs verify as invalid
            if (was === 'Pending' && s.status === 'Active')
                notify(d, s.id, 'Your registration is approved. Sign in with your ID number (' + s.id + ') and upload your photo to get your ID card.');
        }
        try {
            if (req.body.photo)
                s.photo = saveFile(req.body.photo, s.id + '.jpg', ['image/png', 'image/jpeg']);
        }
        catch (e) {
            return res.status(400).json({ error: e.message });
        }
        log(d, req.user, `Updated student ${s.name} (${s.status})`);
        save(d);
        res.json(s);
    });

    app.post('/api/students/:id/reissue', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), s = sch(req.user, d.students).find(x => x.id === req.params.id);
        if (!s)
            return res.status(404).json({ error: 'Not found' });
        s.qr = crypto.randomBytes(8).toString('hex');
        log(d, req.user, `Reissued ID card for ${s.name} (old QR revoked)`);
        save(d);
        res.json({ ok: true });
    });

    app.get('/api/photolink/:id', auth(), (req, res) => {
        const d = load(), s = sch(req.user, d.students).find(x => x.id === req.params.id);
        if (!s || !s.photo || !mine(req.user, s.id))
            return res.status(404).json({ error: 'No photo' });
        const exp = Date.now() + 10 * 60e3;
        res.json({ url: `/api/photo/${s.id}?exp=${exp}&sig=${hm('photo' + s.id + exp)}` });
    });

    app.get('/api/photo/:id', (req, res) => {
        const s = load().students.find(x => x.id === req.params.id);
        if (!s || !s.photo || !(req.query.exp > Date.now() && hm('photo' + s.id + req.query.exp) === req.query.sig))
            return res.status(403).end();
        res.sendFile(path.join(PRIV, s.photo));
    });

    // A student signs in with the ID number, then uploads a photo and receives the ID card as a PDF
    app.post('/api/my/photo', auth('student'), async (req, res) => {
        const d = load(), s = d.students.find(x => x.id === req.user.studentId);
        if (!s)
            return res.status(404).json({ error: 'Student not found' });
        if (s.status !== 'Active')
            return res.status(403).json({ error: 'Your registration must be approved (Active) before you can upload a photo' });
        let f;
        try {
            f = saveFile(req.body.photo, s.id + '.jpg', ['image/png', 'image/jpeg']);
        }
        catch (e) {
            return res.status(400).json({ error: e.message });
        }
        if (s.photo && s.photo !== f)
            fs.rm(assetPath(s.photo), () => { });
        s.photo = f;
        s.photoBy = 'student';
        log(d, req.user, `Uploaded own photo (${s.id})`);
        notifyAdmins(d, s.schoolId, `${s.name} (${s.id}) uploaded a photo`);
        save(d);
        try {
            const pdf = await idCardPdf(d, s);
            res.json({
                ok: true, pdf: pdf.toString('base64')
            });
        }
        catch (e) {
            res.json({
                ok: true, pdf: null, error: e.message
            });
        }
    });

    app.get('/api/students/:id/idcard.pdf', auth(), async (req, res) => {
        const d = load(), s = sch(req.user, d.students).find(x => x.id === req.params.id);
        if (!s || !mine(req.user, s.id))
            return res.status(404).json({ error: 'Not found' });
        if (s.status !== 'Active')
            return res.status(403).json({ error: 'The student is not active' });
        if (!s.photo || !fs.existsSync(assetPath(s.photo)))
            return res.status(400).json({ error: 'Upload the student photo first' });
        try {
            res.set({
                'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="id-card-${s.id}.pdf"`
            });
            res.send(await idCardPdf(d, s));
        }
        catch (e) {
            res.status(500).json({ error: 'Could not create the ID card: ' + e.message });
        }
    });

    // Conduct and absent days for one semester (blank absent = counted from attendance)
    app.put('/api/students/:id/conduct', auth('admin', 'superadmin', 'teacher'), (req, res) => {
        const d = load(), s = sch(req.user, d.students).find(x => x.id === req.params.id), c = d.settings, { semester, conduct, absent } = req.body;
        if (!s)
            return res.status(404).json({ error: 'Not found' });
        if (!c.semesters.includes(semester))
            return res.status(400).json({ error: 'Unknown semester' });
        if (req.user.role === 'teacher') {
            const ac = attClasses(d, req.user);
            if (ac && !ac.includes(s.grade + s.section))
                return res.status(403).json({ error: 'Not your class' });
        }
        const blank = absent === '' || absent === undefined || absent === null;
        if (!blank && !(Number.isInteger(+absent) && +absent >= 0 && +absent < 400))
            return res.status(400).json({ error: 'Absent days must be a whole number' });
        ((s.semData ||= {})[c.academicYear] ||= {})[semester] = {
            conduct: String(conduct || '').trim().slice(0, 12), ...(blank ? {} : { absent: +absent })
        };
        log(d, req.user, `Conduct/absent ${semester} for ${s.name}`);
        save(d);
        res.json({
            ok: true, ...semInfo0(d, s, semester)
        });
    });

    // Incomplete (INC): a student who missed an exam or has a discipline problem. The subject (or all subjects) is left out of total, average and ranking until it is cleared.
    const INC_REASONS = ['Missed exam', 'Discipline problem', 'Other'];

    const incRights = (d, u, s, subject) => {
        if (['admin', 'superadmin'].includes(u.role))
            return true;
        if (subject === '*') {
            const ac = attClasses(d, u);
            return ac === null || ac.includes(s.grade + s.section);
        }
        return myClasses(d, u).some(a => a.cls === s.grade + s.section && a.subject === subject);
    };

    app.put('/api/students/:id/incomplete', auth('admin', 'superadmin', 'teacher'), (req, res) => {
        const d = load(), s = sch(req.user, d.students).find(x => x.id === req.params.id), c = d.settings, { semester, subject, reason, note } = req.body;
        if (!s)
            return res.status(404).json({ error: 'Not found' });
        if (!c.semesters.includes(semester))
            return res.status(400).json({ error: 'Unknown semester' });
        if (subject !== '*' && !c.subjects.includes(subject))
            return res.status(400).json({ error: 'Unknown subject' });
        if (!INC_REASONS.includes(reason))
            return res.status(400).json({ error: 'Choose a reason' });
        if (!incRights(d, req.user, s, subject))
            return res.status(403).json({ error: subject === '*' ? 'Only an administrator or the class teacher can mark all subjects' : 'You are not assigned to this class and subject' });
        s.incomplete = (s.incomplete || []).filter(i => !(i.year === c.academicYear && i.semester === semester && i.subject === subject));
        s.incomplete.push({
            year: c.academicYear, semester, subject, reason, note: String(note || '').slice(0, 200), by: req.user.name, date: today()
        });
        log(d, req.user, `Incomplete (${reason}) ${subject === '*' ? 'all subjects' : subject} ${semester} for ${s.name}`);
        [s.id, ...parentsOf(d, s.id)].forEach(to => notify(d, to, `${s.name}: ${subject === '*' ? 'results' : subject} marked Incomplete (${reason}) for ${semester}`));
        save(d);
        res.json({ ok: true });
    });

    app.delete('/api/students/:id/incomplete', auth('admin', 'superadmin', 'teacher'), (req, res) => {
        const d = load(), s = sch(req.user, d.students).find(x => x.id === req.params.id), c = d.settings, { semester, subject } = req.body;
        if (!s)
            return res.status(404).json({ error: 'Not found' });
        if (!incRights(d, req.user, s, subject))
            return res.status(403).json({ error: 'Not allowed' });
        s.incomplete = (s.incomplete || []).filter(i => !(i.year === c.academicYear && i.semester === semester && i.subject === subject));
        log(d, req.user, `Cleared incomplete ${subject} ${semester} for ${s.name}`);
        save(d);
        res.json({ ok: true });
    });
};
