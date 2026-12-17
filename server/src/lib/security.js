// Password hashing, signed tokens, login lockout / rate limit, TOTP two-factor
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { ROOT } = require('../config');

 // JSON file or MongoDB, chosen by MONGODB_URI
// ---- Security: scrypt password hashing, HMAC-signed tokens, TOTP two-factor ----
const SF = path.join(ROOT, '.secret');

if (!process.env.JWT_SECRET && !fs.existsSync(SF))
    fs.writeFileSync(SF, crypto.randomBytes(32).toString('hex'));

const SECRET = process.env.JWT_SECRET || fs.readFileSync(SF, 'utf8');

const hash = p => {
    const salt = crypto.randomBytes(16).toString('hex');
    return salt + ':' + crypto.scryptSync(String(p), salt, 32).toString('hex');
};

const checkPw = (p, h) => {
    if (!h || !h.includes(':'))
        return false;
    const [salt, k] = h.split(':');
    return crypto.timingSafeEqual(Buffer.from(k, 'hex'), crypto.scryptSync(String(p), salt, 32));
};

const hm = b => crypto.createHmac('sha256', SECRET).update(b).digest('base64url');

const sign = p => {
    const b = Buffer.from(JSON.stringify({
        ...p, exp: Date.now() + 8 * 3600e3
    })).toString('base64url');
    return b + '.' + hm(b);
};

const verify = t => {
    const [b, s] = String(t || '').split('.');
    if (!b || !s || hm(b) !== s)
        return null;
    const p = JSON.parse(Buffer.from(b, 'base64url'));
    return p.exp > Date.now() ? p : null;
};

const fails = {}, hits = {};

 // login lockout (5 wrong passwords = 15 minutes) and request rate limiting
const limited = (ip, key, max, ms) => {
    const k = key + ip, now = Date.now();
    hits[k] = (hits[k] || []).filter(t => now - t < ms);
    hits[k].push(now);
    return hits[k].length > max;
};

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

const b32enc = buf => [...buf].map(x => x.toString(2).padStart(8, '0')).join('').match(/.{1,5}/g).map(c => B32[parseInt(c.padEnd(5, '0'), 2)]).join('');

const b32dec = s => Buffer.from([...s].map(c => B32.indexOf(c).toString(2).padStart(5, '0')).join('').match(/.{8}/g).map(x => parseInt(x, 2)));

const totp = (sec, step) => {
    const b = Buffer.alloc(8);
    b.writeBigUInt64BE(BigInt(step));
    const h = crypto.createHmac('sha1', b32dec(sec)).update(b).digest(), o = h[19] & 15;
    return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, '0');
};

const totpOk = (sec, code) => {
    const t = Math.floor(Date.now() / 30000);
    return [-1, 0, 1].some(i => totp(sec, t + i) === String(code).replace(/\D/g, ''));
};

module.exports = { b32enc, checkPw, fails, hash, hm, limited, sign, totpOk, verify };
