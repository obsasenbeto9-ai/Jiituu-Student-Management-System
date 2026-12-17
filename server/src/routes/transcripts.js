// Transcripts
const crypto = require('crypto');
const { load, save } = require('../db');
const { auth } = require('../middleware/auth');
const { SEMS, buildTranscript, parseScores, tsStudent } = require('../lib/transcript');
const { sch, today } = require('../lib/scope');
const { incOf, subjScores, yearAvg } = require('../lib/grades');
const { makePdf, semInfo0 } = require('../lib/pdf');
const { log } = require('../lib/notify');
const { limited } = require('../lib/security');

module.exports = app => {
    app.get('/api/transcript/:id', auth(), (req, res) => {
        const d = load(), s = tsStudent(d, req.user, req.params.id);
        if (!s)
            return res.status(403).json({ error: 'Not allowed' });
        const t = buildTranscript(d, s, req.query.type);
        t ? res.json(t) : res.status(400).json({ error: 'Choose boarding or university' });
    });

    app.post('/api/transcripts/archive', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), c = d.settings, list = sch(req.user, d.students).filter(s => s.status === 'Active');
        const recs = list.map(s => ({
            s, avg: yearAvg(s, c), sem: Object.fromEntries(c.semesters.map(x => [x, Object.fromEntries(Object.entries(subjScores(s, c, x)).map(([k, v]) => [k, +v.toFixed(1)]))]).filter(([, v]) => Object.keys(v).length))
        }));
        recs.forEach(r => {
            const cl = recs.filter(o => o.s.schoolId === r.s.schoolId && o.s.grade + o.s.section === r.s.grade + r.s.section);
            r.rank = cl.filter(o => o.avg > r.avg).length + 1;
            r.of = cl.length;
        });
        recs.forEach(r => {
            const st = r.s, att = d.attendance.filter(a => a.studentId === st.id), semInfo = Object.fromEntries(c.semesters.map(x => [x, semInfo0(d, st, x)]));
            st.transcript ??= {
                records: [], exams: []
            };
            st.transcript.records = st.transcript.records.filter(x => x.year !== c.academicYear);
            st.transcript.records.push({
                year: c.academicYear, grade: st.grade, section: st.section, semesters: r.sem, average: r.avg, rank: r.rank, of: r.of, incomplete: Object.fromEntries(c.semesters.map(x => [x, incOf(st, c, x)]).filter(([, v]) => Object.keys(v).length)), semInfo, conduct: Object.values(semInfo).map(x => x.conduct).filter(Boolean).pop() || 'A', remarks: '', attendance: {
                    present: att.filter(a => a.status !== 'Absent').length, days: att.length
                }, result: r.avg >= 50 ? 'Promoted' : 'Not promoted'
            });
        });
        log(d, req.user, `Archived ${c.academicYear} results for ${recs.length} students into transcripts`);
        save(d);
        res.json({ archived: recs.length });
    });

    app.put('/api/transcripts/:id/record', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), s = tsStudent(d, req.user, req.params.id);
        if (!s)
            return res.status(404).json({ error: 'Student not found' });
        const b = req.body;
        if (!/^\d{4}\/\d{2,4}$/.test(b.year || '') || !b.grade)
            return res.status(400).json({ error: 'Year like 2024/25 and a grade are required' });
        let sem = {};
        try {
            SEMS(d).forEach((x, i) => {
                const sc = parseScores(b['s' + (i + 1)]);
                if (Object.keys(sc).length)
                    sem[x] = sc;
            });
        }
        catch (e) {
            return res.status(400).json({ error: e.message });
        }
        const all = Object.values(sem).map(m => Object.values(m)).filter(a => a.length).map(a => a.reduce((x, y) => x + y, 0) / a.length), avg = all.length ? +(all.reduce((x, y) => x + y, 0) / all.length).toFixed(1) : 0;
        s.transcript ??= {
            records: [], exams: []
        };
        s.transcript.records = s.transcript.records.filter(x => x.year !== b.year);
        s.transcript.records.push({
            year: b.year, grade: String(b.grade), section: b.section || '', semesters: sem, average: avg, rank: Number(b.rank) || null, of: Number(b.of) || null, semInfo: Object.fromEntries(SEMS(d).map((x, i) => [x, {
                    conduct: String(b['c' + (i + 1)] || '').slice(0, 12), absent: b['a' + (i + 1)] === '' || b['a' + (i + 1)] === undefined ? null : Number(b['a' + (i + 1)])
                }])), conduct: b.conduct || b.c2 || b.c1 || 'A', remarks: b.remarks || '', attendance: {
                present: Number(b.present) || 0, days: Number(b.days) || 0
            }, result: b.result || (avg >= 50 ? 'Promoted' : 'Not promoted')
        });
        log(d, req.user, `Transcript record ${b.year} Grade ${b.grade} for ${s.name}`);
        save(d);
        res.json({
            ok: true, average: avg
        });
    });

    app.put('/api/transcripts/:id/exam', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), s = tsStudent(d, req.user, req.params.id);
        if (!s)
            return res.status(404).json({ error: 'Student not found' });
        const b = req.body;
        if (!['8', '10', '12'].includes(String(b.grade)) || !b.name)
            return res.status(400).json({ error: 'Grade 8, 10 or 12 and the examination name are required' });
        let results;
        try {
            results = parseScores(b.results);
        }
        catch (e) {
            return res.status(400).json({ error: e.message });
        }
        s.transcript ??= {
            records: [], exams: []
        };
        s.transcript.exams = s.transcript.exams.filter(x => !(String(x.grade) === String(b.grade)));
        s.transcript.exams.push({
            grade: String(b.grade), name: b.name, year: b.year || '', results, total: b.total === '' || b.total === undefined ? null : Number(b.total), note: b.note || ''
        });
        log(d, req.user, `National exam result Grade ${b.grade} for ${s.name}`);
        save(d);
        res.json({ ok: true });
    });

    app.delete('/api/transcripts/:id/record/:year', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), s = tsStudent(d, req.user, req.params.id);
        if (!s)
            return res.status(404).json({ error: 'Not found' });
        s.transcript.records = s.transcript.records.filter(x => x.year !== decodeURIComponent(req.params.year));
        log(d, req.user, `Deleted transcript record ${req.params.year} of ${s.name}`);
        save(d);
        res.json({ ok: true });
    });

    app.get('/api/transcript/:id/pdf', auth(), (req, res) => {
        const d = load(), s = tsStudent(d, req.user, req.params.id);
        if (!s)
            return res.status(403).json({ error: 'Not allowed' });
        const t = buildTranscript(d, s, req.query.type);
        if (!t)
            return res.status(400).json({ error: 'Choose boarding or university' });
        const official = ['admin', 'superadmin'].includes(req.user.role) && req.query.official === '1';
        if (official && t.missing.length && req.query.force !== '1')
            return res.status(409).json({
                error: 'The transcript is incomplete: ' + t.missing.join(', '), missing: t.missing
            });
        let code = null;
        if (official) {
            code = crypto.randomBytes(5).toString('hex').toUpperCase();
            d.transcriptIssues.unshift({
                code, studentId: s.id, name: s.name, type: t.type, school: t.school, issuedAt: today(), by: req.user.name, incomplete: t.missing
            });
            log(d, req.user, `Issued official ${t.type} transcript ${code} for ${s.name}`);
            save(d);
        }
        const f = (v, w) => String(v ?? '-').padStart(w), rows = [t.school, t.label, '', `Student: ${s.name}    ID: ${s.id}`, code ? `OFFICIAL TRANSCRIPT   Code: ${code}   Issued: ${today()}` : 'UNOFFICIAL COPY - not valid for admission. Ask the school for the official copy.'];
        if (t.missing.length)
            rows.push(`INCOMPLETE: ${t.missing.join('; ')}`);
        t.records.forEach(r => {
            const subs = [...new Set(t.sems.flatMap(x => Object.keys(r.semesters[x] || {})))];
            rows.push('', `**Academic year ${r.year} - Grade ${r.grade}${r.section || ''}`, 'Subject'.padEnd(30) + t.sems.map(x => x.replace('Semester ', 'Sem ').slice(0, 8).padStart(10)).join('') + '   Average');
            subs.forEach(sub => {
                const v = t.sems.map(x => r.semesters[x] && r.semesters[x][sub]), got = v.filter(x => x !== undefined);
                rows.push(sub.slice(0, 29).padEnd(30) + v.map(x => f(x, 10)).join('') + f(got.length ? (got.reduce((a, b) => a + b, 0) / got.length).toFixed(1) : '-', 10));
            });
            const sa = subs.map(sub => {
                const g = t.sems.map(x => (r.semesters[x] || {})[sub]).filter(x => x !== undefined);
                return g.reduce((a, b) => a + b, 0) / (g.length || 1);
            }), n = (v, w) => f(v === null || v === undefined || Number.isNaN(v) ? '-' : +(+v).toFixed(1), w);
            const tot = t.sems.map(x => Object.values(r.semesters[x] || {})), si = t.sems.map(x => (r.semInfo || {})[x] || {});
            rows.push('Total'.padEnd(30) + tot.map(v => n(v.length ? v.reduce((a, b) => a + b, 0) : null, 10)).join('') + n(sa.length ? sa.reduce((a, b) => a + b, 0) : null, 10), 'Average'.padEnd(30) + tot.map(v => n(v.length ? v.reduce((a, b) => a + b, 0) / v.length : null, 10)).join('') + n(sa.length ? sa.reduce((a, b) => a + b, 0) / sa.length : null, 10), 'Conduct'.padEnd(30) + si.map(x => f(x.conduct || '-', 10)).join(''), 'Absent (days)'.padEnd(30) + si.map(x => f(x.absent ?? '-', 10)).join(''));
            if (r.incomplete && Object.keys(r.incomplete).length)
                rows.push('INCOMPLETE (INC): ' + Object.entries(r.incomplete).map(([sm, o]) => sm + ' - ' + Object.entries(o).map(([k, v]) => (k === '*' ? 'all subjects' : k) + ' (' + v + ')').join(', ')).join('; '));
            rows.push(`Year average ${r.average}   Rank ${r.rank || '-'} of ${r.of || '-'}   Attendance ${r.attendance ? r.attendance.present + '/' + r.attendance.days : '-'}   Conduct ${r.conduct}   Result: ${r.result}`);
            if (r.remarks)
                rows.push('Remarks: ' + r.remarks);
        });
        if (t.exams.length)
            rows.push('', '**National / regional examinations');
        t.exams.forEach(x => rows.push(`Grade ${x.grade} ${x.name} ${x.year}: ` + Object.entries(x.results).map(([k, v]) => `${k} ${v}`).join(', ') + (x.total != null ? `  TOTAL ${x.total}` : '') + (x.note ? `  (${x.note})` : '')));
        rows.push('', 'Registrar: ______________    Director: ______________    School stamp:');
        if (code)
            rows.push(`Verify this transcript: ${process.env.BASE_URL || 'http://localhost:3000'}/#verify=${code}`);
        res.set({
            'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="transcript-${t.type}-${s.id}.pdf"`
        });
        res.send(makePdf('JIITUU Academic Transcript', rows));
    });

    app.get('/api/transcript-verify/:code', (req, res) => {
        if (limited(req.ip, 'verify', 20, 60e3))
            return res.status(429).json({ error: 'Too many requests' });
        const i = load().transcriptIssues.find(x => x.code === String(req.params.code).toUpperCase());
        res.json(i ? {
            valid: true, name: i.name, school: i.school, type: i.type, issuedAt: i.issuedAt, complete: !i.incomplete.length
        } : { valid: false });
    });

    app.get('/api/transcript-issues', auth('admin', 'superadmin'), (req, res) => {
        const d = load();
        res.json(d.transcriptIssues.filter(i => req.user.role === 'superadmin' || d.students.some(x => x.id === i.studentId && x.schoolId === req.user.schoolId)));
    });
};
