// Adds new modules / default settings to an older database (runs once at start)
const { load, save } = require('../db');
const { hash } = require('./security');

{
    const d = load(), seed = require('../db/seed');
    let ch = 0;
    for (const k in seed)
        if (!(k in d)) {
            d[k] = seed[k];
            ch = 1;
        }
    d.students.forEach(x => x.schoolId ??= 'S1');
    d.permissions.forEach(x => x.schoolId ??= 'S1');
    d.users.forEach(x => {
        if (x.role !== 'superadmin')
            x.schoolId ??= 'S1';
        if (x.password && !x.password.includes(':'))
            x.password = hash(x.password);
    });
    d.fees.forEach(f => f.due ??= '2026-11-30');
    d.settings.responseDays ??= 3;
    d.settings.attendanceMode ??= 'day';
    Object.entries({
        school: {
            name: 'JIITUU Demo School', contact: ''
        }, academicYear: '2026/27', semesters: ['Semester 1', 'Semester 2'], semester: 'Semester 1',
        components: [{
                name: 'Test', weight: 20
            }, {
                name: 'Assignment', weight: 10
            }, {
                name: 'Mid-term', weight: 20
            }, {
                name: 'Final', weight: 50
            }], tieBreak: 'Mathematics',
        grades: ['KG', ...Array.from({ length: 12 }, (_, i) => String(i + 1))], sections: ['A', 'B', 'C'], departments: ['Natural Science', 'Social Science'],
        subjects: ['Mathematics', 'English', 'Physics', 'Chemistry', 'Biology', 'Afaan Oromoo', 'IT', 'Civics', 'History', 'Geography']
    }).forEach(([k, v]) => d.settings[k] ??= v);
    d.celebrations ??= [];
    d.transcriptIssues ??= [];
    d.students.forEach(x => x.transcript ??= {
        records: [], exams: []
    });
    d.library.forEach(b => b.schoolId ??= '*');
    d.classes ??= [...new Set(d.students.map(x => x.schoolId + '|' + x.grade + x.section))].map(k => {
        const [schoolId, cls] = k.split('|'), st = d.students.find(x => x.schoolId === schoolId && x.grade + x.section === cls);
        return {
            id: schoolId + '-' + cls, cls, schoolId, grade: st.grade, section: st.section, homeroom: null
        };
    });
    d.markChanges ??= [];
    d.schools.forEach(x => {
        x.maxAdmins ??= 3;
        if (x.id === 'S1') {
            x.lat ??= 9.6009;
            x.lng ??= 41.8501;
        }
        if (x.id === 'S2') {
            x.lat ??= 9.3126;
            x.lng ??= 42.1181;
        }
    });
    d.exams ??= [];
    d.settings.retention ??= {
        audit: 365, notifications: 180
    };
    d.settings.libraryCategories ??= ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English Language', 'Afaan Oromoo', 'Computer Science', 'Past papers'];
    d.settings.permissionCategories ??= ['Absence', 'Early leave', 'Medical', 'Event participation', 'Other'];
    d.settings.feeStructures ??= [];
    d.assignments ??= [{
            teacher: 'teacher', cls: '10A', subject: 'Mathematics'
        }, {
            teacher: 'teacher', cls: '10B', subject: 'Mathematics'
        }];
    d.students.forEach(x => x.consent ??= true);
    if (!d.slots) {
        d.slots = [];
        Object.entries(d.timetable.days).forEach(([day, l]) => l.forEach((subject, period) => d.slots.push({
            id: day + period, cls: '10A', day, period, subject, teacher: subject === 'Mathematics' ? 'Abdi Gemechu' : '', room: 'R1'
        })));
    }
    save(d);
}
