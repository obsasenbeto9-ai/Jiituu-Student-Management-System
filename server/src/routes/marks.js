// Marks entry, approvals, teacher assignments
const { load, save } = require('../db');
const { auth } = require('../middleware/auth');
const { log, notify, notifyAdmins, parentsOf } = require('../lib/notify');
const { myClasses, sch, today } = require('../lib/scope');

module.exports = app => {
    app.post('/api/marks', auth('teacher', 'admin', 'superadmin'), (req, res) => {
        const d = load(), r = applyMark(d, req.user, req.body);
        if (r.error)
            return res.status(r.code || 400).json({ error: r.error });
        if (r.pending) {
            notifyAdmins(d, r.schoolId, 'Mark change waiting for your approval: ' + r.label);
            log(d, req.user, 'Requested mark change ' + r.label);
            save(d);
            return res.json({ pending: true });
        }
        log(d, req.user, `${req.body.subject} ${req.body.comp} for ${r.s.name}: ${r.old ?? '—'} → ${r.n}`);
        parentsOf(d, r.s.id).concat(r.s.id).forEach(to => notify(d, to, `New ${req.body.subject} mark for ${r.s.name}: ${r.n}`));
        save(d);
        res.json({ ok: true });
    });

    // Teacher assignments to classes and subjects
    app.get('/api/assignments', auth('admin', 'superadmin', 'teacher'), (req, res) => {
        const d = load(), u = req.user;
        res.json({
            list: u.role === 'teacher' ? myClasses(d, u) : d.assignments.filter(a => sch(u, d.users).some(t => t.username === a.teacher)), teachers: sch(u, d.users).filter(t => t.role === 'teacher').map(t => ({
                username: t.username, name: t.name
            }))
        });
    });

    app.post('/api/assignments', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), { teacher, cls, subject } = req.body;
        if (!sch(req.user, d.users).some(t => t.username === teacher && t.role === 'teacher'))
            return res.status(400).json({ error: 'Teacher not found' });
        if (d.assignments.some(a => a.cls === cls && a.subject === subject))
            return res.status(409).json({ error: `${subject} in ${cls} is already assigned` });
        d.assignments.push({
            teacher, cls, subject
        });
        log(d, req.user, `Assigned ${teacher} to ${cls} ${subject}`);
        save(d);
        res.json({ ok: true });
    });

    app.delete('/api/assignments', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), { cls, subject } = req.body;
        d.assignments = d.assignments.filter(a => !(a.cls === cls && a.subject === subject));
        log(d, req.user, `Removed assignment ${cls} ${subject}`);
        save(d);
        res.json({ ok: true });
    });

    // Bulk marks from Excel
    // Mark rules: only assigned class+subject, only active students, valid subject/component, unlocked period.
    // A teacher can enter a mark once; changing an existing mark needs administrator approval.
    const applyMark = (d, u, { studentId, subject, comp, score }) => {
        const n = Number(score), c = d.settings;
        if (c.marksLocked && u.role === 'teacher')
            return {
                error: 'Marks are locked. Ask an administrator.', code: 403
            };
        if (!(n >= 0 && n <= 100))
            return { error: 'Score must be 0–100' };
        if (!c.subjects.includes(subject) || !c.components.some(x => x.name === comp))
            return { error: 'Unknown subject or assessment component' };
        const s = sch(u, d.students).find(x => x.id === studentId);
        if (!s)
            return {
                error: 'Student not found: ' + studentId, code: 404
            };
        if (u.role === 'teacher') {
            if (s.status !== 'Active')
                return { error: s.name + ' is not an active student' };
            if (!myClasses(d, u).some(a => a.cls === s.grade + s.section && a.subject === subject))
                return {
                    error: `You are not assigned to ${s.grade}${s.section} ${subject}`, code: 403
                };
        }
        const sem = c.semester, m = s.marks.find(x => x.subject === subject && x.comp === comp && (x.semester || 'Semester 1') === sem), old = m ? m.score : null;
        if (m && u.role === 'teacher' && m.score !== n) {
            if (!d.markChanges.some(x => x.status === 'Pending' && x.studentId === s.id && x.subject === subject && x.comp === comp))
                d.markChanges.unshift({
                    id: Date.now(), schoolId: s.schoolId, studentId: s.id, name: s.name, subject, comp, semester: sem, oldScore: m.score, newScore: n, by: u.username, byName: u.name, status: 'Pending', date: today()
                });
            return {
                pending: true, schoolId: s.schoolId, label: `${s.name} ${subject} ${comp}: ${m.score} → ${n}`
            };
        }
        m ? m.score = n : s.marks.push({
            subject, comp, semester: sem, score: n
        });
        s.incomplete = (s.incomplete || []).filter(i => !(i.subject === subject && i.semester === sem && i.year === c.academicYear));
        return {
            ok: true, s, old, n
        };
    };

    app.post('/api/marks/bulk', auth('teacher', 'admin', 'superadmin'), (req, res) => {
        const d = load(), errors = [];
        let ok = 0, pend = 0;
        (req.body.rows || []).forEach(r => {
            const x = applyMark(d, req.user, r);
            x.error ? errors.push(x.error) : x.pending ? pend++ : ok++;
        });
        if (pend)
            notifyAdmins(d, req.user.schoolId, pend + ' mark changes await your approval');
        log(d, req.user, `Imported ${ok} marks from Excel`);
        save(d);
        res.json({
            imported: ok, pending: pend, errors: errors.slice(0, 5), failed: errors.length
        });
    });

    // Mark change approvals
    app.get('/api/mark-changes', auth('admin', 'superadmin'), (req, res) => res.json(sch(req.user, load().markChanges)));

    app.patch('/api/mark-changes/:id', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), c = sch(req.user, d.markChanges).find(x => x.id == req.params.id && x.status === 'Pending');
        if (!c || !['Approved', 'Rejected'].includes(req.body.status))
            return res.status(404).json({ error: 'Pending request not found' });
        c.status = req.body.status;
        if (c.status === 'Approved') {
            const m = d.students.find(x => x.id === c.studentId).marks.find(x => x.subject === c.subject && x.comp === c.comp && (x.semester || 'Semester 1') === c.semester);
            if (m)
                m.score = c.newScore;
        }
        c.decidedBy = req.user.name;
        notify(d, c.by, `Your mark change for ${c.name} (${c.subject}) was ${c.status.toLowerCase()}`);
        log(d, req.user, `${c.status} mark change ${c.name} ${c.subject}: ${c.oldScore} → ${c.newScore}`);
        save(d);
        res.json(c);
    });
};
