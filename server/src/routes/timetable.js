// Timetable and exam schedule
const { load, save } = require('../db');
const { auth } = require('../middleware/auth');
const { log } = require('../lib/notify');
const { push } = require('../lib/realtime');
const { sch } = require('../lib/scope');

module.exports = app => {
    app.get('/api/timetable', auth(), (req, res) => {
        const d = load(), u = req.user, own = d.students.find(s => s.id === (u.studentId || (u.children || [])[0]));
        const cls = req.query.cls || (own ? own.grade + own.section : '10A');
        res.json({
            cls, periods: d.timetable.periods, days: Object.keys(d.timetable.days), slots: u.role === 'teacher' && !req.query.cls ? d.slots.filter(x => x.teacher === u.name) : d.slots.filter(x => x.cls === cls), teacherView: u.role === 'teacher' && !req.query.cls
        });
    });

    app.post('/api/slots', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), { cls, day, period, subject, teacher, room } = req.body, p = Number(period);
        const clash = d.slots.find(x => x.day === day && x.period === p && x.cls !== cls && ((teacher && x.teacher === teacher) || (room && x.room === room)));
        if (clash)
            return res.status(409).json({ error: `Conflict: ${clash.teacher === teacher ? teacher : 'room ' + room} is already in ${clash.cls} at that time` });
        d.slots = d.slots.filter(x => !(x.cls === cls && x.day === day && x.period === p));
        d.slots.push({
            id: Date.now(), cls, day, period: p, subject, teacher, room
        });
        log(d, req.user, `Timetable ${cls} ${day} P${p + 1}: ${subject}`);
        push('*', `Timetable for ${cls} was updated`);
        save(d);
        res.json({ ok: true });
    });

    // Exam schedule
    app.get('/api/exams', auth(), (req, res) => {
        const d = load(), u = req.user, own = d.students.find(s => s.id === (u.studentId || (u.children || [])[0]));
        let l = ['student', 'parent'].includes(u.role) ? d.exams.filter(e => own && e.cls === own.grade + own.section) : sch(u, d.exams);
        res.json(l.sort((a, b) => a.date.localeCompare(b.date)));
    });

    app.post('/api/exams', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), { cls, subject, date, time, room } = req.body;
        if (d.exams.some(e => e.cls === cls && e.date === date && e.time === time))
            return res.status(409).json({ error: 'This class already has an exam at that time' });
        d.exams.push({
            id: Date.now(), schoolId: req.user.schoolId || 'S1', cls, subject, date, time, room
        });
        log(d, req.user, `Exam ${cls} ${subject} ${date}`);
        push('*', `Exam scheduled: ${subject} for ${cls} on ${date}`);
        save(d);
        res.json({ ok: true });
    });

    app.delete('/api/exams/:id', auth('admin', 'superadmin'), (req, res) => {
        const d = load();
        d.exams = d.exams.filter(e => e.id != req.params.id);
        save(d);
        res.json({ ok: true });
    });
};
