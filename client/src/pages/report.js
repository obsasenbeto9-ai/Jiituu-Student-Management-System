// Page: report
Object.assign(views, {
async report() {
        const st = await api('/students');
        return `<h2>Report card</h2><form class="inline noprint" id="pick"><select name="id">${st.map(s => `<option value="${s.id}">${esc(s.name)} (${s.id})</option>`).join('')}</select><button class="btn">Show</button><select name="semester">${(await api('/settings')).semesters.map(x => `<option>${x}</option>`).join('')}</select><button type="button" class="ghost" id="pdfBtn">Download PDF</button><button type="button" class="ghost" onclick="print()">Print</button></form><div id="card"></div>`;
    }
});

Object.assign(bind, {
report: () => {
        onForm('#pick', b => loadCard(b.id, b.semester));
        const o = $('#pick select option');
        if (o)
            loadCard(o.value, $('#pick [name=semester]').value);
        $('#pdfBtn').onclick = async () => {
            const f = $('#pick'), r = await fetch(`/api/reportcard/${f.id.value}/pdf?semester=${encodeURIComponent(f.semester.value)}`, { headers: { Authorization: 'Bearer ' + token } });
            if (!r.ok)
                return alert((await r.json()).error);
            const a = document.createElement('a');
            a.href = URL.createObjectURL(await r.blob());
            a.download = `report-card-${f.id.value}.pdf`;
            a.click();
        };
    }
});
