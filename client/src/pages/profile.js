// Page: profile
Object.assign(views, {
async profile() {
        const staff = me.role !== 'student';
        return `<h2>My profile</h2>${staff ? `<div class="box" style="max-width:480px;display:flex;gap:16px;align-items:center"><span id="myAv">${avatar({ name: me.name }, 84)}</span><div><b>${esc(me.name)}</b><div class="who">${esc(me.title || '')} ${esc(me.role)}</div><form class="inline" id="phS"><input type="file" name="photo" accept="image/png,image/jpeg" required><button class="btn">Upload photo</button></form></div></div>` : ''}<form class="box" id="profF" style="display:grid;gap:10px;max-width:480px">${staff ? `<label>Job title<input name="title" value="${esc(me.title || '')}" maxlength="120"></label><label>Address<input name="address" value="${esc(me.address || '')}" maxlength="120"></label><label>About me<textarea name="bio" rows="3" maxlength="500">${esc(me.bio || '')}</textarea></label>` : ''}<label>Email<input name="email" type="email" value="${esc(me.email || '')}"></label><label>Phone<input name="phone" value="${esc(me.phone || '')}"></label>
    <label><input type="checkbox" name="notifyEmail" ${me.notifyEmail !== false ? 'checked' : ''} style="flex:0;min-width:0"> Email notifications</label><label><input type="checkbox" name="notifySms" ${me.notifySms ? 'checked' : ''} style="flex:0;min-width:0"> SMS notifications</label><button class="btn">Save</button></form>${staff ? pwBox(false) : ''}${roles().some(r => ['teacher', 'admin'].includes(r)) ? `<div class="box" style="max-width:480px"><h3>Location sharing</h3><p class="who">If you agree, the Super Administrator can see your position on the staff map while you use the system. You can stop at any time.</p><label><input type="checkbox" id="shareLoc" ${me.shareLocation ? 'checked' : ''} style="flex:0;min-width:0"> Share my location with the Super Administrator</label></div>` : ''}${['student', 'parent'].includes(me.role) ? await familyBox() : ''}`;
    }
});

Object.assign(bind, {
profile: () => {
        onForm('#famF', async (b) => {
            await api('/family/link', {
                method: 'POST', body: b
            });
            toast('Request sent to the school');
            show('profile');
        });
        const sl = $('#shareLoc');
        if (sl)
            sl.onchange = async () => {
                await api('/location/consent', {
                    method: 'POST', body: { share: sl.checked }
                });
                me.shareLocation = sl.checked;
                sessionStorage.me = JSON.stringify(me);
                sl.checked ? startSharing() : stopSharing();
                toast(sl.checked ? 'Location sharing is on' : 'Location sharing is off');
            };
        const sp = $('#phS');
        if (sp)
            sp.onsubmit = async (e) => {
                e.preventDefault();
                try {
                    await api('/profile/photo', {
                        method: 'POST', body: { photo: await photoToJpeg(sp.photo.files[0]) }
                    });
                    me.photo = true;
                    sessionStorage.me = JSON.stringify(me);
                    toast('Photo saved');
                    show('profile');
                }
                catch (x) {
                    alert(x.message);
                }
            };
        const av = $('#myAv');
        if (av && me.photo)
            api('/staffphotolink/' + me.username).then(l => {
                av.innerHTML = `<img src="${l.url}" alt="" style="width:84px;height:84px;border-radius:50%;object-fit:cover">`;
            }).catch(() => { });
        onForm('#pwF', async (b) => {
            await api('/password', {
                method: 'POST', body: b
            });
            delete me.mustChange;
            sessionStorage.me = JSON.stringify(me);
            toast('Password changed');
            show('dashboard');
        });
        return onForm('#profF', async (b) => {
            const body = {
                email: b.email, phone: b.phone, notifyEmail: b.notifyEmail === 'on', notifySms: b.notifySms === 'on'
            };
            ['title', 'address', 'bio'].forEach(k => {
                if (b[k] !== undefined)
                    body[k] = b[k];
            });
            await api('/profile', {
                method: 'PUT', body
            });
            Object.assign(me, body);
            sessionStorage.me = JSON.stringify(me);
            toast('Profile saved');
        });
    }
});
