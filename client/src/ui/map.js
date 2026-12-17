// Staff map and location sharing
function drawMap() {
    const r = window._mapData, el = $('#map');
    if (!el || !window.L)
        return;
    if (window._map)
        window._map.remove();
    const m = window._map = L.map(el).setView([9.3, 41.5], 6);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19, attribution: '© OpenStreetMap'
    }).addTo(m);
    const pts = [];
    r.schools.forEach(x => {
        L.circleMarker([x.lat, x.lng], {
            radius: 9, color: '#0F6B5C', fillColor: '#0F6B5C', fillOpacity: .9
        }).addTo(m).bindPopup('<b>' + esc(x.name) + '</b><br>School');
        pts.push([x.lat, x.lng]);
    });
    r.staff.filter(x => x.loc).forEach(x => {
        const fresh = Date.now() - new Date(x.loc.at) < 15 * 60e3;
        L.circleMarker([x.loc.lat, x.loc.lng], {
            radius: 7, color: '#fff', weight: 2, fillColor: x.role === 'admin' ? '#E3A21A' : '#3D7BD9', fillOpacity: fresh ? 1 : .45
        }).addTo(m).bindPopup(`<b>${esc(x.name)}</b><br>${x.role} · ${esc(x.school)}<br>${new Date(x.loc.at).toLocaleString()}${fresh ? '' : ' (not recent)'}`);
        pts.push([x.loc.lat, x.loc.lng]);
    });
    if (pts.length)
        m.fitBounds(pts, {
            padding: [40, 40], maxZoom: 14
        });
}

let geoWatch = null, lastPing = 0;

const startSharing = () => {
    if (!navigator.geolocation || geoWatch !== null)
        return;
    geoWatch = navigator.geolocation.watchPosition(p => {
        if (Date.now() - lastPing < 60e3)
            return;
        lastPing = Date.now();
        api('/location', {
            method: 'POST', body: {
                lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy
            }
        }).catch(() => { });
    }, e => toast('Location: ' + e.message), {
        enableHighAccuracy: true, maximumAge: 30000
    });
};

const stopSharing = () => {
    if (geoWatch !== null)
        navigator.geolocation.clearWatch(geoWatch);
    geoWatch = null;
};
