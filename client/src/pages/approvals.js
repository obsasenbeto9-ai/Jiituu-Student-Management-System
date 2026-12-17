// Page: approvals
Object.assign(views, {
async approvals() {
        const l = await api('/mark-changes');
        return `<h2>Mark change approvals</h2><p class="who">Teachers can enter a mark once. Changing it later needs your approval.</p><div class="box"><table><tr><th>Date</th><th>Teacher</th><th>Student</th><th>Subject</th><th>Change</th><th>Status</th><th></th></tr>${l.map(c => `<tr><td>${c.date}</td><td>${esc(c.byName)}</td><td>${esc(c.name)}</td><td>${esc(c.subject)} · ${esc(c.comp)}</td><td>${c.oldScore} → <b>${c.newScore}</b></td><td><span class="pill ${c.status === 'Approved' ? 'Approved' : c.status}">${c.status}</span></td><td>${c.status === 'Pending' ? `<button class="btn small" data-mc="${c.id}" data-s="Approved">Approve</button> <button class="ghost small" data-mc="${c.id}" data-s="Rejected">Reject</button>` : esc(c.decidedBy || '')}</td></tr>`).join('') || '<tr><td colspan="7">No requests</td></tr>'}</table></div>`;
    }
});

Object.assign(bind, {
approvals: () => {
        $('#view').onclick = async (e) => {
            const d = e.target.dataset;
            if (d.mc) {
                await api('/mark-changes/' + d.mc, {
                    method: 'PATCH', body: { status: d.s }
                });
                show('approvals');
            }
        };
    }
});
