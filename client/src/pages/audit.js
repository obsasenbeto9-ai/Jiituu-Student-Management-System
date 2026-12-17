// Page: audit
Object.assign(views, {
async audit() {
        const l = await api('/audit');
        return `<h2>Audit log</h2><div class="box"><table><tr><th>Time</th><th>User</th><th>Action</th><th>IP</th></tr>${l.map(a => `<tr><td>${a.at}</td><td>${esc(a.who)} (${a.role})</td><td>${esc(a.action)}</td><td class="mono">${esc(a.ip || '')}</td></tr>`).join('') || '<tr><td colspan="3">No activity yet</td></tr>'}</table></div>`;
    }
});
