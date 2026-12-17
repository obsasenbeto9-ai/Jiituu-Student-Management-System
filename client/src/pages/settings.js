// Page: settings
Object.assign(views, {
async settings() {
        const s = await api('/settings'), j = a => a.join(', ');
        return `<h2>Settings</h2><form id="setF" class="box" style="display:grid;gap:10px">
    <div class="box noprint" id="logoBox"><b>Logo</b><p class="who">The logo is shown at the top of the site, on ID cards and on report cards (PNG or JPG, square works best).</p><img src="/api/logo?v=${Date.now()}" alt="" onerror="this.style.display='none'" style="max-height:70px;display:block;margin:8px 0"><input type="file" id="logoF" accept="image/png,image/jpeg"> <button type="button" class="ghost small" id="logoDel">Remove logo</button></div>
    <label>School name<input name="schoolName" value="${esc(s.school.name)}"></label><label>Contact<input name="contact" value="${esc(s.school.contact)}"></label>
    <label>Academic year<input name="academicYear" value="${esc(s.academicYear)}"></label><label>Semesters<input name="semesters" value="${esc(j(s.semesters))}"></label>
    <label>Current semester<select name="semester">${s.semesters.map(x => `<option ${x === s.semester ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    <label>Assessment components (name:weight, total 100)<input name="components" value="${esc(s.components.map(c => c.name + ':' + c.weight).join(', '))}"></label>
    <label>Tie-break subject<select name="tieBreak">${s.subjects.map(x => `<option ${x === s.tieBreak ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    <label>Grades<input name="grades" value="${esc(j(s.grades))}"></label><label>Sections / classes<input name="sections" value="${esc(j(s.sections))}"></label>
    <label>Departments<input name="departments" value="${esc(j(s.departments))}"></label><label>Subjects<input name="subjects" value="${esc(j(s.subjects))}"></label>
    <label>Library categories<input name="libraryCategories" value="${esc(j(s.libraryCategories))}"></label><label>Permission categories<input name="permissionCategories" value="${esc(j(s.permissionCategories))}"></label><label>Keep audit log (days)<input name="retAudit" type="number" value="${s.retention.audit}"></label><label>Keep notifications (days)<input name="retNotif" type="number" value="${s.retention.notifications}"></label><label>Attendance mode<select name="attendanceMode"><option value="day" ${s.attendanceMode !== 'period' ? 'selected' : ''}>Per day</option><option value="period" ${s.attendanceMode === 'period' ? 'selected' : ''}>Per period</option></select></label><label>Permission response time (days)<input name="responseDays" type="number" value="${s.responseDays}"></label><button class="btn">Save settings</button></form>`;
    }
});

Object.assign(bind, {
settings: () => {
        const lf = $('#logoF');
        if (lf)
            lf.onchange = async () => {
                try {
                    await api('/logo', {
                        method: 'POST', body: { logo: await readFile(lf.files[0]) }
                    });
                    toast('Logo saved');
                    setLogo();
                    show('settings');
                }
                catch (x) {
                    alert(x.message);
                }
            };
        const ld = $('#logoDel');
        if (ld)
            ld.onclick = async () => {
                await api('/logo', { method: 'DELETE' });
                setLogo();
                show('settings');
            };
        return onForm('#setF', async (b) => {
            const L = v => v.split(',').map(x => x.trim()).filter(Boolean);
            await api('/settings', {
                method: 'PUT', body: {
                    school: {
                        name: b.schoolName, contact: b.contact
                    }, academicYear: b.academicYear, semesters: L(b.semesters), semester: b.semester,
                    components: L(b.components).map(x => {
                        const [name, weight] = x.split(':');
                        return {
                            name: name.trim(), weight: Number(weight)
                        };
                    }), tieBreak: b.tieBreak,
                    grades: L(b.grades), sections: L(b.sections), departments: L(b.departments), subjects: L(b.subjects), responseDays: Number(b.responseDays), attendanceMode: b.attendanceMode, libraryCategories: L(b.libraryCategories), permissionCategories: L(b.permissionCategories), retention: {
                        audit: Number(b.retAudit), notifications: Number(b.retNotif)
                    }
                }
            });
            toast('Settings saved');
            show('settings');
        });
    }
});
