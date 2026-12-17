// Page: classes
Object.assign(views, {
async classes() {
        const r = await api('/classes'), tch = r.staff.filter(x => x.role === 'teacher'), opt = (l, v) => l.map(x => `<option value="${esc(x.username ?? x)}" ${(x.username ?? x) === v ? 'selected' : ''}>${esc(x.name ?? x)}</option>`).join('');
        return `<h2>Classes & staff</h2><form class="inline" id="clF"><input name="grade" placeholder="Grade" required><input name="section" placeholder="Section" required><select name="homeroom"><option value="">Homeroom teacher</option>${opt(tch)}</select><button class="btn">Add class</button></form>
    <div class="box"><table><tr><th>Class</th><th>Students</th><th>Homeroom teacher</th><th></th></tr>${r.classes.map(c => `<tr><td><b>${esc(c.cls)}</b></td><td>${c.students}</td><td><select data-hr="${esc(c.id)}"><option value="">—</option>${opt(tch, c.homeroom)}</select></td><td><button class="ghost small" data-delc="${esc(c.id)}">Delete</button></td></tr>`).join('')}</table></div>
    <div class="box"><h3>Departments and attendance duty</h3><table><tr><th>Name</th><th>Role</th><th>Department</th><th>Takes attendance for all classes</th></tr>${r.staff.map(t => `<tr><td>${esc(t.name)}</td><td>${t.role}</td><td><select data-dep="${esc(t.username)}"><option value="">—</option>${opt(r.departments, t.department)}</select></td><td>${t.role === 'teacher' ? `<input type="checkbox" data-att="${esc(t.username)}" ${t.attendanceAll ? 'checked' : ''}>` : ''}</td></tr>`).join('')}</table></div>`;
    }
});

Object.assign(bind, {
classes: () => {
        onForm('#clF', async (b) => {
            await api('/classes', {
                method: 'POST', body: b
            });
            show('classes');
        });
        $('#view').onchange = async (e) => {
            const d = e.target.dataset;
            try {
                if (d.hr !== undefined)
                    await api('/classes/' + d.hr, {
                        method: 'PATCH', body: { homeroom: e.target.value }
                    });
                if (d.dep !== undefined)
                    await api('/staff/' + d.dep, {
                        method: 'PATCH', body: { department: e.target.value }
                    });
                if (d.att !== undefined)
                    await api('/staff/' + d.att, {
                        method: 'PATCH', body: { attendanceAll: e.target.checked }
                    });
                toast('Saved');
            }
            catch (x) {
                alert(x.message);
            }
        };
        $('#view').onclick = async (e) => {
            const id = e.target.dataset.delc;
            if (id && confirm('Delete this class?')) {
                try {
                    await api('/classes/' + id, { method: 'DELETE' });
                    show('classes');
                }
                catch (x) {
                    alert(x.message);
                }
            }
        };
    }
});
