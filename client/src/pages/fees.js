// Page: fees
Object.assign(views, {
async fees() {
        const l = await api('/fees');
        window._fees = l;
        const due = l.filter(f => !f.paid).reduce((t, f) => t + f.amount, 0), got = l.filter(f => f.paid).reduce((t, f) => t + f.amount, 0);
        return `<h2>Fees</h2>${isAdmin() ? '<form class="inline noprint" id="feeF"><input name="grade" placeholder="Grade" required><input name="term" placeholder="Term e.g. Semester 2" required><input name="amount" type="number" placeholder="Amount ETB" required><input name="due" type="date" required><button class="btn">Apply fee structure</button><button type="button" class="ghost" id="remind">Send overdue reminders</button></form>' : ''}<div id="rcpt"></div><div class="stats"><div class="stat"><b>${got.toLocaleString()}</b><span>Collected (ETB)</span></div><div class="stat"><b>${due.toLocaleString()}</b><span>Outstanding (ETB)</span></div></div>
    <div class="box"><table><tr><th>Student</th><th>Term</th><th>Amount</th><th>Status</th><th>Receipt</th></tr>${l.map(f => `<tr><td>${esc(f.name)}</td><td>${f.term}</td><td>${f.amount.toLocaleString()} ETB</td><td><span class="pill ${f.paid ? 'Approved' : 'Pending'}">${f.paid ? 'Paid' : 'Unpaid'}</span>${f.overdue ? ' <span class="pill Rejected">Overdue</span>' : ''}</td><td>${f.receipt ? `<span class="mono">${f.receipt}</span> <button class="ghost small noprint" data-rc="${f.id}">PDF</button>` : isAdmin() ? `<button class="btn small" data-pay="${f.id}">Record payment</button>` : '—'}</td></tr>`).join('')}</table></div>`;
    }
});

Object.assign(bind, {
fees: () => {
        onForm('#feeF', async (b) => {
            const r = await api('/fees/generate', {
                method: 'POST', body: b
            });
            toast(`Fee added for ${r.created} students`);
            show('fees');
        });
        const rm = $('#remind');
        if (rm)
            rm.onclick = async () => {
                await api('/fees/remind', { method: 'POST' });
                toast('Reminders sent');
            };
        $('#view').onclick = async (e) => {
            const rc = e.target.dataset.rc;
            if (rc) {
                const f = window._fees.find(x => x.id == rc);
                $('#rcpt').innerHTML = `<div class="box cert" style="text-align:left"><h2>JIITUU Payment Receipt</h2><p class="mono">${f.receipt}</p><table><tr><td>Student</td><td>${esc(f.name)} (${f.studentId})</td></tr><tr><td>Term</td><td>${esc(f.term)}</td></tr><tr><td>Amount</td><td>${f.amount.toLocaleString()} ETB</td></tr><tr><td>Paid on</td><td>${f.paidDate || '—'}</td></tr></table><p class="sig">Finance officer ____________</p></div>`;
                document.body.classList.add('print-rc');
                print();
                document.body.classList.remove('print-rc');
                return;
            }
            if (e.target.dataset.pay) {
                await api('/fees/' + e.target.dataset.pay + '/pay', { method: 'POST' });
                show('fees');
            }
        };
    }
});
