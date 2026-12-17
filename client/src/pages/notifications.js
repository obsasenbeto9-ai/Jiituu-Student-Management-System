// Page: notifications
Object.assign(views, {
async notifications() {
        const l = await api('/notifications');
        return `<h2>Notifications</h2><div class="box">${l.map(n => `<p>🔔 ${esc(n.text)} <span class="pill">${n.date}</span></p>`).join('') || '<p>No notifications yet.</p>'}</div>`;
    }
});
