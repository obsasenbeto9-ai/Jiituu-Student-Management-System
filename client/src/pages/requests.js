// Page: requests
Object.assign(views, {
async requests() {
        const l = await api('/requests');
        return `<h2>Documents & services</h2>${!isAdmin() ? `<form class="inline" id="addR"><select name="kind"><option>Document verification</option><option>Transcript request</option><option value="Student registration">Student registration (type = child's name, note = grade, section)</option><option>ID card replacement</option><option>Status verification</option><option>General inquiry</option></select><input name="type" placeholder="e.g. Grade 8 certificate" required><input name="note" placeholder="Note"><input type="file" name="doc" accept=".pdf,.png,.jpg,.jpeg"><button class="btn">Submit</button></form>` : ''}
    <div class="box"><table><tr><th>Date</th><th>From</th><th>Kind</th><th>Item</th><th>Status</th>${isAdmin() ? '<th></th>' : ''}</tr>${l.map(r => `<tr><td>${r.date}</td><td>${esc(r.name)}</td><td>${esc(r.kind)}</td><td>${esc(r.type)}<br><small>${esc(r.note)}</small>${r.file ? `<br><a href="#" data-file="${r.file}">Open file</a>` : ''}</td><td><span class="pill ${r.status === 'Verified' ? 'Approved' : r.status}">${r.status}</span>${r.reason ? `<br><small>${esc(r.reason)}</small>` : ''}${!isAdmin() && r.status === 'Resubmission Required' ? `<br><button class="btn small" data-rsub="${r.id}">Upload new document</button>` : ''}${(r.history || []).length ? `<br><small>Resubmitted ${r.history.length}×</small>` : ''}</td>${isAdmin() ? `<td>${['Under Review', 'Verified', 'Rejected', 'Resubmission Required'].map(x => `<button class="ghost small" data-rid="${r.id}" data-s="${x}">${x}</button>`).join(' ')}</td>` : ''}</tr>`).join('') || '<tr><td colspan="6">No requests yet</td></tr>'}</table></div>`;
    }
});

Object.assign(bind, {
requests: () => {
        const f = $('#addR');
        if (f)
            f.onsubmit = async (e) => {
                e.preventDefault();
                const fd = new FormData(f), file = fd.get('doc'), b = {
                    kind: fd.get('kind'), type: fd.get('type'), note: fd.get('note')
                };
                if (file && file.size) {
                    b.fileName = file.name;
                    b.file = await new Promise(r => {
                        const rd = new FileReader();
                        rd.onload = () => r(rd.result);
                        rd.readAsDataURL(file);
                    });
                }
                try {
                    await api('/requests', {
                        method: 'POST', body: b
                    });
                    show('requests');
                }
                catch (x) {
                    alert(x.message);
                }
            };
        $('#view').onclick = async (e) => {
            const d = e.target.dataset;
            if (d.rsub) {
                const inp = document.createElement('input');
                inp.type = 'file';
                inp.accept = '.pdf,.png,.jpg,.jpeg';
                inp.onchange = async () => {
                    try {
                        await api('/requests/' + d.rsub + '/resubmit', {
                            method: 'POST', body: {
                                file: await readFile(inp.files[0]), fileName: inp.files[0].name
                            }
                        });
                        show('requests');
                    }
                    catch (x) {
                        alert(x.message);
                    }
                };
                inp.click();
                return;
            }
            if (d.rid) {
                await api('/requests/' + d.rid, {
                    method: 'PATCH', body: {
                        status: d.s, reason: ['Rejected', 'Resubmission Required'].includes(d.s) ? prompt('Reason') || '' : ''
                    }
                });
                show('requests');
            }
        };
    }
});
