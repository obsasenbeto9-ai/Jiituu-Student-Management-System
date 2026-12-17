// Page: marks
Object.assign(views, {
async marks() {
        const [st, set] = await Promise.all([api('/students'), api('/settings')]);
        return `<h2>Marks entry</h2><div class="box"><p>${set.semester} · ${set.academicYear} · Marks are <span class="pill ${set.marksLocked ? 'Rejected' : 'Approved'}">${set.marksLocked ? 'Locked' : 'Open'}</span> ${isAdmin() ? `<button class="ghost small" id="lock">${set.marksLocked ? 'Unlock' : 'Lock'} marks</button>` : ''}</p>
    <form class="inline" id="addM"><select name="studentId">${st.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select><select name="subject">${set.subjects.map(o => `<option>${o}</option>`).join('')}</select><select name="comp">${set.components.map(c => `<option>${c.name}</option>`).join('')}</select><input name="score" type="number" min="0" max="100" placeholder="Score" required><button class="btn">Save mark</button></form><p class="noprint">Excel: <button type="button" class="ghost small" id="mTpl">Download template</button> <input type="file" id="mXl" accept=".xlsx,.xls,.csv"></p><p class="who" id="mmsg"></p></div>
    <div class="box"><h3>Incomplete (INC)</h3><p class="who">For a student who did not take the exam or has a discipline problem. The subject is left out of total, average and rank until you clear it or enter the score.</p>
    <form class="inline" id="incF"><select name="studentId">${st.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select><select name="semester">${set.semesters.map(x => `<option ${x === set.semester ? 'selected' : ''}>${x}</option>`).join('')}</select><select name="subject"><option value="*">All subjects</option>${set.subjects.map(o => `<option>${o}</option>`).join('')}</select><select name="reason"><option>Missed exam</option><option>Discipline problem</option><option>Other</option></select><input name="note" placeholder="Note (optional)"><button class="btn">Mark Incomplete</button></form>
    <table><tr><th>Student</th><th>Semester</th><th>Subject</th><th>Reason</th><th></th></tr>${st.flatMap(s => (s.incomplete || []).filter(i => i.year === set.academicYear).map(i => `<tr><td>${esc(s.name)}</td><td>${esc(i.semester)}</td><td>${i.subject === '*' ? 'All subjects' : esc(i.subject)}</td><td>${esc(i.reason)}${i.note ? ' · ' + esc(i.note) : ''}</td><td><button class="ghost small" data-incclr="${s.id}|${esc(i.semester)}|${esc(i.subject)}">Clear</button></td></tr>`)).join('') || '<tr><td colspan="5">None</td></tr>'}</table></div>`;
    }
});

Object.assign(bind, {
marks: () => {
        $('#mTpl').onclick = async () => {
            const st = await api('/students'), ws = XLSX.utils.json_to_sheet(st.map(s => ({
                studentId: s.id, name: s.name, subject: 'Mathematics', comp: 'Test', score: ''
            }))), wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Marks');
            XLSX.writeFile(wb, 'marks-template.xlsx');
        };
        $('#mXl').onchange = async (e) => {
            try {
                const wb = XLSX.read(await e.target.files[0].arrayBuffer()), rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]).filter(r => r.score !== '' && r.score !== undefined);
                const r = await api('/marks/bulk', {
                    method: 'POST', body: { rows }
                });
                $('#mmsg').textContent = `Imported ${r.imported}, awaiting approval ${r.pending}, failed ${r.failed}. ${r.errors.join('; ')}`;
            }
            catch (x) {
                alert(x.message);
            }
        };
        onForm('#addM', async (b) => {
            const r = await api('/marks', {
                method: 'POST', body: b
            });
            $('#mmsg').textContent = r.pending ? 'This mark already exists. Your change was sent to an administrator for approval.' : 'Saved ✓ — average and rank updated';
        });
        onForm('#incF', async (b) => {
            await api(`/students/${b.studentId}/incomplete`, {
                method: 'PUT', body: b
            });
            toast('Marked Incomplete');
            show('marks');
        });
        $('#view').onclick = async (e) => {
            const v = e.target.dataset.incclr;
            if (!v)
                return;
            const [id, semester, subject] = v.split('|');
            try {
                await api(`/students/${id}/incomplete`, {
                    method: 'DELETE', body: {
                        semester, subject
                    }
                });
                show('marks');
            }
            catch (x) {
                alert(x.message);
            }
        };
        const l = $('#lock');
        if (l)
            l.onclick = async () => {
                await api('/settings/lock', { method: 'POST' });
                show('marks');
            };
    }
});
