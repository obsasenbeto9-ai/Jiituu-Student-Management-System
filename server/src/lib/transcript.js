// Transcript building (Grades 7-12)
const { mine } = require('./scope');

// ---- Transcripts: Grades 7-8 (special boarding school admission) and Grades 9-12 (university admission)
const TYPES = {
    boarding: {
        grades: ['7', '8'], label: 'Special boarding school admission (Grades 7-8)', exams: [], examGrades: ['8']
    },
    university: {
        grades: ['9', '10', '11', '12'], label: 'University admission (Grades 9-12)', exams: ['10'], examGrades: ['10', '12']
    }
};

const SEMS = d => d.settings.semesters.slice(0, 2);

const tsStudent = (d, u, id) => {
    const s = d.students.find(x => x.id === id);
    if (!s)
        return null;
    if (['admin', 'superadmin'].includes(u.role))
        return u.role === 'superadmin' || s.schoolId === u.schoolId ? s : null;
    return ['student', 'parent'].includes(u.role) && mine(u, id) ? s : null;
};

const buildTranscript = (d, s, type) => {
    const T = TYPES[type];
    if (!T)
        return null;
    const tr = s.transcript || {
        records: [], exams: []
    };
    const records = tr.records.filter(r => T.grades.includes(String(r.grade))).sort((a, b) => Number(a.grade) - Number(b.grade) || a.year.localeCompare(b.year)), exams = tr.exams.filter(x => T.examGrades.includes(String(x.grade))), missing = [];
    T.grades.forEach(g => {
        const r = records.find(x => String(x.grade) === g);
        if (!r)
            return missing.push(`Grade ${g} record`);
        SEMS(d).forEach(sem => {
            if (!Object.keys(r.semesters[sem] || {}).length)
                missing.push(`Grade ${g} ${sem}`);
        });
    });
    T.exams.forEach(g => {
        if (!exams.some(x => String(x.grade) === g))
            missing.push(`Grade ${g} national examination result`);
    });
    return {
        type, label: T.label, school: (d.schools.find(x => x.id === s.schoolId) || {}).name || '', student: {
            id: s.id, name: s.name, grade: s.grade, section: s.section, status: s.status
        }, records, exams, missing, sems: SEMS(d)
    };
};

const parseScores = txt => {
    const o = {};
    for (const line of String(txt || '').split('\n').filter(l => l.trim())) {
        const [k, v] = line.split(':'), n = Number(v);
        if (!k || !k.trim() || v === undefined || !(n >= 0 && n <= 100))
            throw new Error(`Use "Subject: score" with score 0-100. Problem: "${line.trim()}"`);
        o[k.trim()] = n;
    }
    return o;
};

module.exports = { SEMS, buildTranscript, parseScores, tsStudent };
