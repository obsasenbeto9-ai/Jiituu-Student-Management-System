// Notifications, audit log helpers
const { today } = require('./scope');
const { push } = require('./realtime');
const { sendEmail, sendSms } = require('./mail');

const notify = (d, to, text) => {
    d.notifications.unshift({
        id: Date.now() + Math.random(), to, text, date: today()
    });
    push(to, text);
    const u = d.users.find(x => x.username === to);
    if (u && u.notifyEmail !== false)
        sendEmail(u.email, 'JIITUU notification', text);
    if (u && u.notifySms)
        sendSms(u.phone, 'JIITUU: ' + text);
};

const log = (d, u, action) => d.audit.unshift({
    who: u.name, role: u.role, action, ip: u.ip, at: new Date().toISOString().slice(0, 16).replace('T', ' '), schoolId: u.schoolId
});

const notifyAdmins = (d, schoolId, text) => d.users.filter(u => u.role === 'admin' && u.schoolId === schoolId).forEach(u => notify(d, u.username, text));

const parentsOf = (d, id) => d.users.filter(x => x.children?.includes(id)).map(x => x.username);

module.exports = { log, notify, notifyAdmins, parentsOf };
