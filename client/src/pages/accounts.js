// Page: accounts
Object.assign(views, {
async accounts() {
        const sup = me.role === 'superadmin', [u, sc] = await Promise.all([api('/users'), api('/schools')]), mine = sup ? ['admin', 'teacher', 'librarian'] : (me.canRegister || []);
        return `<h2>Accounts</h2><div class="box"><h3>Register staff</h3><p class="who">Enter the person's details. The system makes the username and password. The sign-in link goes to the email; the password goes in a separate message (SMS if a phone is given, otherwise a second email).</p><form id="stF" style="display:grid;gap:10px"><div class="inline"><input name="name" placeholder="Full name" required><input name="title" placeholder="Job title (optional)"><input name="email" type="email" placeholder="Email (sign-in link)" required><input name="phone" placeholder="Phone (password by SMS)"><select name="lang" data-i18n-skip aria-label="Language of the messages"><option value="en">English</option><option value="om">Afaan Oromoo</option><option value="am">አማርኛ</option></select><select name="role" id="stRole">${mine.map(r => `<option>${r}</option>`).join('')}</select>${sup ? `<select name="schoolId">${sc.map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select>` : ''}</div>${sup ? '<div id="stExtra" class="inline" style="flex-wrap:wrap"></div><div id="stCR" class="inline hide" style="flex-wrap:wrap"></div>' : ''}<div id="stPerms" class="inline" style="flex-wrap:wrap"></div><button class="btn">Register & send sign-in</button></form><div id="stOut"></div></div>
    ${sup ? `<h3>Other accounts</h3><form class="inline" id="addU"><input name="name" placeholder="Full name" required><input name="username" placeholder="Username" required><input name="password" placeholder="Password" required><input name="email" type="email" placeholder="Email"><input name="phone" placeholder="Phone (SMS)"><select name="role">${['admin', 'teacher', 'librarian', 'parent'].map(r => `<option>${r}</option>`).join('')}</select><select name="schoolId">${sc.map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select><button class="btn">Create</button></form>
    <form class="inline" id="invF"><input name="name" placeholder="Name" required><input name="email" type="email" placeholder="Email to invite" required><select name="role">${['admin', 'teacher', 'librarian', 'parent'].map(r => `<option>${r}</option>`).join('')}</select><select name="schoolId">${sc.map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select><button class="btn">Invite by email</button></form>` : ''}
    <div class="box"><table><tr><th>Name</th><th>Username</th><th>Role</th><th>School</th><th>Status</th><th></th></tr>${u.map(x => {
            const ex = (x.extraRoles || []).join(','), staff = ['admin', 'teacher', 'librarian'].includes(x.role), a = (k, t) => `<button class="ghost small" data-u="${esc(x.username)}" data-a="${k}">${t}</button>`;
            return `<tr><td>${esc(x.name)}${x.title ? `<div class="who">${esc(x.title)}</div>` : ''}</td><td class="mono">${esc(x.username)}</td><td>${x.role}${ex ? ' + ' + ex.split(',').join(' + ') : ''}</td><td>${esc((sc.find(s => s.id === x.schoolId) || {}).name || 'All schools')}</td><td><span class="pill ${x.suspended ? 'Rejected' : 'Approved'}">${x.suspended ? 'Suspended' : 'Active'}</span></td><td>${a(x.suspended ? 'restore' : 'suspend', x.suspended ? 'Restore' : 'Suspend')}
      ${sup ? `<button class="ghost small" data-u="${esc(x.username)}" data-a="access" data-er="${esc(ex)}" data-dn="${esc((x.denied || []).join(','))}" data-ro="${x.role}" data-si="${esc((x.schoolIds || []).join(','))}">Roles & access</button>` : ''}
      ${staff ? `<button class="ghost small" data-u="${esc(x.username)}" data-a="pages" data-ro="${x.role}" data-er="${esc(ex)}" data-pm="${esc(Array.isArray(x.perms) ? x.perms.join(',') : '*')}" data-cr="${esc((x.canRegister || []).join(','))}" data-ms="${x.maxStaff || 20}">Pages</button>` : ''}
      ${x.role === 'superadmin' ? '' : a('resetpw', 'Reset password')} ${a('withdraw', 'Remove')}</td></tr>`;
        }).join('')}</table></div>`;
    }
});

Object.assign(bind, {
accounts: () => {
        const sup = me.role === 'superadmin';
        const GRANT = ['students', 'top3', 'permissions', 'library', 'attendance', 'fees', 'timetable', 'report', 'verify', 'reports', 'settings', 'transcripts', 'classes', 'approvals', 'exams', 'assignments', 'marks', 'idcard', 'requests', 'parents', 'audit', 'studentfiles'];
        const myLvl = k => sup ? 2 : Array.isArray(me.perms) ? (me.perms.includes(k) ? 2 : me.perms.includes(k + ':read') ? 1 : 0) : 2; // what I may hand out
        const pageList = (role, extra = []) => [...new Set([role, ...extra].flatMap(allowed))].filter(k => GRANT.includes(k) && MENU[k] && myLvl(k) > 0);
        const picker = (role, extra, cur) => pageList(role, extra).map(k => {
            const m = myLvl(k), v = cur === '*' ? (m === 2 ? 'f' : 'r') : cur.includes(k) ? 'f' : cur.includes(k + ':read') ? 'r' : '';
            return `<label style="min-width:240px;display:flex;gap:8px;align-items:center;justify-content:space-between">${MENU[k]}<select data-pk="${k}" style="width:auto"><option value="">—</option><option value="r" ${v === 'r' ? 'selected' : ''}>View only</option>${m === 2 ? `<option value="f" ${v === 'f' ? 'selected' : ''}>Full</option>` : ''}</select></label>`;
        }).join('');
        const collect = root => [...root.querySelectorAll('select[data-pk]')].filter(s => s.value).map(s => s.value === 'r' ? s.dataset.pk + ':read' : s.dataset.pk);
        const crBox = (cur, max) => `<span class="who">This admin may register:</span>${['teacher', 'librarian'].map(r => `<label><input type="checkbox" value="${r}" ${cur.includes(r) ? 'checked' : ''} style="flex:0;min-width:0"> ${r}</label>`).join('')}<label>up to <input type="number" min="1" max="200" value="${max}" data-ms style="width:80px"> people</label>`;
        const stRole = $('#stRole'), stP = $('#stPerms'), stX = $('#stExtra'), stCR = $('#stCR');
        if (stRole) {
            const extras = () => stX ? [...stX.querySelectorAll('input:checked')].map(i => i.value) : [];
            const draw = () => {
                stP.innerHTML = picker(stRole.value, extras(), '*');
                if (stCR) {
                    const adm = stRole.value === 'admin' || extras().includes('admin');
                    stCR.classList.toggle('hide', !adm);
                    if (adm && !stCR.innerHTML)
                        stCR.innerHTML = crBox(['teacher'], 20);
                }
            };
            const drawX = () => {
                if (!stX)
                    return;
                stX.innerHTML = '<span class="who">Also give these roles:</span>' + ['admin', 'teacher', 'librarian'].filter(r => r !== stRole.value).map(r => `<label><input type="checkbox" value="${r}" style="flex:0;min-width:0"> ${r}</label>`).join('');
                stX.onchange = draw;
            };
            stRole.onchange = () => {
                drawX();
                draw();
            };
            drawX();
            draw();
        }
        onForm('#stF', async (b) => {
            const body = {
                name: b.name, title: b.title, email: b.email, phone: b.phone, lang: b.lang, role: b.role, schoolId: b.schoolId, perms: collect(stP)
            };
            if (stX)
                body.extraRoles = [...stX.querySelectorAll('input:checked')].map(i => i.value);
            if (stCR && !stCR.classList.contains('hide')) {
                body.canRegister = [...stCR.querySelectorAll('input[type=checkbox]:checked')].map(i => i.value);
                body.maxStaff = +stCR.querySelector('[data-ms]').value;
            }
            const r = await api('/users/staff', {
                method: 'POST', body
            });
            await show('accounts');
            $('#stOut').innerHTML = `<div class="box" style="border:2px solid var(--pri)"><h3>Sent</h3><p>Username: <b class="mono">${esc(r.username)}</b></p><p class="who">The sign-in link was sent to ${esc(r.email)}. The password was sent separately by ${r.passwordVia === 'sms' ? 'SMS' : 'a second email'}. The person opens the link, types the password, and then chooses their own password.</p></div>`;
        });
        onForm('#invF', async (b) => {
            await api('/invite', {
                method: 'POST', body: b
            });
            toast('Invitation sent');
            show('accounts');
        });
        onForm('#addU', async (b) => {
            await api('/users', {
                method: 'POST', body: b
            });
            show('accounts');
        });
        $('#view').onclick = async (e) => {
            const d = e.target.dataset;
            if (!d.a || (d.a === 'withdraw' && !confirm('Remove ' + d.u + ' and all their authority?')))
                return;
            if (d.a === 'resetpw') {
                if (!confirm('Send ' + d.u + ' a new sign-in link and a new password?'))
                    return;
                const two = sup && confirm('Also reset their two-factor (authenticator)? OK = yes, Cancel = keep it.'), body = { reset2fa: two };
                for (let t = 0; t < 2; t++) {
                    try {
                        await api('/users/' + d.u + '/reset-password', {
                            method: 'POST', body
                        });
                        alert('Done. A new link was sent to their email and the new password was sent separately.');
                        return;
                    }
                    catch (x) {
                        if (x.needEmail && t === 0) {
                            const em = prompt('This person has no email yet. Enter the email for the sign-in link:');
                            if (!em)
                                return;
                            body.email = em;
                        }
                        else {
                            alert(x.message);
                            return;
                        }
                    }
                }
                return;
            }
            if (d.a === 'pages') {
                const dlg = document.createElement('dialog'), pm = d.pm === '*' ? '*' : d.pm.split(','), ex = d.er.split(',').filter(Boolean), isAdm = sup && [d.ro, ...ex].includes('admin');
                dlg.innerHTML = `<form method="dialog"><h3>Pages for ${esc(d.u)}</h3><div class="inline" style="flex-wrap:wrap">${picker(d.ro, ex, pm)}</div>${isAdm ? `<div class="inline" id="crB" style="flex-wrap:wrap">${crBox(d.cr.split(','), d.ms)}</div>` : ''}<p class="who">View only = can read but not change. Full = can read and change. — = page is taken away.</p><div class="inline"><button class="btn" value="ok">Save</button><button class="ghost" value="cancel">Cancel</button></div></form>`;
                document.body.append(dlg);
                dlg.showModal();
                dlg.onclose = async () => {
                    const ok = dlg.returnValue === 'ok', body = {
                        action: 'perms', perms: collect(dlg)
                    };
                    const cb = dlg.querySelector('#crB');
                    if (cb) {
                        body.canRegister = [...cb.querySelectorAll('input[type=checkbox]:checked')].map(i => i.value);
                        body.maxStaff = +cb.querySelector('[data-ms]').value;
                    }
                    dlg.remove();
                    if (!ok)
                        return;
                    try {
                        await api('/users/' + d.u, {
                            method: 'PATCH', body
                        });
                        toast('Pages updated');
                        show('accounts');
                    }
                    catch (x) {
                        alert(x.message);
                    }
                };
                return;
            }
            try {
                const body = { action: d.a };
                if (d.a === 'access') {
                    const er = prompt('Extra roles for this person (comma separated: admin, teacher, librarian, parent)', d.er);
                    if (er === null)
                        return;
                    const dn = prompt('Switch OFF (comma separated). Whole area: marks, fees, requests, reports, celebrations, library, exams, attendance, permissions, students. Only reading or only changing: add :read or :write, e.g. fees:write', d.dn);
                    if (dn === null)
                        return;
                    if (d.ro === 'librarian') {
                        const si = prompt('School IDs this librarian serves (comma separated, e.g. S1,S2)', d.si);
                        if (si === null)
                            return;
                        body.schoolIds = si.split(',').map(x => x.trim()).filter(Boolean);
                    }
                    body.extraRoles = er.split(',').map(x => x.trim()).filter(Boolean);
                    body.denied = dn.split(',').map(x => x.trim()).filter(Boolean);
                }
                await api('/users/' + d.u, {
                    method: 'PATCH', body
                });
                show('accounts');
            }
            catch (x) {
                alert(x.message);
            }
        };
    }
});
