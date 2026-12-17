// ID card and celebrations
const loadCard = async (id, sem = '') => {
    const r = await api('/reportcard/' + id + '?semester=' + encodeURIComponent(sem)), T = r.terms, canEdit = roles().some(x => ['admin', 'superadmin', 'teacher'].includes(x)), v = x => x ?? '—';
    $('#card').innerHTML = `<div class="box report"><div class="idtop"><h2><img src="/api/logo" alt="" onerror="this.remove()" style="height:34px;vertical-align:middle;margin-right:8px">${esc(r.school)} · Report Card</h2><span>Academic year ${esc(r.year)}</span></div>
  <p><b>${esc(r.name)}</b> · <span class="mono">${r.id}</span> · Grade ${esc(r.grade)}${esc(r.section)}</p>
  <table class="rc"><tr><th>Subject</th>${T.map(t => `<th>${esc(t.semester)}</th>`).join('')}<th>Average</th></tr>
  ${r.subjects.map(s => `<tr><td>${esc(s.name)}</td>${s.scores.map((x, i) => T[i].incomplete[s.name] || T[i].incomplete['*'] ? `<td class="inc" title="${esc(T[i].incomplete[s.name] || T[i].incomplete['*'])}">INC</td>` : `<td>${v(x)}${x != null && T[i].partial.includes(s.name) ? '*' : ''}</td>`).join('')}<td><b>${v(s.average)}</b></td></tr>`).join('')}
  <tr class="sum"><td>Total</td>${T.map(t => `<td>${t.average === null ? '—' : t.total}</td>`).join('')}<td>${v(r.yearTotal)}</td></tr>
  <tr class="sum"><td>Average</td>${T.map(t => `<td>${v(t.average)}</td>`).join('')}<td>${v(r.yearAverage)}</td></tr>
  <tr><td>Conduct</td>${T.map(t => `<td>${esc(t.conduct) || '—'}</td>`).join('')}<td></td></tr>
  <tr><td>Absent (days)</td>${T.map(t => `<td>${t.absent}</td>`).join('')}<td>${T.reduce((a, t) => a + (+t.absent || 0), 0)}</td></tr></table>
  <p class="who" style="margin-top:12px">Average of a subject = mean of its semester scores (90 and 98 → 94). * = not all assessments are entered yet; the score is out of 100 for what is graded so far.</p>
  <div class="stats" style="margin-top:16px"><div class="stat"><b>${r.rank === 'INC' ? 'INC' : r.rank + ' / ' + r.of}</b><span>Rank · ${esc(r.semester)}</span></div><div class="stat"><b>${r.present}/${r.days}</b><span>Days present</span></div></div>
  ${T.some(t => Object.keys(t.incomplete).length) ? `<p class="err">INC = Incomplete: ${T.flatMap(t => Object.entries(t.incomplete).map(([k, x]) => esc(t.semester) + ' · ' + (k === '*' ? 'all subjects' : esc(k)) + ' (' + esc(x) + ')')).join('; ')}. Not counted in total, average or rank until cleared.</p>` : ''}
  ${canEdit ? `<form class="inline noprint" id="cdF" style="margin-top:12px"><select name="semester">${T.map(t => `<option>${esc(t.semester)}</option>`).join('')}</select><input name="conduct" placeholder="Conduct (A–F)" maxlength="12"><input name="absent" type="number" min="0" placeholder="Absent days (blank = from attendance)"><button class="btn">Save conduct / absent</button></form>` : ''}
  <p class="who">Homeroom teacher signature: ____________ &nbsp; Director: ____________</p></div>`;
    const cf = $('#cdF');
    if (cf) {
        const fill = () => {
            const t = T.find(x => x.semester === cf.semester.value) || {};
            cf.conduct.value = t.conduct || '';
        };
        cf.semester.onchange = fill;
        fill();
        cf.onsubmit = async (e) => {
            e.preventDefault();
            try {
                await api(`/students/${id}/conduct`, {
                    method: 'PUT', body: {
                        semester: cf.semester.value, conduct: cf.conduct.value, absent: cf.absent.value
                    }
                });
                toast('Saved');
                loadCard(id, sem);
            }
            catch (x) {
                alert(x.message);
            }
        };
    }
};

const drawId = (st, id) => {
    const s = st.find(x => x.id === id);
    if (!s)
        return;
    $('#idc').innerHTML = `<div class="idcard" style="max-width:440px"><div class="idtop"><b><img src="/api/logo" alt="" onerror="this.remove()" style="height:26px;vertical-align:middle;margin-right:6px;border-radius:4px">JIITUU</b><small>Student ID</small></div><div class="idbody"><div class="photo">${s.photo ? `<img data-photo="${s.id}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:12px">` : esc(s.name.split(' ').map(w => w[0]).join(''))}</div><div><h3>${esc(s.name)}</h3><p>Grade ${esc(s.grade)} · Section ${esc(s.section)}</p><p class="mono">${s.id}</p></div><div id="qrbox" style="background:#fff;padding:4px;border-radius:8px"></div></div><div class="idfoot">Scan to verify · signed token, no personal data</div></div>`;
    loadPhotos();
    if (window.QRCode)
        new QRCode($('#qrbox'), {
            text: 'JIITUU:' + s.qr, width: 64, height: 64
        });
};

const celebrationsHtml = async () => {
    const l = await api('/celebrations');
    window._cel = l;
    return `<h3 style="margin-top:24px">Celebrations</h3>${isAdmin() ? '<p class="noprint"><button class="btn small" data-mk="Top 3 Students">Prepare Top 3</button> <button class="ghost small" data-mk="Student of the Year">Prepare Student of the Year</button></p>' : ''}
  <div class="box"><table><tr><th>Date</th><th>Celebration</th><th>Period</th><th>Students</th><th>Status</th></tr>${l.map(c => `<tr><td>${c.date}</td><td>${esc(c.kind)}</td><td>${esc(c.period)}</td><td>${c.top.map((t, i) => `<span style="display:inline-flex;gap:8px;align-items:center">${avatar(t, 28)}${['🥇', '🥈', '🥉'][t.rank - 1] || ''} ${esc(t.name)} (${t.average})</span> ${c.approved ? `<button class="ghost small noprint" data-aw="${c.id}:${i}">Award card</button>` : ''}`).join('<br>')}</td><td>${c.approved ? '<span class="pill Approved">Published</span>' : isAdmin() ? `<button class="btn small" data-ap="${c.id}">Approve & publish</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="5">No celebrations yet</td></tr>'}</table></div>`;
};
