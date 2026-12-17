// Email (SMTP) and SMS delivery

// Email (SMTP via nodemailer) and SMS (HTTP provider) — configured with environment variables, see README
let mailer = null;

try {
    if (process.env.SMTP_HOST)
        mailer = require('nodemailer').createTransport({
            host: process.env.SMTP_HOST, port: +process.env.SMTP_PORT || 587,
            secure: process.env.SMTP_PORT === '465', auth: {
                user: process.env.SMTP_USER, pass: process.env.SMTP_PASS
            }
        });
}
catch {
    console.warn('Run npm install to enable email');
}

const sendEmail = (to, subject, text) => {
    if (!to)
        return;
    if (!mailer)
        return console.log(`[email to ${to}] ${subject}: ${text}`);
    mailer.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject, text
    }).catch(e => console.error('Email failed:', e.message));
};

const sendSms = (to, text) => {
    if (!to || !process.env.SMS_URL)
        return;
    fetch(process.env.SMS_URL, {
        method: 'POST', headers: {
            'Content-Type': 'application/json', Authorization: 'Bearer ' + (process.env.SMS_TOKEN || '')
        }, body: JSON.stringify({
            to, message: text, sender: process.env.SMS_SENDER || 'JIITUU'
        })
    })
        .catch(e => console.error('SMS failed:', e.message));
};

module.exports = { sendEmail, sendSms };
