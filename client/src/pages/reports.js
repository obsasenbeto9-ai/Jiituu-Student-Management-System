// Page: reports
Object.assign(views, {
async reports() {
        const r = await api('/reports');
        window._rep = r;
        return `<h2>Reports & analytics</h2><p class="noprint"><button class="btn" id="xlsx">Export Excel</button> <button class="ghost" onclick="print()">Download PDF</button></p>
    <div class="stats"><div class="stat"><b>${r.fees.collected.toLocaleString()}</b><span>Fees collected (ETB)</span></div><div class="stat"><b>${r.fees.outstanding.toLocaleString()}</b><span>Outstanding (ETB)</span></div>${r.permissions.map(p => `<div class="stat"><b>${p.count}</b><span>${p.status} permissions</span></div>`).join('')}</div>
    <div class="stats">${Object.entries(r.totals).map(([k, v]) => `<div class="stat"><b>${v}</b><span>${k.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase())}</span></div>`).join('')}</div>
    ${['bySchool', 'bySection', 'bySubject', 'attendance', 'documents', 'library', 'topStudents', 'activity'].map(k => r[k].length ? `<div class="box"><h3>${{
            bySchool: 'Students by school', bySection: 'Students by class', bySubject: 'Performance by subject', attendance: 'Attendance', documents: 'Document verification', library: 'Library uploads & downloads', topStudents: 'Ranking (top 10)', activity: 'User activity'
        }[k]}</h3><table><tr>${Object.keys(r[k][0]).map(h => `<th>${h}</th>`).join('')}</tr>${r[k].map(row => `<tr>${Object.values(row).map(v => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</table></div>` : '').join('')}
    <div class="box"><h3>By grade</h3><table><tr><th>Grade</th><th>Students</th><th>Average</th><th>Attendance</th></tr>${r.byGrade.map(g => `<tr><td>${esc(g.grade)}</td><td>${g.students}</td><td><div class="bar"><i style="width:${g.average}%"></i></div>${g.average}</td><td><div class="bar"><i style="width:${g.attendance}%"></i></div>${g.attendance}%</td></tr>`).join('')}</table></div>`;
    }
});

Object.assign(bind, {
reports: () => {
        $('#xlsx').onclick = () => {
            const r = window._rep, wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(r.byGrade), 'By grade');
            XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([r.fees]), 'Fees');
            XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(r.permissions), 'Permissions');
            ['bySchool', 'bySection', 'bySubject', 'attendance', 'documents', 'library', 'topStudents', 'activity'].forEach(k => r[k].length && XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(r[k]), k));
            XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([r.totals]), 'Totals');
            XLSX.writeFile(wb, 'JIITUU-report.xlsx');
        };
    }
});
