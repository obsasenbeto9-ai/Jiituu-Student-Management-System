// Attendance
const { load, save } = require('../db');
const { auth } = require('../middleware/auth');
const { attClasses, mine, nameOf } = require('../lib/scope');
const { notify, parentsOf } = require('../lib/notify');

module.exports = app => {
    app.get('/api/attendance', auth(), (req, res) => {
        const d = load();
        res.json(d.attendance.filter(a => mine(req.user, a.studentId)).map(a => ({
            ...a, name: nameOf(d, a.studentId)
        })).reverse());
    });

    app.post('/api/attendance', auth('teacher', 'admin', 'superadmin'), (req, res) => {
        const d = load(), date = new Date().toISOString().slice(0, 10);
        (req.body.records || []).filter(r => req.user.role !== 'teacher' || (ac => ac === null || ac.includes((d.students.find(x => x.id === r.studentId) || {}).grade + (d.students.find(x => x.id === r.studentId) || {}).section))(attClasses(d, req.user))).forEach(r => {
            const per = req.body.period === undefined || req.body.period === '' ? null : Number(req.body.period);
            d.attendance = d.attendance.filter(a => !(a.studentId === r.studentId && a.date === date && (a.period ?? null) === per));
            d.attendance.push({
                studentId: r.studentId, date, period: per, status: r.status, semester: d.settings.semester, year: d.settings.academicYear
            });
            if (r.status === 'Absent')
                parentsOf(d, r.studentId).forEach(pu => notify(d, pu, nameOf(d, r.studentId) + ' was absent on ' + date));
        });
        save(d);
        res.json({
            ok: true, date
        });
    });
};
