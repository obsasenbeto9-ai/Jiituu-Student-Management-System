// Page: exams
Object.assign(views, {
async exams() {
        const l = await api('/exams'), set = isAdmin() ? await api('/settings') : null;
        return `<h2>Exam schedule</h2>${isAdmin() ? `<form class="inline" id="exF"><input name="cls" placeholder="Class e.g. 10A" required><select name="subject">${set.subjects.map(x => `<option>${x}</option>`).join('')}</select><input name="date" type="date" required><input name="time" placeholder="9:00–11:00" required><input name="room" placeholder="Room"><button class="btn">Add exam</button></form>` : ''}
    <div class="box"><table><tr><th>Date</th><th>Time</th><th>Class</th><th>Subject</th><th>Room</th>${isAdmin() ? '<th></th>' : ''}</tr>${l.map(x => `<tr><td>${x.date}</td><td>${esc(x.time)}</td><td>${esc(x.cls)}</td><td>${esc(x.subject)}</td><td>${esc(x.room)}</td>${isAdmin() ? `<td><button class="ghost small" data-ex="${x.id}">Remove</button></td>` : ''}</tr>`).join('') || '<tr><td colspan="6">No exams scheduled</td></tr>'}</table></div>`;
    }
});

Object.assign(bind, {
exams: () => {
        onForm('#exF', async (b) => {
            await api('/exams', {
                method: 'POST', body: b
            });
            show('exams');
        });
        $('#view').onclick = async (e) => {
            if (e.target.dataset.ex) {
                await api('/exams/' + e.target.dataset.ex, { method: 'DELETE' });
                show('exams');
            }
        };
    }
});
