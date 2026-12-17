// Roles, pages each role can use, per-page View/Full permissions

// ---- Staff accounts: page permissions (set by the Super Admin), generated credentials, staff photos ----
// A staff member with a `perms` list can open only those pages. Super Admin is never limited. Users without `perms` keep their role defaults.
const PERM_AREA = {
    students: 'students', photolink: 'students', top3: 'top3', permissions: 'permissions', library: 'library', attendance: 'attendance', fees: 'fees', timetable: 'timetable', slots: 'timetable',
    reportcard: 'report', reports: 'reports', transcripts: 'transcripts', transcript: 'transcripts', 'transcript-issues': 'transcripts', classes: 'classes', 'mark-changes': 'approvals',
    exams: 'exams', assignments: 'assignments', marks: 'marks', requests: 'requests', verify: 'verify', audit: 'audit', parents: 'parents', 'staff-map': 'map', studentfiles: 'studentfiles'
};

const GRANTABLE = ['students', 'top3', 'permissions', 'library', 'attendance', 'fees', 'timetable', 'report', 'verify', 'reports', 'settings', 'transcripts', 'classes', 'approvals', 'exams', 'assignments', 'marks', 'idcard', 'requests', 'parents', 'audit', 'studentfiles'];

const STAFF_ROLES = ['admin', 'teacher', 'librarian'];

// Pages each staff role can use at most. The Super Admin picks from these when registering (view-only or full per page).
const ROLE_PAGES = {
    admin: GRANTABLE, teacher: ['students', 'marks', 'attendance', 'timetable', 'report', 'idcard', 'top3', 'library', 'verify', 'exams'], librarian: ['library']
};

const pagesFor = (role, extra = []) => [...new Set([role, ...extra].flatMap(r => ROLE_PAGES[r] || []))];

const levelOf = (u, k) => Array.isArray(u.perms) ? (u.perms.includes(k) ? 2 : u.perms.includes(k + ':read') ? 1 : 0) : ((ROLE_PAGES[u.role] || []).includes(k) ? 2 : 0);

 // 2 = full, 1 = view only
const normPerms = (list, pages, ceil) => {
    const m = {};
    (Array.isArray(list) ? list : []).forEach(x => {
        const [k, r] = String(x).split(':');
        if (!pages.includes(k))
            return;
        const l = r === 'read' ? 1 : r === undefined ? 2 : 0, v = Math.min(l, ceil ? ceil(k) : 2);
        if (v > (m[k] || 0))
            m[k] = v;
    });
    return Object.entries(m).map(([k, v]) => v === 2 ? k : k + ':read');
};

module.exports = { PERM_AREA, STAFF_ROLES, levelOf, normPerms, pagesFor };
