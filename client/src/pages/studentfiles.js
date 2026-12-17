// Page: studentfiles
Object.assign(views, {
async studentfiles() {
        const l = await api('/studentfiles');
        window._sfl = l;
        return `<h2>Student files</h2><p class="who">Keep scanned papers of each student here instead of paper folders. PDF, JPG or PNG, up to 10 MB each. Files are private and open only through a short-lived link.</p>
    <div class="box"><div class="inline"><input id="sfq" placeholder="Search name or ID" style="max-width:240px"><select id="sfS">${l.map(s => `<option value="${s.id}">${esc(s.name)} (${s.id})</option>`).join('')}</select></div><div id="sfBox"></div></div>
    <h3>Overview</h3><div class="inline"><label>Show students missing: <select id="sfM"><option value="">—</option>${Object.entries(DOCT).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label></div><div class="box" id="sfT"></div>`;
    }
});

Object.assign(bind, {
studentfiles: () => {
        const l = window._sfl || [], S = $('#sfS'), box = $('#sfBox');
        const loadDocs = async () => {
            if (!S.value) {
                box.innerHTML = '<p class="who">No students yet.</p>';
                return;
            }
            const docs = await api('/studentfiles/' + S.value);
            box.innerHTML = `<form class="inline" id="sfF"><select name="type" required>${Object.entries(DOCT).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select><input type="file" name="file" accept=".pdf,image/png,image/jpeg" required><input name="note" placeholder="Note (optional)" maxlength="200"><label style="white-space:nowrap"><input type="checkbox" name="family" style="flex:0;min-width:0"> Share with student and parents</label><button class="btn">Add file</button></form>
      ${docs.length ? `<table><tr><th>Kind</th><th>File</th><th>Note</th><th>Added</th><th>Family</th><th></th></tr>${docs.map(x => `<tr><td>${DOCT[x.type] || x.type}</td><td>${esc(x.name)} <span class="who">${Math.max(1, Math.round(x.size / 1024))} KB</span></td><td>${esc(x.note)}</td><td>${x.date.slice(0, 10)} <span class="who">${esc(x.by)}</span></td><td><button class="ghost small" data-fam="${x.id}" data-v="${!x.family}">${x.family ? 'Shared · hide' : 'Hidden · share'}</button></td><td><button class="ghost small" data-open="${x.id}">View</button> <button class="ghost small" data-del="${x.id}">Delete</button></td></tr>`).join('')}</table>` : '<p class="who">No files yet for this student.</p>'}`;
            onForm('#sfF', async (b) => {
                const f = $('#sfF').file.files[0];
                if (f.size > 10e6)
                    throw new Error('File is larger than 10 MB');
                await api('/studentfiles/' + S.value, {
                    method: 'POST', body: {
                        type: b.type, note: b.note, family: b.family === 'on', fileName: f.name, file: await readFile(f)
                    }
                });
                toast('File saved');
                window._sfSel = S.value;
                show('studentfiles');
            });
        };
        const sel = window._sfSel;
        if (sel && l.some(s => s.id === sel))
            S.value = sel;
        const draw = () => {
            const m = $('#sfM').value, rows = l.filter(s => !m || !s.types[m]);
            $('#sfT').innerHTML = `<table><tr><th>ID</th><th>Name</th><th>Grade</th>${Object.values(DOCT).map(v => `<th>${v}</th>`).join('')}<th></th></tr>${rows.slice(0, 300).map(s => `<tr><td class="mono">${s.id}</td><td>${esc(s.name)}</td><td>${esc(s.grade)}${esc(s.section)}</td>${Object.keys(DOCT).map(k => `<td>${s.types[k] ? '✓ ' + s.types[k] : '—'}</td>`).join('')}<td><button class="ghost small" data-pick="${s.id}">Open</button></td></tr>`).join('')}</table>${rows.length > 300 ? `<p class="who">Showing 300 of ${rows.length}. Use the search above.</p>` : ''}`;
        };
        $('#sfM').onchange = draw;
        draw();
        S.onchange = () => {
            window._sfSel = S.value;
            loadDocs();
        };
        loadDocs();
        $('#sfq').oninput = e => {
            const q = e.target.value.toLowerCase();
            [...S.options].forEach(o => {
                o.hidden = !!q && !o.text.toLowerCase().includes(q);
            });
            const f = [...S.options].find(o => !o.hidden);
            if (f && S.selectedOptions[0] && S.selectedOptions[0].hidden) {
                S.value = f.value;
                S.onchange();
            }
        };
        $('#view').onclick = async (e) => {
            const d = e.target.dataset;
            try {
                if (d.pick) {
                    S.value = d.pick;
                    window._sfSel = d.pick;
                    await loadDocs();
                    scrollTo(0, 0);
                }
                if (d.fam) {
                    await api(`/studentfiles/${S.value}/${d.fam}`, {
                        method: 'PATCH', body: { family: d.v === 'true' }
                    });
                    window._sfSel = S.value;
                    show('studentfiles');
                }
                if (d.open) {
                    const r = await api(`/studentfiles/${S.value}/${d.open}/link`);
                    window.open(r.url, '_blank', 'noopener');
                }
                if (d.del && confirm('Delete this file?')) {
                    await api(`/studentfiles/${S.value}/${d.del}`, { method: 'DELETE' });
                    toast('File deleted');
                    window._sfSel = S.value;
                    show('studentfiles');
                }
            }
            catch (x) {
                alert(x.message);
            }
        };
    }
});
