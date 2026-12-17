// Language, theme, landing page, logo, sign in / sign out
I18N.onChange = l => {
    if (me) {
        me.lang = l;
        sessionStorage.me = JSON.stringify(me);
        if (token)
            api('/language', {
                method: 'PUT', body: { lang: l }
            }).catch(() => { });
    }
};

$('#theme').onclick = () => {
    const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    localStorage.theme = t;
};

$('#feat').innerHTML = [['🪪', 'Digital ID with QR', 'Printable student cards verified by a signed token.'], ['📊', 'Marks & ranking', 'Automatic averages, ranks and report cards.'],
    ['🗓️', 'Attendance & timetable', 'Daily attendance with parent alerts.'], ['✉️', 'Permissions', 'Apply online, track from Pending to Approved.'],
    ['📚', 'Digital library', 'Books and past papers managed by librarians.'], ['🏅', 'Top 3 celebration', 'Gold, silver and bronze achievers each semester.']]
    .map(([i, h, p]) => `<div><i>${i}</i><h3>${h}</h3><p>${p}</p></div>`).join('');

const setLogo = () => {
    const a = $('.logo');
    let i = a.querySelector('img');
    if (!i) {
        i = document.createElement('img');
        i.alt = '';
        i.style.cssText = 'height:34px;vertical-align:middle;margin-right:8px;border-radius:6px';
        i.onerror = () => i.remove();
        a.prepend(i);
    }
    i.src = '/api/logo?v=' + Date.now();
};

setLogo();

window.openLogin = () => $('#login').showModal();

$('#loginBtn').onclick = openLogin;

$('#loginForm').onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    try {
        const d = await api('/login', {
            method: 'POST', body: Object.fromEntries(f)
        });
        token = sessionStorage.token = d.token;
        me = d.user;
        sessionStorage.me = JSON.stringify(me);
        $('#login').close();
        if (me.lang)
            I18N.set(me.lang, false);
        else if (I18N.get() !== 'en')
            I18N.onChange(I18N.get());
        start();
    }
    catch (x) {
        $('#lerr').textContent = x.message;
        if (x.need2fa)
            $('#codeL').classList.remove('hide');
    }
};

$('#logout').onclick = () => {
    sessionStorage.clear();
    location.reload();
};
