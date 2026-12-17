// Authentication, role check, page permissions, two-factor and first-login password gates
const { load } = require('../db');
const { verify } = require('../lib/security');
const { PERM_AREA } = require('../lib/perms');

const auth = (...roles) => (req, res, next) => {
    const u = verify((req.headers.authorization || '').replace('Bearer ', '') || req.query.t);
    if (!u)
        return res.status(401).json({ error: 'Please sign in' });
    if (u.role !== 'student') {
        const db = load().users.find(x => x.username === u.username); // withdrawal takes effect immediately
        if (!db || db.suspended)
            return res.status(401).json({ error: 'Your access has been suspended or withdrawn' });
        if (db.mustChange && !['password', 'me', '2fa', 'language', 'stream'].includes(req.path.split('/')[2]))
            return res.status(403).json({
                error: 'Please choose a new password before you continue', mustChange: true
            }); // first sign-in with a generated password
        if (['superadmin', 'admin'].includes(u.role) && !db.totp && process.env.REQUIRE_2FA !== 'false' && !req.path.startsWith('/api/2fa') && !['password', 'me'].includes(req.path.split('/')[2]))
            return res.status(403).json({
                error: 'Set up two-factor authentication to continue', setup2fa: true
            });
    } // required for administrators (section 13)
    if (u.role !== 'student') {
        const db = load().users.find(x => x.username === u.username), area = req.path.split('/')[2];
        if ((db.denied || []).some(k => k === area || k === area + ':' + (req.method === 'GET' ? 'read' : 'write')))
            return res.status(403).json({ error: 'This area was switched off for your account' }); // per-permission switch
        if (u.role !== 'superadmin' && Array.isArray(db.perms)) {
            const need = PERM_AREA[area] || (area === 'settings' && req.method !== 'GET' ? 'settings' : null);
            if (need && !(db.perms.includes(need) || (db.perms.includes(need + ':read') && req.method === 'GET')))
                return res.status(403).json({ error: 'The Super Administrator has not given you permission for this page' });
        } // page permissions
        if (roles.length) {
            const m = [u.role, ...(db.extraRoles || [])].find(r => roles.includes(r));
            if (!m)
                return res.status(403).json({ error: 'Not allowed for your role' });
            u.role = m;
        }
    } // a person can hold several roles
    else if (roles.length && !roles.includes(u.role))
        return res.status(403).json({ error: 'Not allowed for your role' });
    u.ip = req.ip;
    req.user = u;
    next();
};

module.exports = { auth };
