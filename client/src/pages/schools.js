// Page: schools
Object.assign(views, {
async schools() {
        const l = await api('/schools');
        return `<h2>Schools</h2><form class="inline" id="addSc"><input name="name" placeholder="School name" required><input name="city" placeholder="City"><input name="lat" placeholder="Latitude e.g. 9.60"><input name="lng" placeholder="Longitude e.g. 41.85"><input name="maxAdmins" type="number" min="1" placeholder="Max school admins (3)"><button class="btn">Register school</button></form><div class="box"><table><tr><th>ID</th><th>Name</th><th>City</th><th>Max admins</th><th>Position</th></tr>${l.map(x => `<tr><td class="mono">${x.id}</td><td>${esc(x.name)}</td><td>${esc(x.city)}</td><td>${x.maxAdmins || 3}</td><td>${x.lat ? x.lat + ', ' + x.lng : '—'}</td></tr>`).join('')}</table></div>`;
    }
});

Object.assign(bind, {
schools: () => onForm('#addSc', async (b) => {
        await api('/schools', {
            method: 'POST', body: b
        });
        show('schools');
    })
});
