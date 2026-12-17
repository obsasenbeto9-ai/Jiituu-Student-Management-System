// Generated usernames and passwords
const crypto = require('crypto');

const genPassword = (n = 10) => {
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    let p;
    do {
        p = Array.from({ length: n }, () => A[crypto.randomInt(A.length)]).join('');
    } while (!/[a-z]/.test(p) || !/[A-Z]/.test(p) || !/\d/.test(p));
    return p;
};

const genUsername = (d, name) => {
    const base = String(name).normalize('NFD').replace(/[^\w\s]/g, '').trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z0-9]/g, '') || 'user';
    let u;
    do {
        u = base + crypto.randomInt(100, 1000);
    } while (d.users.some(x => x.username === u) || d.students.some(x => x.id === u));
    return u;
};

module.exports = { genPassword, genUsername };
