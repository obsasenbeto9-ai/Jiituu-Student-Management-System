// Sign-in link + password sent in two separate messages (English, Afaan Oromoo, Amharic)
const crypto = require('crypto');
const { sendEmail, sendSms } = require('./mail');
const { genPassword } = require('./credentials');
const { hash } = require('./security');

const outbox = [];

 // only filled when TEST_OUTBOX=1 (automatic tests)
const deliver = (kind, to, subject, text) => {
    if (process.env.TEST_OUTBOX === '1')
        outbox.push({
            kind, to, subject, text
        });
    if (kind === 'email')
        sendEmail(to, subject, text);
    else
        sendSms(to, text);
};

// The sign-in link and the password go in two separate messages, in the person's language (English, Afaan Oromoo, Amharic)
const MSG = {
    en: {
        link: (u, l) => ['Your JIITUU account', `Hello ${u.name}, an account was created for you.\nUsername: ${u.username}\nOpen this link to sign in (valid for 7 days): ${l}\nYour password comes in a separate message.`], pass: u => [`Your JIITUU password`, `JIITUU password for ${u.username}: ${u.pw}\nUse it on the sign-in link we emailed you. Choose your own password after you sign in.`]
    },
    om: {
        link: (u, l) => ['Herrega JIITUU kee', `Akkam ${u.name}, herregni siif banameera.\nMaqaa fayyadamaa: ${u.username}\nLinkii kanaan seenuuf banii (guyyaa 7 tura): ${l}\nJechi darbii ergaa adda ta'een siif ergama.`], pass: u => [`Jecha darbii JIITUU`, `Jecha darbii JIITUU ${u.username}: ${u.pw}\nLinkii imeelii siif ergameen seenuuf fayyadami. Erga seentee booda jecha darbii mataa kee filadhu.`]
    },
    am: {
        link: (u, l) => ['የJIITUU መለያዎ', `ሰላም ${u.name}፣ መለያ ተከፍቶልዎታል።\nየተጠቃሚ ስም፡ ${u.username}\nለመግባት ይህን አገናኝ ይክፈቱ (ለ7 ቀናት የሚያገለግል)፡ ${l}\nየይለፍ ቃልዎ በተለየ መልእክት ይላካል።`], pass: u => [`የJIITUU የይለፍ ቃል`, `የJIITUU የይለፍ ቃል ለ${u.username}፡ ${u.pw}\nበኢሜይል በተላከልዎት አገናኝ ላይ ይጠቀሙት። ከገቡ በኋላ የራስዎን የይለፍ ቃል ይምረጡ።`]
    }
};

const issueAccess = u => {
    const token = crypto.randomBytes(24).toString('hex'), password = genPassword();
    u.password = hash(password);
    u.mustChange = true;
    u.activation = {
        h: crypto.createHash('sha256').update(token).digest('hex'), exp: Date.now() + 7 * 864e5
    };
    return {
        token, password
    };
};

const sendAccess = (u, token, password) => {
    const m = MSG[['om', 'am'].includes(u.lang) ? u.lang : 'en'], [s1, t1] = m.link(u, `${process.env.BASE_URL || 'http://localhost:3000'}/#activate=${token}`), [s2, t2] = m.pass({
        ...u, pw: password
    });
    deliver('email', u.email, s1, t1);
    if (u.phone)
        deliver('sms', u.phone, null, t2);
    else
        deliver('email', u.email, s2, t2);
    return u.phone ? 'sms' : 'email';
};

module.exports = { issueAccess, outbox, sendAccess };
