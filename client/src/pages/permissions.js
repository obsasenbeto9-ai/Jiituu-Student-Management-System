// Page: permissions
Object.assign(views, {
async permissions() {
        const l = await api('/permissions');
        return `<h2>Permissions</h2>${!isAdmin() ? `<form class="inline" id="addP"><select name="category">${(await api('/settings')).permissionCategories.map(c => `<option>${esc(c)}</option>`).join('')}</select><input name="details" placeholder="Details" required><input type="file" name="doc" accept=".pdf,.png,.jpg,.jpeg"><button class="btn">Submit</button></form>` : ''}
    <div class="box"><table><tr><th>Date</th><th>From</th><th>Type</th><th>Details</th><th>Status</th>${isAdmin() ? '<th></th>' : ''}</tr>${l.map(p => `<tr><td>${p.date}</td><td>${esc(p.name)}</td><td>${esc(p.category)}</td><td>${esc(p.details)}${p.file ? `<br><a href="#" data-file="${p.file}">Attachment</a>` : ''}</td><td><span class="pill ${p.status}">${p.status}</span>${p.overdue ? ' <span class="pill Rejected">Overdue</span>' : ''}${p.comment ? `<br><small>💬 ${esc(p.comment)}</small>` : ''}</td>${isAdmin() ? `<td><button class="btn small" data-id="${p.id}" data-s="Approved">Approve</button> <button class="ghost small" data-id="${p.id}" data-s="Additional Information Required">More info</button> <button class="ghost small" data-id="${p.id}" data-s="Rejected">Reject</button></td>` : ''}</tr>`).join('')}</table></div>`;
    }
});

Object.assign(bind, {
permissions: () => {
        const pf = $('#addP');
        if (pf)
            pf.onsubmit = async (e) => {
                e.preventDefault();
                const fd = new FormData(pf), file = fd.get('doc'), b = {
                    category: fd.get('category'), details: fd.get('details')
                };
                if (file && file.size) {
                    b.fileName = file.name;
                    b.file = await readFile(file);
                }
                try {
                    await api('/permissions', {
                        method: 'POST', body: b
                    });
                    show('permissions');
                }
                catch (x) {
                    alert(x.message);
                }
            };
        $('#view').onclick = async (e) => {
            const d = e.target.dataset;
            if (d.id) {
                await api('/permissions/' + d.id, {
                    method: 'PATCH', body: {
                        status: d.s, comment: d.s === 'Approved' ? '' : prompt('Comment for the student / parent') || ''
                    }
                });
                show('permissions');
            }
        };
    }
});
