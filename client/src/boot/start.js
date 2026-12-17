// Sign-in link, password reset link, session restore
$('#forgot').onclick = async () => {
    const u = prompt('Your username');
    if (u) {
        const r = await fetch('/api/forgot', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: u })
        }).then(x => x.json());
        $('#lerr').textContent = r.message;
    }
};

const at = (location.hash.match(/^#activate=(\w+)/) || [])[1];

// sign-in link from the email + password from the other message
if (at) {
    $('#actD').showModal();
    $('#actF').onsubmit = async (e) => {
        e.preventDefault();
        try {
            const d = await api('/activate', {
                method: 'POST', body: {
                    token: at, password: new FormData(e.target).get('password')
                }
            });
            token = sessionStorage.token = d.token;
            me = d.user;
            sessionStorage.me = JSON.stringify(me);
            $('#actD').close();
            history.replaceState(null, '', '/');
            if (me.lang)
                I18N.set(me.lang, false);
            start();
        }
        catch (x) {
            $('#aerr').textContent = x.message;
        }
    };
}

const rt = (location.hash.match(/^#reset=(\w+)/) || [])[1];

if (rt) {
    $('#resetD').showModal();
    $('#resetF').onsubmit = async (e) => {
        e.preventDefault();
        const r = await fetch('/api/reset', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
                token: rt, password: new FormData(e.target).get('password')
            })
        }).then(x => x.json());
        if (r.error)
            $('#rerr').textContent = r.error;
        else {
            $('#resetD').close();
            history.replaceState(null, '', '/');
            openLogin();
            $('#lerr').textContent = 'Password changed. Please sign in.';
        }
    };
}

new MutationObserver(loadPhotos).observe($('#view'), {
    childList: true, subtree: true
});

const vc = (location.hash.match(/^#verify=(\w+)/) || [])[1];

if (vc)
    fetch('/api/transcript-verify/' + vc).then(r => r.json()).then(r => {
        $('#verOut').innerHTML = r.valid ? `<p><span class="pill Approved">Genuine</span></p><p><b>${esc(r.name)}</b><br>${esc(r.school)}<br>${r.type === 'boarding' ? 'Grades 7–8 transcript' : 'Grades 9–12 transcript'} issued ${esc(r.issuedAt)}${r.complete ? '' : '<br><small>Issued as incomplete.</small>'}</p>` : '<p><span class="pill Rejected">Not found</span> This code was not issued by this system.</p>';
        $('#verD').showModal();
    });

if (token && me) {
    if (me.lang)
        I18N.set(me.lang, false);
    start();
}
