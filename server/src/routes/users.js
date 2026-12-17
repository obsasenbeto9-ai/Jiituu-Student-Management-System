// Schools, accounts, staff registration, password reset by the Super Admin, staff map
const { load, save } = require('../db');
const { auth } = require('../middleware/auth');
const { log } = require('../lib/notify');
const { fails, hash } = require('../lib/security');
const { STAFF_ROLES, levelOf, normPerms, pagesFor } = require('../lib/perms');
const { genUsername } = require('../lib/credentials');
const { issueAccess, sendAccess } = require('../lib/access');
const { sch } = require('../lib/scope');

module.exports = app => {
    // Super admin: schools and staff accounts
    app.get('/api/schools', auth(), (req, res) => res.json(load().schools));

    app.post('/api/schools', auth('superadmin'), (req, res) => {
        const d = load();
        if (!req.body.name)
            return res.status(400).json({ error: 'School name is required' });
        const sc = {
            id: 'S' + (d.schools.length + 1), name: req.body.name, city: req.body.city || '', maxAdmins: Number(req.body.maxAdmins) || 3, lat: Number(req.body.lat) || null, lng: Number(req.body.lng) || null
        };
        d.schools.push(sc);
        log(d, req.user, 'Registered school ' + sc.name);
        save(d);
        res.json(sc);
    });

    app.get('/api/users', auth('superadmin', 'admin'), (req, res) => {
        let l = load().users;
        if (req.user.role !== 'superadmin')
            l = l.filter(x => x.createdBy === req.user.username); // an admin sees only the staff he registered
        res.json(l.map(({ password, totp, totpPending, activation, loc, ...u }) => u));
    });

    app.post('/api/users', auth('superadmin', 'admin'), (req, res) => {
        const d = load(), { name, username, password, role, email, phone } = req.body, schoolId = req.user.role === 'admin' ? req.user.schoolId : req.body.schoolId;
        if (req.user.role === 'admin' && role !== 'parent')
            return res.status(403).json({ error: 'School administrators can create parent accounts only' });
        if (role === 'admin') {
            if (req.user.role !== 'superadmin')
                return res.status(403).json({ error: 'Only the Super Administrator registers school administrators' });
            const sc = d.schools.find(x => x.id === schoolId);
            if (!sc)
                return res.status(400).json({ error: 'Choose a school' });
            if (d.users.filter(x => x.role === 'admin' && x.schoolId === schoolId).length >= (sc.maxAdmins || 3))
                return res.status(400).json({ error: `${sc.name} already has the maximum of ${sc.maxAdmins || 3} school administrators` });
        }
        if (!name || !username || !password)
            return res.status(400).json({ error: 'Name, username and password are required' });
        if (d.users.some(u => u.username === username))
            return res.status(400).json({ error: 'Username already exists' });
        d.users.push({
            name, username, email, phone, notifySms: !!phone, password: hash(password), role, schoolId, ...(role === 'parent' ? { children: [] } : {})
        });
        log(d, req.user, 'Created ' + role + ' account ' + username);
        save(d);
        res.json({ ok: true });
    });

    // Delegation of authority: suspend, restore, withdraw; the last super admin is protected
    app.patch('/api/users/:username', auth('superadmin', 'admin'), (req, res) => {
        const d = load(), t = d.users.find(x => x.username === req.params.username), isSuper = req.user.role === 'superadmin', actor = d.users.find(x => x.username === req.user.username);
        if (!t)
            return res.status(404).json({ error: 'Not found' });
        if (!isSuper && (t.createdBy !== req.user.username || !['perms', 'suspend', 'restore', 'withdraw'].includes(req.body.action)))
            return res.status(403).json({ error: 'You can only manage staff you registered' });
        const supers = d.users.filter(x => x.role === 'superadmin' && !x.suspended);
        if (t.role === 'superadmin' && supers.length <= 1 && !['restore', 'access'].includes(req.body.action))
            return res.status(400).json({ error: 'The last active Super Administrator cannot be suspended or removed' });
        if (req.body.action === 'access') {
            t.extraRoles = (req.body.extraRoles || []).filter(r => ['admin', 'teacher', 'librarian', 'parent'].includes(r) && r !== t.role);
            t.denied = req.body.denied || [];
            t.schoolIds = (req.body.schoolIds || []).filter(id => d.schools.some(x => x.id === id));
        }
        else if (req.body.action === 'perms') {
            if (t.role === 'superadmin')
                return res.status(400).json({ error: 'A Super Administrator has all permissions' });
            t.perms = normPerms(req.body.perms, pagesFor(t.role, t.extraRoles || []), isSuper ? null : k => levelOf(actor, k)); // an admin can never give more than he has
            if (isSuper && [t.role, ...(t.extraRoles || [])].includes('admin')) {
                if (req.body.canRegister !== undefined)
                    t.canRegister = (req.body.canRegister || []).filter(r => ['teacher', 'librarian'].includes(r));
                if (req.body.maxStaff !== undefined)
                    t.maxStaff = Math.min(Math.max(+req.body.maxStaff || 20, 1), 200);
            }
        }
        else if (req.body.action === 'withdraw')
            d.users = d.users.filter(x => x !== t);
        else
            t.suspended = req.body.action === 'suspend';
        log(d, req.user, `${req.body.action} authority of ${t.username}`);
        save(d);
        res.json({ ok: true });
    });

    // Register staff. Super Admin: any staff role, several roles, per-page view/full permissions, and what an admin may register himself.
    // A school admin may register only the roles the Super Admin allowed him (teacher / librarian), in his own school, never with more pages than he has.
    // The system makes the username + password. The sign-in LINK goes to the email; the PASSWORD goes in a separate message (SMS if a phone is given, else a second email).
    app.post('/api/users/staff', auth('superadmin', 'admin'), (req, res) => {
        const d = load(), isSuper = req.user.role === 'superadmin', actor = d.users.find(x => x.username === req.user.username) || {}, { name, role, email, phone, title } = req.body;
        const extra = isSuper ? [...new Set((req.body.extraRoles || []).filter(r => STAFF_ROLES.includes(r) && r !== role))] : [];
        if (!name || !STAFF_ROLES.includes(role))
            return res.status(400).json({ error: 'Name and a role (admin, teacher or librarian) are required' });
        if (!/^\S+@\S+\.\S+$/.test(String(email || '')))
            return res.status(400).json({ error: 'A valid email address is required: the sign-in link is sent there' });
        let schoolId = req.body.schoolId;
        if (!isSuper) {
            if (!(actor.canRegister || []).includes(role))
                return res.status(403).json({ error: 'The Super Administrator has not allowed you to register this role' });
            schoolId = actor.schoolId;
            if (d.users.filter(x => x.createdBy === actor.username).length >= (actor.maxStaff || 20))
                return res.status(400).json({ error: 'You reached the number of staff you may register' });
        }
        const sc = d.schools.find(x => x.id === schoolId);
        if (!sc)
            return res.status(400).json({ error: 'Choose a school' });
        if ([role, ...extra].includes('admin') && d.users.filter(x => x.role === 'admin' && x.schoolId === schoolId).length >= (sc.maxAdmins || 3))
            return res.status(400).json({ error: `${sc.name} already has the maximum of ${sc.maxAdmins || 3} school administrators` });
        const username = genUsername(d, name), perms = normPerms(req.body.perms, pagesFor(role, extra), isSuper ? null : k => levelOf(actor, k));
        const u = {
            name, username, email, phone, title: title || '', lang: ['en', 'om', 'am'].includes(req.body.lang) ? req.body.lang : 'en', notifySms: !!phone, role, schoolId, perms, createdBy: req.user.username
        };
        if (extra.length)
            u.extraRoles = extra;
        if (isSuper && [role, ...extra].includes('admin')) {
            u.canRegister = (req.body.canRegister || []).filter(r => ['teacher', 'librarian'].includes(r));
            u.maxStaff = Math.min(Math.max(+req.body.maxStaff || 20, 1), 200);
        }
        const { token, password } = issueAccess(u);
        d.users.push(u);
        log(d, req.user, `Registered ${[role, ...extra].join('+')} ${username} with ${perms.length} page permissions`);
        save(d);
        res.json({
            ok: true, username, email, passwordVia: sendAccess(u, token, password)
        }); // the password is never shown on screen
    });

    // Forgotten username/password: the Super Admin (or the admin who registered the person) sends a new link + a new password; optional 2FA reset (Super Admin)
    app.post('/api/users/:username/reset-password', auth('superadmin', 'admin'), (req, res) => {
        const d = load(), t = d.users.find(x => x.username === req.params.username);
        if (!t)
            return res.status(404).json({ error: 'Not found' });
        if (req.user.role !== 'superadmin' && t.createdBy !== req.user.username)
            return res.status(403).json({ error: 'You can only manage staff you registered' });
        if (req.body.email && /^\S+@\S+\.\S+$/.test(req.body.email))
            t.email = req.body.email;
        if (!t.email)
            return res.status(400).json({
                error: 'This person has no email address yet. Enter one to send the sign-in link.', needEmail: true
            });
        const { token, password } = issueAccess(t);
        delete fails[t.username.toLowerCase()];
        if (req.body.reset2fa && req.user.role === 'superadmin') {
            delete t.totp;
            delete t.totpPending;
        }
        log(d, req.user, `Reset password${req.body.reset2fa ? ' and two-factor' : ''} of ${t.username}`);
        save(d);
        res.json({
            ok: true, username: t.username, passwordVia: sendAccess(t, token, password)
        });
    });

    // Staff map: teachers and administrators who agreed to share their location are shown to the Super Administrator
    app.post('/api/location/consent', auth('admin', 'teacher'), (req, res) => {
        const d = load(), u = d.users.find(x => x.username === req.user.username);
        u.shareLocation = !!req.body.share;
        if (!u.shareLocation)
            delete u.loc;
        log(d, req.user, u.shareLocation ? 'Agreed to share location' : 'Stopped sharing location');
        save(d);
        res.json({ ok: true });
    });

    app.post('/api/location', auth('admin', 'teacher'), (req, res) => {
        const d = load(), u = d.users.find(x => x.username === req.user.username), { lat, lng, acc } = req.body;
        if (!u.shareLocation)
            return res.status(403).json({ error: 'Location sharing is off' });
        if (!(Math.abs(lat) <= 90 && Math.abs(lng) <= 180))
            return res.status(400).json({ error: 'Invalid position' });
        u.loc = {
            lat: +lat, lng: +lng, acc: Math.round(acc || 0), at: new Date().toISOString()
        };
        save(d);
        res.json({ ok: true });
    });

    app.get('/api/staff-map', auth('superadmin'), (req, res) => {
        const d = load();
        res.json({
            schools: d.schools.filter(x => x.lat), staff: d.users.filter(u => ['admin', 'teacher'].includes(u.role)).map(u => ({
                name: u.name, role: u.role, school: (d.schools.find(x => x.id === u.schoolId) || {}).name, sharing: !!u.shareLocation, loc: u.loc || null
            }))
        });
    });

    app.patch('/api/staff/:username', auth('admin', 'superadmin'), (req, res) => {
        const d = load(), t = sch(req.user, d.users).find(x => x.username === req.params.username && ['teacher', 'librarian'].includes(x.role));
        if (!t)
            return res.status(404).json({ error: 'Not found' });
        if (req.body.department !== undefined)
            t.department = d.settings.departments.includes(req.body.department) ? req.body.department : '';
        if (req.body.attendanceAll !== undefined)
            t.attendanceAll = !!req.body.attendanceAll;
        log(d, req.user, `Staff ${t.name}: department ${t.department || '—'}, attendance for all classes ${!!t.attendanceAll}`);
        save(d);
        res.json({ ok: true });
    });
};
