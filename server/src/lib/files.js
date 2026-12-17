// Private file storage: content checks, saving, signed photo links
const fs = require('fs');
const path = require('path');
const { ROOT } = require('../config');
const { hm } = require('./security');

const PRIV = path.join(ROOT, 'private');

fs.mkdirSync(PRIV, { recursive: true });

 // private documents: never served statically
const MAGIC = {
    'application/pdf': [0x25, 0x50, 0x44, 0x46], 'image/png': [0x89, 0x50, 0x4e, 0x47], 'image/jpeg': [0xff, 0xd8, 0xff]
};

const checkContent = (buf, type) => {
    if (!MAGIC[type] || !MAGIC[type].every((b, i) => buf[i] === b))
        throw new Error('The file content does not match its type');
    if (process.env.CLAMAV === '1') {
        const tmp = path.join(require('os').tmpdir(), 'scan-' + Date.now());
        fs.writeFileSync(tmp, buf); // optional antivirus: install ClamAV and set CLAMAV=1
        try {
            require('child_process').execFileSync('clamscan', ['--no-summary', tmp]);
        }
        catch (e) {
            if (e.status === 1)
                throw new Error('Virus detected: file rejected');
        }
        finally {
            fs.unlinkSync(tmp);
        }
    }
};

const saveFile = (dataUrl, name, types) => {
    const m = /^data:([\w/+.-]+);base64,(.+)$/.exec(dataUrl || '');
    if (!m || !types.includes(m[1]))
        throw new Error('File type not allowed');
    const buf = Buffer.from(m[2], 'base64');
    if (buf.length > 10e6)
        throw new Error('File is larger than 10 MB');
    checkContent(buf, m[1]);
    const f = Date.now() + '-' + String(name || 'file').replace(/[^\w.-]/g, '_');
    fs.writeFileSync(path.join(PRIV, f), buf);
    return f;
};

const photoUrl = (d, id) => {
    const s = d.students.find(x => x.id === id);
    if (!s || !s.photo)
        return null;
    const exp = Date.now() + 10 * 60e3;
    return `/api/photo/${s.id}?exp=${exp}&sig=${hm('photo' + s.id + exp)}`;
};

module.exports = { PRIV, checkContent, photoUrl, saveFile };
