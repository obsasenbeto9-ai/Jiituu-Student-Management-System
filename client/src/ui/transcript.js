// Transcript table
const trTable = (r, t, subs) => {
    const n = x => x === null || x === undefined || Number.isNaN(x) ? '—' : +(+x).toFixed(1), si = t.sems.map(x => (r.semInfo || {})[x] || {}), sa = subs.map(sb => {
        const g = t.sems.map(x => (r.semesters[x] || {})[sb]).filter(x => x !== undefined);
        return g.length ? g.reduce((a, b) => a + b, 0) / g.length : null;
    }).filter(x => x !== null);
    const tot = t.sems.map(x => Object.values(r.semesters[x] || {})), sm = a => a.reduce((x, y) => x + y, 0);
    return `<table class="rc"><tr><th>Subject</th>${t.sems.map(x => `<th>${esc(x)}</th>`).join('')}<th>Average</th></tr>
  ${subs.map(sb => {
        const g = t.sems.map(x => (r.semesters[x] || {})[sb]).filter(x => x !== undefined);
        return `<tr><td>${esc(sb)}</td>${t.sems.map(x => `<td>${(r.semesters[x] || {})[sb] ?? '—'}</td>`).join('')}<td><b>${g.length ? n(sm(g) / g.length) : '—'}</b></td></tr>`;
    }).join('')}
  <tr class="sum"><td>Total</td>${tot.map(v => `<td>${v.length ? n(sm(v)) : '—'}</td>`).join('')}<td>${sa.length ? n(sm(sa)) : '—'}</td></tr>
  <tr class="sum"><td>Average</td>${tot.map(v => `<td>${v.length ? n(sm(v) / v.length) : '—'}</td>`).join('')}<td>${sa.length ? n(sm(sa) / sa.length) : '—'}</td></tr>
  <tr><td>Conduct</td>${si.map(x => `<td>${esc(x.conduct) || '—'}</td>`).join('')}<td></td></tr>
  <tr><td>Absent (days)</td>${si.map(x => `<td>${x.absent ?? '—'}</td>`).join('')}<td>${si.some(x => x.absent != null) ? sm(si.map(x => +x.absent || 0)) : '—'}</td></tr></table>`;
};

const trLoad = async (id, type) => {
    const t = await api(`/transcript/${id}?type=${type}`), adm = isAdmin();
    $('#trOut').innerHTML = `${t.missing.length ? `<div class="box"><b>Not complete yet:</b> ${t.missing.map(esc).join(' · ')}</div>` : '<p><span class="pill Approved">Complete</span></p>'}
  ${t.records.map(r => {
        const subs = [...new Set(t.sems.flatMap(x => Object.keys(r.semesters[x] || {})))];
        return `<div class="box"><h3>${esc(r.year)} · Grade ${esc(r.grade)}${esc(r.section)} ${adm ? `<button class="ghost small noprint" data-delrec="${esc(r.year)}" data-sid="${t.student.id}">Delete</button>` : ''}</h3>${trTable(r, t, subs)}
    ${r.incomplete && Object.keys(r.incomplete).length ? `<p class="err">INC (Incomplete): ${Object.entries(r.incomplete).map(([sm, o]) => esc(sm) + ' · ' + Object.entries(o).map(([k, x]) => (k === '*' ? 'all subjects' : esc(k)) + ' (' + esc(x) + ')').join(', ')).join('; ')}</p>` : ''}
    <p class="who">Average ${r.average} · Rank ${r.rank || '—'} of ${r.of || '—'} · Attendance ${r.attendance ? r.attendance.present + '/' + r.attendance.days : '—'} · Conduct ${esc(r.conduct)} · ${esc(r.result)}</p></div>`;
    }).join('') || '<p>No yearly records yet.</p>'}
  ${t.exams.map(x => `<div class="box"><h3>Grade ${x.grade} · ${esc(x.name)} ${esc(x.year)}</h3><p>${Object.entries(x.results).map(([k, v]) => `${esc(k)} <b>${v}</b>`).join(' · ')}${x.total != null ? ` · Total <b>${x.total}</b>` : ''}</p></div>`).join('')}
  <p class="noprint"><button class="ghost" id="trPdf">Download ${adm ? 'preview' : 'unofficial'} PDF</button> ${adm ? '<button class="btn" id="trOff">Issue official PDF (with verification code)</button>' : '<button class="btn" id="trReq">Request official copy</button>'}</p>`;
    const dl = async (q, force) => {
        const r = await fetch(`/api/transcript/${id}/pdf?type=${type}${q}${force ? '&force=1' : ''}`, { headers: { Authorization: 'Bearer ' + token } });
        if (r.status === 409) {
            const e = await r.json();
            if (confirm(e.error + '\n\nIssue anyway?'))
                return dl(q, true);
            return;
        }
        if (!r.ok)
            return alert((await r.json()).error);
        const a = document.createElement('a');
        a.href = URL.createObjectURL(await r.blob());
        a.download = `transcript-${type}-${id}.pdf`;
        a.click();
    };
    $('#trPdf').onclick = () => dl('');
    if ($('#trOff'))
        $('#trOff').onclick = () => dl('&official=1');
    if ($('#trReq'))
        $('#trReq').onclick = async () => {
            await api('/requests', {
                method: 'POST', body: {
                    kind: 'Transcript request', type: type === 'boarding' ? 'Official transcript Grades 7–8 (special boarding school)' : 'Official transcript Grades 9–12 (university)', note: id
                }
            });
            toast('Request sent to the school');
        };
};
