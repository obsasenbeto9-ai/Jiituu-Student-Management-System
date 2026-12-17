// School isolation and what each role may see

const myClasses = (d, u) => d.assignments.filter(a => a.teacher === u.username);

const attClasses = (d, u) => {
    const me = d.users.find(x => x.username === u.username) || {};
    if (me.attendanceAll)
        return null; // null = every class
    return [...new Set([...myClasses(d, u).map(a => a.cls), ...d.classes.filter(c => c.homeroom === u.username).map(c => c.cls)])];
};

const mySchools = (d, u) => {
    if (u.role === 'superadmin')
        return null;
    const m = (d.users.find(x => x.username === u.username) || {}).schoolIds;
    return m && m.length ? m : [u.schoolId];
};

const today = () => new Date().toISOString().slice(0, 10);

const sch = (u, list) => u.role === 'superadmin' ? list : list.filter(x => x.schoolId === u.schoolId);

// students & parents see only their own / linked records
const mine = (u, id) => !['student', 'parent'].includes(u.role) || (u.role === 'student' ? u.studentId === id : u.children.includes(id));

const nameOf = (d, id) => (d.students.find(s => s.id === id) || {}).name;

module.exports = { attClasses, mine, myClasses, mySchools, nameOf, sch, today };
