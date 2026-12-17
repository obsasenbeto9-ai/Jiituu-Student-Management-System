// Page: assignments
Object.assign(views, {
async assignments() {
        const [a, set] = await Promise.all([api('/assignments'), api('/settings')]);
        return `<h2>Teacher assignments</h2><p class="who">Teachers can enter marks and attendance only for these classes and subjects.</p><form class="inline" id="asF"><select name="teacher">${a.teachers.map(t => `<option value="${esc(t.username)}">${esc(t.name)}</option>`).join('')}</select><input name="cls" placeholder="Class e.g. 10A" required><select name="subject">${set.subjects.map(x => `<option>${x}</option>`).join('')}</select><button class="btn">Assign</button></form>
    <div class="box"><table><tr><th>Teacher</th><th>Class</th><th>Subject</th><th></th></tr>${a.list.map(x => `<tr><td>${esc((a.teachers.find(t => t.username === x.teacher) || {}).name || x.teacher)}</td><td>${esc(x.cls)}</td><td>${esc(x.subject)}</td><td><button class="ghost small" data-cls="${esc(x.cls)}" data-sub="${esc(x.subject)}">Remove</button></td></tr>`).join('')}</table></div>`;
    }
});

Object.assign(bind, {
assignments: () => {
        onForm('#asF', async (b) => {
            await api('/assignments', {
                method: 'POST', body: b
            });
            show('assignments');
        });
        $('#view').onclick = async (e) => {
            const d = e.target.dataset;
            if (d.cls) {
                await api('/assignments', {
                    method: 'DELETE', body: {
                        cls: d.cls, subject: d.sub
                    }
                });
                show('assignments');
            }
        };
    }
});
