// Page: top3
Object.assign(views, {
async top3() {
        const t = await api('/top3' + (window._t3q || '')), order = [1, 0, 2], cls = ['g1', 'g2', 'g3'], m = ['🥇', '🥈', '🥉'];
        return `<h2>Student excellence</h2><form class="inline noprint" id="t3F"><select name="grade"><option value="">All grades</option>${(await api('/settings')).grades.map(g => `<option>${g}</option>`).join('')}</select><select name="section"><option value="">All sections</option>${(await api('/settings')).sections.map(g => `<option>${g}</option>`).join('')}</select><button class="ghost">Show Top 3</button></form><p class="who">Live ranking with tie-break · only students with publication consent · students with an Incomplete (INC) are not ranked</p><div class="podium">${order.map(i => t[i] ? `<div class="place ${cls[i]}"><div class="medal">${m[i]}</div><div style="display:flex;justify-content:center;margin:6px 0">${avatar(t[i], i === 0 ? 96 : 76)}</div><h3>${esc(t[i].name)}</h3><p>Grade ${esc(t[i].grade)}${esc(t[i].section)}</p><b>${t[i].average}</b><p><button class="ghost small noprint" data-cert="${i}">Certificate</button></p></div>` : '').join('')}</div><div id="cert"></div>${await celebrationsHtml()}`;
    }
});

Object.assign(bind, {
top3: async () => {
        onForm('#t3F', b => {
            window._t3q = `?grade=${encodeURIComponent(b.grade)}&section=${encodeURIComponent(b.section)}`;
            show('top3');
        });
        const t = await api('/top3' + (window._t3q || '')), rk = ['1st — Gold', '2nd — Silver', '3rd — Bronze'];
        $('#view').onclick = async (e) => {
            const ds = e.target.dataset;
            if (ds.aw) {
                const [cid, i] = ds.aw.split(':'), c = window._cel.find(x => x.id == cid), t = c.top[i];
                $('#cert').innerHTML = `<div class="cert"><p>JIITUU · ${esc(c.kind)}</p><div class="photo" style="margin:10px auto;width:96px;height:116px"><img data-photo="${t.id}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:12px"></div><h2>${esc(t.name)}</h2><p>Rank <b>${t.rank}</b> · Grade ${esc(t.grade)}${esc(t.section)} · Average ${t.average}<br>${esc(c.period)}</p><p class="sig">Director ____________</p></div><p class="noprint"><button class="btn" onclick="print()">Download PDF</button></p>`;
                loadPhotos();
                $('#cert').scrollIntoView({ behavior: 'smooth' });
                return;
            }
            if (ds.mk) {
                await api('/celebrations', {
                    method: 'POST', body: { kind: ds.mk }
                });
                return show('top3');
            }
            if (ds.ap) {
                await api('/celebrations/' + ds.ap + '/approve', { method: 'POST' });
                return show('top3');
            }
            const i = ds.cert;
            if (i === undefined)
                return;
            const s = t[i];
            $('#cert').innerHTML = `<div class="cert"><p>JIITUU · Certificate of Achievement</p><h2>${esc(s.name)}</h2><p>is recognized for outstanding performance, ranked <b>${rk[i]}</b><br>Grade ${esc(s.grade)}${esc(s.section)} · Semester 1, 2026/27 · Average ${s.average}</p><p class="sig">Director ____________ &nbsp;&nbsp; Date ${new Date().toLocaleDateString()}</p></div><p class="noprint"><button class="btn" onclick="print()">Download PDF</button></p>`;
            $('#cert').scrollIntoView({ behavior: 'smooth' });
        };
    }
});
