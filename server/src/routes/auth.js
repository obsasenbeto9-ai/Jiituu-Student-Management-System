// Sign in, link activation, password, two-factor, forgot/reset, language, profile, invitations
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { load, save } = require('../db');
const { b32enc, checkPw, fails, hash, hm, limited, sign, totpOk } = require('../lib/security');
const { log } = require('../lib/notify');
const { auth } = require('../middleware/auth');
const { outbox } = require('../lib/access');
const { PRIV, saveFile } = require('../lib/files');
const { sendEmail } = require('../lib/mail');

module.exports = app => {
    const staffPhotoLink = u => {
        const exp = Date.now() + 10 * 60e3;
        return `/api/staffphoto/${encodeURIComponent(u.username)}?exp=${exp}&sig=${hm('staffphoto' + u.username + exp)}`;
    };

     // tie-break by chosen subject
    app.post('/api/login', (req, res) => {
        const { username, password } = req.body, d = load(), key = String(username || '').toLowerCase();
        if (limited(req.ip, 'login', 20, 60e3))
            return res.status(429).json({ error: 'Too many requests. Please wait a minute.' });
        const f = fails[key];
        if (f && f.until > Date.now())
            return res.status(429).json({ error: `Too many wrong attempts. Try again in ${Math.ceil((f.until - Date.now()) / 60e3)} minutes.` });
        const fail = (msg, extra) => {
            const n = ((fails[key] || {}).n || 0) + 1;
            fails[key] = {
                n, until: n >= 5 ? Date.now() + 15 * 60e3 : 0
            };
            if (n === 5) {
                log(d, {
                    name: String(username), role: '—', ip: req.ip
                }, 'Account locked for 15 minutes after 5 wrong attempts');
                save(d);
            }
            return res.status(401).json({
                error: msg, ...extra
            });
        };
        let u = d.users.find(x => x.username === username && checkPw(password, x.password));
        const st = d.students.find(s => s.id === username && s.id === password); // students: ID number as user & password
        if (st && st.status === 'Pending')
            return res.status(403).json({ error: 'Your registration has not been approved yet. Please wait for the school.' });
        if (!u && st)
            u = {
                username: st.id, name: st.name, role: 'student', studentId: st.id, schoolId: st.schoolId, lang: st.lang
            };
        if (!u)
            return fail('Wrong username or password');
        if (u.suspended)
            return res.status(403).json({ error: 'Your account is suspended' });
        if (u.totp && !totpOk(u.totp, req.body.code || ''))
            return req.body.code ? fail('Wrong authenticator code', { need2fa: true }) : res.status(401).json({
                need2fa: true, error: 'Enter your 6-digit authenticator code'
            });
        delete fails[key];
        const { password: _, totp: __, totpPending: ___, loc: ____, activation: _____, ...safe } = u, { bio: _b, address: _a, title: _t, ...tok } = safe;
        res.json({
            token: sign(tok), user: {
                ...safe, has2fa: !!u.totp
            }
        });
    });

    app.get('/api/me', auth(), (req, res) => {
        const u = load().users.find(x => x.username === req.user.username);
        if (!u)
            return res.json(req.user);
        const { password, totp, totpPending, loc, activation, ...safe } = u;
        res.json({
            ...safe, has2fa: !!totp
        });
    });

    // The person opens the emailed link and types the password received in the other message
    app.post('/api/activate', (req, res) => {
        if (limited(req.ip, 'activate', 10, 60e3))
            return res.status(429).json({ error: 'Too many requests. Please wait a minute.' });
        const h = crypto.createHash('sha256').update(String(req.body.token || '')).digest('hex'), d = load(), u = d.users.find(x => x.activation && x.activation.h === h);
        if (!u || u.activation.exp < Date.now())
            return res.status(400).json({ error: 'This link is not valid or has expired. Ask the school for a new one.' });
        const key = u.username.toLowerCase(), f = fails[key];
        if (f && f.until > Date.now())
            return res.status(429).json({ error: 'Too many wrong attempts. Try again later.' });
        if (!checkPw(req.body.password, u.password)) {
            const n = ((fails[key] || {}).n || 0) + 1;
            fails[key] = {
                n, until: n >= 5 ? Date.now() + 15 * 60e3 : 0
            };
            return res.status(401).json({ error: 'Wrong password' });
        }
        if (u.suspended)
            return res.status(403).json({ error: 'Your account is suspended' });
        delete fails[key];
        delete u.activation;
        log(d, {
            name: u.name, role: u.role, ip: req.ip
        }, 'Opened the sign-in link');
        save(d);
        const { password: _p, totp: _t, totpPending: _tp, loc: _l, ...safe } = u, { bio: _b, address: _a, title: _ti, ...tok } = safe;
        res.json({
            token: sign(tok), user: {
                ...safe, has2fa: !!u.totp
            }
        });
    });

    if (process.env.TEST_OUTBOX === '1')
        app.get('/api/_outbox', (req, res) => res.json(outbox));

    // Anyone changes their own password (needs the current one)
    app.post('/api/password', auth(), (req, res) => {
        const d = load(), u = d.users.find(x => x.username === req.user.username);
        if (!u)
            return res.status(400).json({ error: 'Not available for this account' });
        const { current, password } = req.body;
        if (!checkPw(current, u.password))
            return res.status(400).json({ error: 'Your current password is wrong' });
        if (String(password || '').length < 8)
            return res.status(400).json({ error: 'The new password needs at least 8 characters' });
        if (password === current)
            return res.status(400).json({ error: 'Choose a different password' });
        u.password = hash(password);
        delete u.mustChange;
        log(d, req.user, 'Changed own password');
        save(d);
        res.json({ ok: true });
    });

    // Staff profile photo
    app.post('/api/profile/photo', auth(), (req, res) => {
        const d = load(), u = d.users.find(x => x.username === req.user.username);
        if (!u)
            return res.status(400).json({ error: 'Not available for this account' });
        let f;
        try {
            f = saveFile(req.body.photo, 'staff-' + u.username + '.jpg', ['image/png', 'image/jpeg']);
        }
        catch (e) {
            return res.status(400).json({ error: e.message });
        }
        if (u.photo && u.photo !== f)
            fs.rm(path.join(PRIV, u.photo), () => { });
        u.photo = f;
        log(d, req.user, 'Updated profile photo');
        save(d);
        res.json({ ok: true });
    });

    app.get('/api/staffphotolink/:username', auth(), (req, res) => {
        const d = load(), t = d.users.find(x => x.username === req.params.username);
        if (!t || !t.photo || !(req.user.username === t.username || req.user.role === 'superadmin' || (req.user.role === 'admin' && req.user.schoolId === t.schoolId)))
            return res.status(404).json({ error: 'No photo' });
        res.json({ url: staffPhotoLink(t) });
    });

    app.get('/api/staffphoto/:username', (req, res) => {
        const t = load().users.find(x => x.username === req.params.username);
        if (!t || !t.photo || !(req.query.exp > Date.now() && hm('staffphoto' + t.username + req.query.exp) === req.query.sig))
            return res.status(403).end();
        res.sendFile(path.join(PRIV, t.photo));
    });

    // Two-factor authentication (TOTP, works with Google Authenticator)
    app.post('/api/2fa/setup', auth(), (req, res) => {
        const d = load(), u = d.users.find(x => x.username === req.user.username);
        if (!u)
            return res.status(400).json({ error: 'Not available for this account' });
        u.totpPending = b32enc(crypto.randomBytes(20));
        save(d);
        res.json({
            secret: u.totpPending, url: `otpauth://totp/JIITUU:${u.username}?secret=${u.totpPending}&issuer=JIITUU`
        });
    });

    app.post('/api/2fa/enable', auth(), (req, res) => {
        const d = load(), u = d.users.find(x => x.username === req.user.username);
        if (!u?.totpPending || !totpOk(u.totpPending, req.body.code))
            return res.status(400).json({ error: 'Wrong code, try again' });
        u.totp = u.totpPending;
        delete u.totpPending;
        log(d, req.user, 'Enabled two-factor authentication');
        save(d);
        res.json({ ok: true });
    });

    // Password recovery by email
    const resets = {};

    app.post('/api/forgot', (req, res) => {
        if (limited(req.ip, 'forgot', 5, 10 * 60e3))
            return res.status(429).json({ error: 'Too many requests. Try again later.' });
        const d = load(), u = d.users.find(x => x.username === req.body.username);
        if (u && u.email) {
            const t = crypto.randomBytes(24).toString('hex');
            resets[crypto.createHash('sha256').update(t).digest('hex')] = {
                user: u.username, exp: Date.now() + 30 * 60e3
            };
            sendEmail(u.email, 'Reset your JIITUU password', `Open this link within 30 minutes: ${process.env.BASE_URL || 'http://localhost:3000'}/#reset=${t}`);
        }
        res.json({
            ok: true, message: 'If the account has an email address, a reset link has been sent.'
        }); // same answer either way
    });

    app.post('/api/reset', (req, res) => {
        const k = crypto.createHash('sha256').update(String(req.body.token)).digest('hex'), r = resets[k];
        if (!r || r.exp < Date.now())
            return res.status(400).json({ error: 'This link is invalid or expired' });
        if (String(req.body.password || '').length < 8)
            return res.status(400).json({ error: 'Use at least 8 characters' });
        const d = load(), u = d.users.find(x => x.username === r.user);
        u.password = hash(req.body.password);
        delete resets[k];
        log(d, {
            name: u.name, role: u.role, schoolId: u.schoolId
        }, 'Reset password by email');
        save(d);
        res.json({ ok: true });
    });

    // Each person (admin, teacher, parent, student ...) keeps their own interface language: en, om (Afaan Oromoo) or am (Amharic)
    app.put('/api/language', auth(), (req, res) => {
        const lang = String((req.body || {}).lang || '');
        if (!['en', 'om', 'am'].includes(lang))
            return res.status(400).json({ error: 'Unknown language' });
        const d = load(), who = d.users.find(x => x.username === req.user.username) || (req.user.studentId && d.students.find(x => x.id === req.user.studentId));
        if (!who)
            return res.status(400).json({ error: 'Not available' });
        who.lang = lang;
        save(d);
        res.json({
            ok: true, lang
        });
    });

    app.put('/api/profile', auth(), (req, res) => {
        const d = load(), u = d.users.find(x => x.username === req.user.username);
        if (!u)
            return res.status(400).json({ error: 'Not available' });
        ['email', 'phone'].forEach(k => {
            if (req.body[k] !== undefined)
                u[k] = req.body[k];
        });
        ['title', 'bio', 'address'].forEach(k => {
            if (req.body[k] !== undefined)
                u[k] = String(req.body[k]).slice(0, k === 'bio' ? 500 : 120);
        });
        u.notifyEmail = !!req.body.notifyEmail;
        u.notifySms = !!req.body.notifySms;
        save(d);
        res.json({ ok: true });
    });

    // Invite by email: the invited person sets their own password
    app.post('/api/invite', auth('superadmin', 'admin'), (req, res) => {
        const d = load(), { name, email, role } = req.body, schoolId = req.user.role === 'admin' ? req.user.schoolId : req.body.schoolId;
        if (!name || !email)
            return res.status(400).json({ error: 'Name and email are required' });
        if (req.user.role === 'admin' && role !== 'parent')
            return res.status(403).json({ error: 'School administrators can invite parents only' });
        if (role === 'admin') {
            if (req.user.role !== 'superadmin')
                return res.status(403).json({ error: 'Only the Super Administrator registers school administrators' });
            const sc = d.schools.find(x => x.id === schoolId);
            if (!sc)
                return res.status(400).json({ error: 'Choose a school' });
            if (d.users.filter(x => x.role === 'admin' && x.schoolId === schoolId).length >= (sc.maxAdmins || 3))
                return res.status(400).json({ error: `${sc.name} already has the maximum of ${sc.maxAdmins || 3} school administrators` });
        }
        if (d.users.some(u => u.username === email))
            return res.status(400).json({ error: 'This email is already registered' });
        d.users.push({
            name, username: email, email, role, schoolId, password: hash(crypto.randomBytes(16).toString('hex')), ...(role === 'parent' ? { children: [] } : {})
        });
        const t = crypto.randomBytes(24).toString('hex');
        resets[crypto.createHash('sha256').update(t).digest('hex')] = {
            user: email, exp: Date.now() + 7 * 864e5
        };
        sendEmail(email, 'You are invited to JIITUU', `Hello ${name}, set your password within 7 days: ${process.env.BASE_URL || 'http://localhost:3000'}/#reset=${t}`);
        log(d, req.user, `Invited ${email} as ${role}`);
        save(d);
        res.json({ ok: true });
    });
};
