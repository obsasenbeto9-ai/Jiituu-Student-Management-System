// Classes, homeroom teachers, departments
const { load, save } = require('../db');
const { auth } = require('../middleware/auth');
const { sch } = require('../lib/scope');
const { log } = require('../lib/notify');

module.exports = app => {
    // Classes, homeroom teachers, departments, attendance duty
    app.get('/api/classes', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), u = req.user;
        res.json({
            classes: sch(u, d.classes).map(c => ({
                ...c, students: d.students.filter(s => s.schoolId === c.schoolId && s.grade + s.section === c.cls).length
            })), departments: d.settings.departments,
            staff: sch(u, d.users).filter(x => ['teacher', 'librarian'].includes(x.role)).map(x => ({
                username: x.username, name: x.name, role: x.role, department: x.department || '', attendanceAll: !!x.attendanceAll
            }))
        });
    });

    app.post('/api/classes', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), { grade, section, homeroom } = req.body, schoolId = req.user.schoolId || req.body.schoolId || 'S1';
        if (!grade || !section)
            return res.status(400).json({ error: 'Grade and section are required' });
        const cls = String(grade) + String(section).toUpperCase(), id = schoolId + '-' + cls;
        if (d.classes.some(c => c.id === id))
            return res.status(409).json({ error: cls + ' already exists' });
        d.classes.push({
            id, cls, schoolId, grade: String(grade), section: String(section).toUpperCase(), homeroom: homeroom || null
        });
        log(d, req.user, 'Added class ' + cls);
        save(d);
        res.json({ ok: true });
    });

    app.patch('/api/classes/:id', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), c = sch(req.user, d.classes).find(x => x.id === req.params.id);
        if (!c)
            return res.status(404).json({ error: 'Not found' });
        c.homeroom = req.body.homeroom || null;
        log(d, req.user, `Homeroom of ${c.cls}: ${c.homeroom || 'none'}`);
        save(d);
        res.json({ ok: true });
    });

    app.delete('/api/classes/:id', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), c = sch(req.user, d.classes).find(x => x.id === req.params.id);
        if (!c)
            return res.status(404).json({ error: 'Not found' });
        if (d.students.some(s => s.schoolId === c.schoolId && s.grade + s.section === c.cls))
            return res.status(400).json({ error: 'Move the students out of this class first' });
        d.classes = d.classes.filter(x => x !== c);
        log(d, req.user, 'Deleted class ' + c.cls);
        save(d);
        res.json({ ok: true });
    });
};
