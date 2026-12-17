// Page: students
Object.assign(views, {
async students() {
        const l = await api('/students');
        return `<h2>${isAdmin() || me.role === 'teacher' ? 'Students' : 'My record'}</h2>${isAdmin() ? `<form class="inline" id="addS"><input name="name" placeholder="Full name" required><input name="grade" placeholder="Grade (KG–12)" required><input name="section" placeholder="Section"><button class="btn">Register</button></form><p class="noprint">Import from Excel (columns: name, grade, section): <input type="file" id="xl" accept=".xlsx,.xls,.csv"> <span id="xlmsg" class="who"></span></p><form class="inline" id="editS"><select name="id">${l.map(s => `<option value="${s.id}">${esc(s.name)} (${s.id})</option>`).join('')}</select><input name="grade" placeholder="New grade"><input name="section" placeholder="New section"><select name="status"><option value="">Status unchanged</option><option value="Active">Active (approve)</option><option value="Pending">Pending approval</option><option>Transferred</option><option>Graduated</option><option>Suspended</option></select><label>Photo <input type="file" name="photo" accept="image/png,image/jpeg"></label><button class="btn">Update</button></form>` : ''}
    <div class="box"><table><tr><th>ID</th><th>Name</th><th>Grade</th><th>Average</th><th>Status</th><th>Publication consent</th></tr>${l.map(s => `<tr><td class="mono">${s.id}</td><td>${esc(s.name)}</td><td>${esc(s.grade)}${esc(s.section)}</td><td>${s.average || '—'}</td><td><span class="pill Approved">${s.status}</span></td><td>${roles().some(r => ['parent', 'admin', 'superadmin'].includes(r)) ? `<button class="ghost small" data-consent="${s.id}" data-v="${!s.consent}">${s.consent ? 'Given · withdraw' : 'Withdrawn · give'}</button>` : s.consent ? 'Given' : 'Withdrawn'}</td></tr>`).join('')}</table></div>`;
    }
});

Object.assign(bind, {
students: () => {
        const ef = $('#editS');
        if (ef)
            ef.onsubmit = async (e) => {
                e.preventDefault();
                const fd = new FormData(ef), ph = fd.get('photo'), b = {
                    grade: fd.get('grade'), section: fd.get('section'), status: fd.get('status')
                };
                if (ph && ph.size)
                    b.photo = await readFile(ph);
                try {
                    await api('/students/' + fd.get('id'), {
                        method: 'PATCH', body: b
                    });
                    show('students');
                }
                catch (x) {
                    alert(x.message);
                }
            };
        $('#view').onclick = async (e) => {
            const d = e.target.dataset;
            if (d.consent) {
                await api('/consent/' + d.consent, {
                    method: 'POST', body: { consent: d.v === 'true' }
                });
                show('students');
            }
        };
        onForm('#addS', async (b) => {
            await api('/students', {
                method: 'POST', body: b
            });
            show('students');
        });
        const x = $('#xl');
        if (x)
            x.onchange = async () => {
                try {
                    const wb = XLSX.read(await x.files[0].arrayBuffer()), rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]).map(r => Object.fromEntries(Object.entries(r).map(([k, v]) => [k.trim().toLowerCase(), v])));
                    const r = await api('/students/bulk', {
                        method: 'POST', body: { rows }
                    });
                    alert(`Imported ${r.imported}, skipped ${r.skipped}`);
                    show('students');
                }
                catch (e) {
                    alert(e.message);
                }
            };
    }
});
