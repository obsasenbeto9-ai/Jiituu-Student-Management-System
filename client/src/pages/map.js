// Page: map
Object.assign(views, {
async map() {
        const r = await api('/staff-map');
        window._mapData = r;
        return `<h2>Staff map</h2><p class="who">Teachers and administrators appear here only when they have agreed to share their location. Positions update while they use the system.</p><div id="map" style="height:460px;border-radius:16px;border:1px solid var(--line);margin-bottom:16px"></div>
    <div class="box"><table><tr><th>Name</th><th>Role</th><th>School</th><th>Location sharing</th><th>Last seen</th></tr>${r.staff.map(x => `<tr><td>${esc(x.name)}</td><td>${x.role}</td><td>${esc(x.school)}</td><td><span class="pill ${x.sharing ? 'Approved' : 'Pending'}">${x.sharing ? 'On' : 'Off'}</span></td><td>${x.loc ? new Date(x.loc.at).toLocaleString() + ' (±' + x.loc.acc + ' m)' : '—'}</td></tr>`).join('')}</table></div>`;
    }
});

Object.assign(bind, {
map: () => {
        drawMap();
        window._mapTimer = setInterval(async () => {
            try {
                window._mapData = await api('/staff-map');
                drawMap();
            }
            catch { }
        }, 30000);
    }
});
