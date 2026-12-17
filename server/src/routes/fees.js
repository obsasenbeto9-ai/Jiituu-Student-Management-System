// Fees and reminders
const { load, save } = require('../db');
const { auth } = require('../middleware/auth');
const { mine, nameOf, sch, today } = require('../lib/scope');
const { log, notify, parentsOf } = require('../lib/notify');

module.exports = app => {
    app.get('/api/fees', auth('admin', 'superadmin', 'student', 'parent'), (req, res) => {
        const d = load();
        res.json(d.fees.filter(f => mine(req.user, f.studentId)).map(f => ({
            ...f, name: nameOf(d, f.studentId), overdue: !f.paid && f.due < today()
        })));
    });

    app.post('/api/fees/:id/pay', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), f = d.fees.find(x => x.id == req.params.id);
        if (!f)
            return res.status(404).json({ error: 'Not found' });
        f.paid = true;
        f.paidDate = today();
        f.receipt = 'RC-2026-' + String(d.fees.filter(x => x.receipt).length + 1).padStart(3, '0');
        save(d);
        res.json(f);
    });

    // Fee structures per grade and year, reminders
    app.post('/api/fees/generate', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), { grade, term, amount, due } = req.body, n = Number(amount);
        if (!grade || !term || !(n > 0) || !due)
            return res.status(400).json({ error: 'Grade, term, amount and due date are required' });
        d.settings.feeStructures.push({
            grade, year: d.settings.academicYear, term, amount: n, due
        });
        let c = 0;
        sch(req.user, d.students).filter(s => s.grade === grade && s.status === 'Active' && !d.fees.some(f => f.studentId === s.id && f.term === term))
            .forEach(s => {
            d.fees.push({
                id: Date.now() + c, studentId: s.id, term, amount: n, due, paid: false, receipt: null
            });
            c++;
        });
        log(d, req.user, `Fee structure Grade ${grade} ${term}: ${n} ETB (${c} students)`);
        save(d);
        res.json({ created: c });
    });

    const remind = d => {
        d.fees.filter(f => !f.paid && f.due < today()).forEach(f => [f.studentId, ...parentsOf(d, f.studentId)].forEach(to => notify(d, to, `Fee reminder: ${f.term} ${f.amount} ETB for ${nameOf(d, f.studentId)} is overdue`)));
    };

    app.post('/api/fees/remind', auth('admin', 'superadmin'), (req, res) => {
        const d = load();
        remind(d);
        log(d, req.user, 'Sent fee reminders');
        save(d);
        res.json({ ok: true });
    });

    setInterval(() => {
        const d = load();
        remind(d);
        save(d);
    }, 7 * 24 * 3600e3);
};
