// Page: attendance
Object.assign(views, {
async attendance() {
        const set = await api('/settings'), l = await api('/attendance'), take = isAdmin() || roles().includes('teacher'), st = take ? await api('/students?for=attendance') : [];
        return `<h2>Attendance</h2>${take ? `<div class="box"><h3>Take today's attendance</h3>${set.attendanceMode === 'period' ? '<p>Period <select id="attP">' + ['P1', 'P2', 'P3', 'P4', 'P5'].map((p, i) => `<option value="${i}">${p}</option>`).join('') + '</select></p>' : ''}<table>${st.map(s => `<tr><td>${esc(s.name)}</td><td><select data-sid="${s.id}">${['Present', 'Absent', 'Late', 'Excused'].map(o => `<option>${o}</option>`).join('')}</select></td></tr>`).join('')}</table><p><button class="btn" id="saveAtt">Save attendance</button></p></div>` : ''}
    <div class="box"><table><tr><th>Date</th><th>Student</th><th>Status</th></tr>${l.map(a => `<tr><td>${a.date}${a.period != null ? ' P' + (a.period + 1) : ''}</td><td>${esc(a.name)}</td><td><span class="pill ${a.status === 'Present' ? 'Approved' : a.status === 'Absent' ? 'Rejected' : 'Pending'}">${a.status}</span></td></tr>`).join('')}</table></div>`;
    }
});

Object.assign(bind, {
attendance: () => {
        const b = $('#saveAtt');
        if (b)
            b.onclick = async () => {
                await api('/attendance', {
                    method: 'POST', body: {
                        period: $('#attP') ? $('#attP').value : undefined, records: [...document.querySelectorAll('[data-sid]')].map(x => ({
                            studentId: x.dataset.sid, status: x.value
                        }))
                    }
                });
                show('attendance');
            };
    }
});
