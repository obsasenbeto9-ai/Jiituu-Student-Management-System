// Page: timetable
Object.assign(views, {
async timetable(cls) {
        const t = await api('/timetable' + (cls ? '?cls=' + encodeURIComponent(cls) : '')), set = await api('/settings');
        window._tt = t.cls;
        const cell = (d, p) => t.slots.filter(x => x.day === d && x.period === p).map(x => `${esc(x.subject)}<br><small>${t.teacherView ? esc(x.cls) : esc(x.teacher)} ${esc(x.room)}</small>`).join('') || '—';
        return `<h2>Timetable</h2><p class="who">${t.teacherView ? 'My teaching timetable' : 'Class ' + esc(t.cls)}</p>${isAdmin() ? `<form class="inline" id="slotF"><input name="cls" value="${esc(t.cls)}" placeholder="Class e.g. 10A" required><select name="day">${t.days.map(d => `<option>${d}</option>`).join('')}</select><select name="period">${t.periods.map((p, i) => `<option value="${i}">${p}</option>`).join('')}</select><select name="subject">${set.subjects.map(x => `<option>${x}</option>`).join('')}</select><input name="teacher" placeholder="Teacher name"><input name="room" placeholder="Room"><button class="btn">Save slot</button></form>` : ''}
    <div class="box"><table><tr><th>Day</th>${t.periods.map(p => `<th>${p}</th>`).join('')}</tr>${t.days.map(d => `<tr><td><b>${d}</b></td>${t.periods.map((_, p) => `<td>${cell(d, p)}</td>`).join('')}</tr>`).join('')}</table></div>`;
    }
});

Object.assign(bind, {
timetable: () => onForm('#slotF', async (b) => {
        await api('/slots', {
            method: 'POST', body: b
        });
        $('#view').innerHTML = await views.timetable(b.cls);
        bind.timetable();
    })
});
