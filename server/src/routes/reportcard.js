// Report card
const { load } = require('../db');
const { avgOf, ranking, subjScores } = require('../lib/grades');
const { mine, sch } = require('../lib/scope');
const { reportCardPdf, yearTable } = require('../lib/pdf');
const { auth } = require('../middleware/auth');

module.exports = app => {
    const card = (d, u, id, sem0) => {
        const c = d.settings, sem = c.semesters.includes(sem0) ? sem0 : c.semester, s = d.students.find(x => x.id === id);
        if (!s)
            return null;
        const ranked = ranking(d, sch(u, d.students), false, sem), att = d.attendance.filter(x => x.studentId === s.id);
        return {
            ...s, scores: subjScores(s, c, sem), semester: sem, year: c.academicYear, school: c.school.name, average: avgOf(s, c, sem), rank: (ranked.find(r => r.id === s.id) || { rank: 'INC' }).rank, of: ranked.length,
            present: att.filter(x => x.status !== 'Absent').length, days: att.length, history: c.semesters.map(x => ({
                semester: x, average: avgOf(s, c, x)
            })), ...yearTable(d, s)
        };
    };

    app.get('/api/reportcard/:id', auth(), (req, res) => {
        if (!mine(req.user, req.params.id))
            return res.status(403).json({ error: 'Not allowed' });
        const r = card(load(), req.user, req.params.id, req.query.semester);
        r ? res.json(r) : res.status(404).json({ error: 'Not found' });
    });

    app.get('/api/reportcard/:id/pdf', auth(), async (req, res) => {
        if (!mine(req.user, req.params.id))
            return res.status(403).json({ error: 'Not allowed' });
        const d = load(), r = card(d, req.user, req.params.id, req.query.semester);
        if (!r)
            return res.status(404).json({ error: 'Not found' });
        try {
            const buf = await reportCardPdf(d, r);
            res.set({
                'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="report-card-${r.id}.pdf"`
            });
            res.send(buf);
        }
        catch (e) {
            res.status(500).json({ error: 'Could not create the PDF: ' + e.message });
        }
    });
};
