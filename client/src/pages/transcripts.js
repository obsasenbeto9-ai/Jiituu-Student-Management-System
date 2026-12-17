// Page: transcripts
Object.assign(views, {
async transcripts() {
        const st = await api('/students'), opts = st.map(s => `<option value="${s.id}">${esc(s.name)} (${s.id})</option>`).join(''), adm = isAdmin();
        return `<h2>Transcripts</h2><p class="who">Special boarding school admission: Grades 7–8 · University admission: Grades 9–12</p>
    <form class="inline noprint" id="trF"><select name="id">${opts}</select><select name="type"><option value="boarding">Special boarding school (Grades 7–8)</option><option value="university">University (Grades 9–12)</option></select><button class="btn">Show</button></form><div id="trOut"></div>
    ${adm ? `<div class="box noprint"><h3>Keep results for the transcript</h3><p class="who">At the end of the academic year, save this year's results of all active students into their transcripts.</p><button class="btn" id="arch">Archive ${esc((await api('/settings')).academicYear)} results</button></div>
    <div class="box noprint"><h3>Add or correct a yearly record</h3><form id="recF" style="display:grid;gap:10px"><div class="inline"><select name="id">${opts}</select><input name="year" placeholder="Year e.g. 2023/24" required><input name="grade" placeholder="Grade" required><input name="section" placeholder="Section"></div>
    <div class="inline"><textarea name="s1" rows="5" placeholder="Semester 1, one per line:&#10;Mathematics: 85&#10;English: 78"></textarea><textarea name="s2" rows="5" placeholder="Semester 2, one per line"></textarea></div>
    <div class="inline"><input name="rank" type="number" placeholder="Rank"><input name="of" type="number" placeholder="Out of"><input name="present" type="number" placeholder="Days present"><input name="days" type="number" placeholder="School days"><input name="conduct" placeholder="Year conduct (A–F)"><input name="c1" placeholder="Conduct Sem 1"><input name="a1" type="number" min="0" placeholder="Absent Sem 1"><input name="c2" placeholder="Conduct Sem 2"><input name="a2" type="number" min="0" placeholder="Absent Sem 2"><select name="result"><option value="">Result automatic</option><option>Promoted</option><option>Not promoted</option><option>Graduated</option></select></div><input name="remarks" placeholder="Remarks"><button class="btn">Save record</button></form></div>
    <div class="box noprint"><h3>National or regional examination result</h3><form id="exmF" class="inline"><select name="id">${opts}</select><select name="grade"><option>8</option><option>10</option><option>12</option></select><input name="name" placeholder="Examination e.g. EGSECE" required><input name="year" placeholder="Year"><input name="total" type="number" placeholder="Total"><textarea name="results" rows="4" placeholder="Subject: score (one per line)"></textarea><input name="note" placeholder="Note"><button class="btn">Save result</button></form></div>` : ''}`;
    }
});

Object.assign(bind, {
transcripts: () => {
        onForm('#trF', b => trLoad(b.id, b.type));
        const f0 = $('#trF');
        if (f0)
            trLoad(f0.id.value, f0.type.value).catch(() => { });
        onForm('#recF', async (b) => {
            await api('/transcripts/' + b.id + '/record', {
                method: 'PUT', body: b
            });
            toast('Record saved');
            show('transcripts');
        });
        onForm('#exmF', async (b) => {
            await api('/transcripts/' + b.id + '/exam', {
                method: 'PUT', body: b
            });
            toast('Result saved');
            show('transcripts');
        });
        const ar = $('#arch');
        if (ar)
            ar.onclick = async () => {
                if (!confirm('Save this academic year\'s results of all active students?'))
                    return;
                const r = await api('/transcripts/archive', { method: 'POST' });
                toast(`Archived ${r.archived} students`);
            };
        $('#view').onclick = async (e) => {
            const d = e.target.dataset;
            if (d.delrec && confirm('Delete this yearly record?')) {
                await api(`/transcripts/${d.sid}/record/${encodeURIComponent(d.delrec)}`, { method: 'DELETE' });
                const f = $('#trF');
                trLoad(f.id.value, f.type.value);
            }
        };
    }
});
