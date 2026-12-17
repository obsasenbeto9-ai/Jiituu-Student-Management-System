// Menu items, which role sees which page
const MENU = {
    dashboard: 'Dashboard', students: 'Students', top3: 'Top 3', permissions: 'Permissions', library: 'Digital library', attendance: 'Attendance', fees: 'Fees', timetable: 'Timetable', report: 'Report card', verify: 'Verify ID', reports: 'Reports', settings: 'Settings', transcripts: 'Transcripts', classes: 'Classes & staff', map: 'Staff map', approvals: 'Mark approvals', exams: 'Exam schedule', assignments: 'Assignments', backups: 'Backups', profile: 'My profile', parents: 'Parents', marks: 'Marks entry', idcard: 'ID card', requests: 'Documents & services', notifications: 'Notifications', schools: 'Schools', accounts: 'Accounts', audit: 'Audit log', studentfiles: 'Student files', myfiles: 'My school files'
};

const allowed0 = r => ({
    superadmin: Object.keys(MENU).filter(k => k !== 'myfiles'), admin: Object.keys(MENU).filter(k => !['schools', 'accounts', 'backups', 'map', 'myfiles'].includes(k)),
    teacher: ['dashboard', 'students', 'marks', 'attendance', 'timetable', 'report', 'idcard', 'top3', 'library', 'verify', 'notifications', 'profile'], librarian: ['dashboard', 'library', 'notifications', 'profile'],
    student: ['dashboard', 'students', 'idcard', 'attendance', 'fees', 'timetable', 'report', 'top3', 'permissions', 'requests', 'library', 'myfiles', 'notifications', 'profile'],
    parent: ['dashboard', 'students', 'idcard', 'attendance', 'fees', 'timetable', 'report', 'top3', 'permissions', 'requests', 'library', 'myfiles', 'notifications', 'profile']
}[r]);

const allowed = r => [...allowed0(r), ...(['teacher', 'student', 'parent'].includes(r) ? ['exams'] : []), ...(['student', 'parent'].includes(r) ? ['transcripts'] : [])];

const ALWAYS = ['dashboard', 'profile', 'notifications'];

const DOCT = {
    birth: 'Birth certificate', transfer: 'Transfer / previous school certificate', previous_report: 'Previous report card', health: 'Health record', guardian_id: 'Parent/guardian ID', other: 'Other'
};

const navKeys = () => {
    let k = [...new Set(roles().flatMap(allowed))];
    if (me.role !== 'superadmin' && Array.isArray(me.perms))
        k = k.filter(x => ALWAYS.includes(x) || me.perms.includes(x) || me.perms.includes(x + ':read'));
    if (me.role === 'admin' && (me.canRegister || []).length)
        k.push('accounts');
    return k;
};
