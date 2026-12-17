// Toasts, files, pagination, photos, small boxes
const toast = t => {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = '🔔 ' + t;
    document.body.append(el);
    setTimeout(() => el.remove(), 5000);
};

const readFile = f => new Promise(r => {
    const rd = new FileReader();
    rd.onload = () => r(rd.result);
    rd.readAsDataURL(f);
});

const paginate = () => document.querySelectorAll('#view table').forEach(t => {
    const rows = [...t.querySelectorAll('tr')].slice(1);
    if (rows.length <= 25)
        return;
    rows.slice(25).forEach(r => r.classList.add('hide'));
    const b = document.createElement('button');
    b.className = 'ghost small noprint';
    b.textContent = `Show all ${rows.length} rows`;
    b.onclick = () => {
        rows.forEach(r => r.classList.remove('hide'));
        b.remove();
    };
    t.parentElement.append(b);
});

document.addEventListener('click', async (e) => {
    const f = e.target.dataset && e.target.dataset.file;
    if (!f)
        return;
    e.preventDefault();
    const w = window.open('', '_blank'); // short-lived signed link
    try {
        w.location = (await api('/filelink/' + f)).url;
    }
    catch (x) {
        w.close();
        alert(x.message);
    }
});

const photoToJpeg = file => new Promise((ok, no) => {
    const img = new Image();
    img.onload = () => {
        const W = 450, H = 600, c = document.createElement('canvas');
        c.width = W;
        c.height = H;
        const x = c.getContext('2d'), k = Math.max(W / img.width, H / img.height), w = img.width * k, h = img.height * k;
        x.fillStyle = '#fff';
        x.fillRect(0, 0, W, H);
        x.drawImage(img, (W - w) / 2, (H - h) / 2.6, w, h);
        ok(c.toDataURL('image/jpeg', .88));
    };
    img.onerror = () => no(new Error('This file is not a picture'));
    img.src = URL.createObjectURL(file);
});

const saveBlob = (blob, name) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
};

const downloadPdf = async (url, name) => {
    const r = await fetch('/api' + url, { headers: { Authorization: 'Bearer ' + token } });
    if (!r.ok)
        throw new Error((await r.json()).error);
    saveBlob(await r.blob(), name);
};

const b64Blob = b => new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))], { type: 'application/pdf' });

const roles = () => [me.role, ...(me.extraRoles || [])];

const isAdmin = () => roles().some(r => ['admin', 'superadmin'].includes(r));

const loadPhotos = () => document.querySelectorAll('img[data-photo]').forEach(async (i) => {
    if (i.getAttribute('src'))
        return;
    try {
        i.src = (await api('/photolink/' + i.dataset.photo)).url;
    }
    catch { }
});

const photoBox = async () => {
    const [s] = await api('/students');
    if (!s)
        return '';
    return `<div class="box" id="phBox"><h3>${s.photo ? 'Your ID card' : 'Upload your photo to get your ID card'}</h3>
  <p class="who">${s.photo ? 'Your photo is saved. You can download your ID card again or change the photo.' : 'Use a clear passport-style picture of your face (JPG or PNG). Your ID card is created as a PDF right after you upload it.'}</p>
  <form class="inline" id="phF"><input type="file" name="photo" accept="image/png,image/jpeg" required><button class="btn">${s.photo ? 'Change photo & get PDF' : 'Upload photo & get ID card'}</button>${s.photo ? '<button type="button" class="ghost" id="phPdf">Download ID card PDF</button>' : ''}</form><p class="who" id="phMsg"></p></div>`;
};

const avatar = (t, size = 64) => `<span style="display:inline-grid;place-items:center;width:${size}px;height:${size}px;border-radius:50%;overflow:hidden;background:var(--pri);color:var(--pri-ink);font:700 ${size / 2.8}px Figtree;flex:none">${t.photo ? `<img src="${t.photo}" alt="" style="width:100%;height:100%;object-fit:cover">` : esc(String(t.name).split(' ').map(w => w[0]).join('').slice(0, 2))}</span>`;

const topBox = async () => {
    const t = await api('/top3'), m = ['🥇', '🥈', '🥉'];
    if (!t.length)
        return '';
    return `<div class="box"><h3>Top achievers · ${esc((await api('/settings')).semester)}</h3><div style="display:flex;flex-wrap:wrap;gap:16px">${t.map((x, i) => `<div style="display:flex;gap:12px;align-items:center;min-width:220px">${avatar(x, 64)}<div><div style="font-size:20px">${m[i]} <b>${x.average}</b></div><b>${esc(x.name)}</b><div class="who">Grade ${esc(x.grade)}${esc(x.section)}</div></div></div>`).join('')}</div></div>`;
};

const familyBox = async () => {
    const f = await api('/family');
    if (f.role === 'student')
        return `<div class="box" style="max-width:480px"><h3>My parents / guardians</h3>${f.parents.length ? f.parents.map(p => `<p><b>${esc(p.name)}</b>${p.phone ? ' · ' + esc(p.phone) : ''}${p.email ? ' · ' + esc(p.email) : ''}</p>`).join('') : '<p class="who">No parent is linked yet. Ask your parent to sign in and link you, or tell the school office.</p>'}</div>`;
    return `<div class="box" style="max-width:480px"><h3>My children</h3>${f.children.map(c => `<p><b>${esc(c.name)}</b> · <span class="mono">${c.id}</span> · Grade ${esc(c.grade)}${esc(c.section)}</p>`).join('') || '<p class="who">No student is linked yet.</p>'}
  ${f.pending.map(p => `<p class="who">Waiting for school approval: ${esc(p.id)}</p>`).join('')}
  <form class="inline" id="famF"><input name="studentId" placeholder="Student ID number e.g. JT-1001" required><button class="btn">Ask the school to link</button></form><p class="who" id="famMsg">The school administrator checks and approves the link.</p></div>`;
};
