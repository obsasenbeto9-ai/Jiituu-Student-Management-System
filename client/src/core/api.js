// Calls to the server
const api = async (url, opt = {}) => {
    const r = await fetch('/api' + url, {
        ...opt, headers: {
            'Content-Type': 'application/json', Authorization: 'Bearer ' + token
        }, body: opt.body && JSON.stringify(opt.body)
    });
    const d = await r.json();
    if (!r.ok) {
        const e = new Error(d.error);
        e.need2fa = d.need2fa;
        e.setup2fa = d.setup2fa;
        e.mustChange = d.mustChange;
        e.needEmail = d.needEmail;
        throw e;
    }
    return d;
};
