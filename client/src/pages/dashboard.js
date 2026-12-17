// Page: dashboard
Object.assign(views, {
async dashboard() {
        const s = await api('/stats'), a = await api('/announcements');
        return `<h2>Hello, ${esc(me.name.split(' ')[0])}</h2><p class="who">Signed in as ${me.role}</p><div class="stats">
    <div class="stat"><b>${s.students}</b><span>Students</span></div><div class="stat"><b>${s.pending}</b><span>Pending permissions</span></div>
    <div class="stat"><b>${s.books}</b><span>Library resources</span></div><div class="stat"><b>${s.attendance}%</b><span>Attendance this week</span></div></div>
    ${me.role === 'student' ? await photoBox() : ''}${await topBox().catch(() => '')}
    ${me.role !== 'student' && !me.has2fa ? `<div class="box" id="tfa"><h3>Protect your account</h3><p class="who">${['superadmin', 'admin'].includes(me.role) ? 'Two-factor authentication is required for administrators.' : 'Turn on two-factor authentication.'}</p><button class="btn" id="tfaBtn">Set up 2FA</button></div>` : ''}<div class="box"><h3>Announcements</h3>${isAdmin() ? '<form class="inline" id="ann"><input name="title" placeholder="New announcement" required><button class="btn">Publish</button></form>' : ''}${a.map(x => `<p>${esc(x.title)} <span class="pill">${x.date}</span></p>`).join('')}</div>`;
    }
});

Object.assign(bind, {
dashboard: () => {
        const pf = $('#phF');
        if (pf) {
            pf.onsubmit = async (e) => {
                e.preventDefault();
                const f = pf.photo.files[0];
                if (!f)
                    return;
                const m = $('#phMsg');
                m.textContent = 'Uploading…';
                try {
                    const r = await api('/my/photo', {
                        method: 'POST', body: { photo: await photoToJpeg(f) }
                    });
                    if (r.pdf)
                        saveBlob(b64Blob(r.pdf), `id-card-${me.studentId}.pdf`);
                    toast('Photo saved. Your ID card PDF is ready.');
                    show('dashboard');
                }
                catch (x) {
                    m.textContent = x.message;
                }
            };
            const pb = $('#phPdf');
            if (pb)
                pb.onclick = () => downloadPdf(`/students/${me.studentId}/idcard.pdf`, `id-card-${me.studentId}.pdf`).catch(x => alert(x.message));
        }
        onForm('#ann', async (b) => {
            await api('/announcements', {
                method: 'POST', body: b
            });
            show('dashboard');
        });
        const b = $('#tfaBtn');
        if (b)
            b.onclick = async () => {
                const r = await api('/2fa/setup', { method: 'POST' });
                $('#tfa').innerHTML = `<h3>Scan with Google Authenticator</h3><p class="who">1. Open Google Authenticator and scan the QR code (or type the key). 2. Type the 6-digit code it shows and press <b>Verify and continue</b>.</p><div id="tfaq" style="background:#fff;padding:8px;width:fit-content;border-radius:8px"></div><p class="mono">${r.secret}</p><form class="inline" id="tfaF"><input name="code" placeholder="6-digit code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" required><button class="btn">Verify and continue</button></form><p class="err" id="tfaErr"></p>`;
                try {
                    new QRCode($('#tfaq'), {
                        text: r.url, width: 160, height: 160
                    });
                }
                catch {
                    $('#tfaq').outerHTML = '<p class="who">The QR code could not load. In Google Authenticator choose “Enter a setup key” and type the key below.</p>';
                }
                $('#tfaF').onsubmit = async (e) => {
                    e.preventDefault();
                    const btn = e.target.querySelector('button');
                    btn.disabled = true;
                    $('#tfaErr').textContent = '';
                    try {
                        await api('/2fa/enable', {
                            method: 'POST', body: { code: e.target.code.value.replace(/\D/g, '') }
                        });
                        me.has2fa = true;
                        sessionStorage.me = JSON.stringify(me);
                        $('#tfa').innerHTML = '<p>✓ Verified. Two-factor authentication is on. Continuing…</p>';
                        setTimeout(() => show('dashboard'), 900);
                    }
                    catch (x) {
                        $('#tfaErr').textContent = x.message;
                        btn.disabled = false;
                    }
                };
            };
    }
});
