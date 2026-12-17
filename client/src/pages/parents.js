// Page: parents
Object.assign(views, {
async parents() {
        const [l, st] = await Promise.all([api('/parents'), api('/students')]);
        return `<h2>Parents & guardians</h2><form class="inline" id="parF"><input name="name" placeholder="Parent full name" required><input name="username" placeholder="Username" required><input name="password" placeholder="Password" required><input name="email" type="email" placeholder="Email"><input name="phone" placeholder="Phone (SMS)"><button class="btn">Create parent</button></form>
    <form class="inline" id="linkF"><select name="username">${l.map(p => `<option value="${esc(p.username)}">${esc(p.name)}</option>`).join('')}</select><select name="studentId">${st.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select><button class="btn">Link to student</button></form>
    <div class="box"><table><tr><th>Parent</th><th>Username</th><th>Linked students</th></tr>${l.map(p => `<tr><td>${esc(p.name)}</td><td class="mono">${esc(p.username)}</td><td>${p.children.map(c => esc(c.name)).join(', ') || '—'}</td></tr>`).join('')}</table></div>`;
    }
});

Object.assign(bind, {
parents: () => {
        onForm('#parF', async (b) => {
            await api('/users', {
                method: 'POST', body: {
                    ...b, role: 'parent'
                }
            });
            show('parents');
        });
        onForm('#linkF', async (b) => {
            await api('/parents/link', {
                method: 'POST', body: b
            });
            show('parents');
        });
    }
});
