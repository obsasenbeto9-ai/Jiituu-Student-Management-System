// Dashboard statistics and reports
const { load } = require('../db');
const { auth } = require('../middleware/auth');
const { sch, today } = require('../lib/scope');
const { avg, ranking, subjScores } = require('../lib/grades');

module.exports = app => {
    app.get('/api/stats', auth(), (req, res) => {
        const d = load();
        res.json({
            students: d.students.length, pending: d.permissions.filter(p => p.status === 'Pending').length,
            books: d.library.filter(b => b.status === 'Published').length, attendance: 94
        });
    });

    // Reports and analytics
    app.get('/api/reports', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), st = sch(req.user, d.students), ids = st.map(s => s.id), grades = [...new Set(st.map(s => s.grade))].sort();
        const att = d.attendance.filter(a => ids.includes(a.studentId)), fees = d.fees.filter(f => ids.includes(f.studentId));
        res.json({
            byGrade: grades.map(g => {
                const gs = st.filter(s => s.grade === g), av = gs.map(avg).filter(Boolean);
                const ga = att.filter(a => gs.some(s => s.id === a.studentId));
                return {
                    grade: g, students: gs.length, average: av.length ? +(av.reduce((a, b) => a + b, 0) / av.length).toFixed(1) : 0,
                    attendance: ga.length ? Math.round(ga.filter(a => a.status !== 'Absent').length / ga.length * 100) : 0
                };
            }),
            fees: {
                collected: fees.filter(f => f.paid).reduce((a, f) => a + f.amount, 0), outstanding: fees.filter(f => !f.paid).reduce((a, f) => a + f.amount, 0)
            },
            permissions: ['Pending', 'Approved', 'Rejected', 'Additional Information Required'].map(k => ({
                status: k, count: sch(req.user, d.permissions).filter(p => p.status === k).length
            })),
            totals: {
                students: st.length, teachers: sch(req.user, d.users).filter(u => u.role === 'teacher').length, parents: sch(req.user, d.users).filter(u => u.role === 'parent').length,
                idCards: st.filter(s => s.status === 'Active').length, overdueFees: fees.filter(f => !f.paid && f.due < today()).length
            },
            bySection: [...new Set(st.map(s => s.grade + s.section))].sort().map(k => ({
                class: k, students: st.filter(s => s.grade + s.section === k).length
            })),
            bySchool: d.schools.filter(x => req.user.role === 'superadmin' || x.id === req.user.schoolId).map(x => ({
                school: x.name, students: d.students.filter(s => s.schoolId === x.id).length
            })),
            bySubject: d.settings.subjects.map(sub => {
                const v = st.map(s => subjScores(s, d.settings)[sub]).filter(x => x !== undefined);
                return {
                    subject: sub, students: v.length, average: v.length ? +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : 0
                };
            }).filter(x => x.students),
            attendance: ['Present', 'Absent', 'Late', 'Excused'].map(k => ({
                status: k, count: att.filter(a => a.status === k).length
            })),
            documents: ['Submitted', 'Under Review', 'Verified', 'Rejected', 'Resubmission Required'].map(k => ({
                status: k, count: sch(req.user, d.requests).filter(r => r.status === k).length
            })),
            library: [...new Set(d.library.map(b => b.category))].map(c => ({
                category: c, resources: d.library.filter(b => b.category === c).length, downloads: d.library.filter(b => b.category === c).reduce((a, b) => a + (b.downloads || 0), 0)
            })),
            topStudents: ranking(d, st).slice(0, 10).map(({ rank, name, grade, section, average }) => ({
                rank, name, class: grade + section, average
            })),
            activity: Object.entries(sch(req.user, d.audit).reduce((m, a) => (m[a.who] = (m[a.who] || 0) + 1, m), {})).map(([user, actions]) => ({
                user, actions
            }))
        });
    });
};
