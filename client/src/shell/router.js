// Start after sign-in, open a page, forced password change
// pages the Super Admin allowed
async function start() {
    try {
        const m = await api('/me');
        me = {
            ...me, ...m
        };
        sessionStorage.me = JSON.stringify(me);
    }
    catch { } // pick up permission changes made since sign-in
    $('#landing').classList.add('hide');
    $('#app').classList.remove('hide');
    $('#loginBtn').classList.add('hide');
    $('#logout').classList.remove('hide');
    $('#nav').innerHTML = navKeys().map(k => `<button data-k="${k}">${me.role !== 'admin' && k === 'students' && ['student', 'parent'].includes(me.role) ? 'My record' : MENU[k]}</button>`).join('');
    $('#nav').onclick = e => e.target.dataset.k && show(e.target.dataset.k);
    show('dashboard');
    if (me.shareLocation && roles().some(r => ['teacher', 'admin'].includes(r)))
        startSharing();
    const es = new EventSource('/api/stream?t=' + token);
    es.onmessage = e => toast(JSON.parse(e.data).text);
}

async function show(k) {
    clearInterval(window._mapTimer);
    $('#view').onchange = null;
    document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.k === k));
    try {
        $('#view').innerHTML = await views[k]();
        bind[k]?.();
        paginate();
    }
    catch (x) {
        if (x.setup2fa) {
            $('#view').innerHTML = '<h2>Two-factor authentication required</h2><div class="box" id="tfa"><p class="who">Administrators must protect their account with an authenticator app before continuing.</p><button class="btn" id="tfaBtn">Set up 2FA</button></div>';
            return bind.dashboard();
        }
        if (x.mustChange) {
            $('#view').innerHTML = pwBox(true);
            return bind.profile();
        }
        $('#view').innerHTML = `<p class="err">${esc(x.message)}</p>`;
    }
}

const pwBox = first => `<div class="box" style="max-width:480px"><h3>${first ? 'Choose your own password' : 'Change password'}</h3>${first ? '<p class="who">You signed in with a password made by the system. Choose a new password to continue.</p>' : ''}<form id="pwF" style="display:grid;gap:10px"><label>Current password<input name="current" type="password" required></label><label>New password (8+ characters)<input name="password" type="password" minlength="8" required></label><button class="btn">Save new password</button></form></div>`;
