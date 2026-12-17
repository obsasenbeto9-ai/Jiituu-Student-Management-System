// Page: idcard
Object.assign(views, {
async idcard() {
        const st = await api('/students');
        return `<h2>Digital ID card</h2><form class="inline noprint" id="pickId"><select name="id">${st.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select><button type="button" class="btn" id="idPdf">Download ID card (PDF)</button><button type="button" class="ghost" onclick="print()">Print</button>${isAdmin() ? '<button type="button" class="ghost" id="reiss">Reissue ID (revoke old QR)</button>' : ''}</form><div id="idc"></div>`;
    }
});

Object.assign(bind, {
idcard: async () => {
        const st = await api('/students'), sel = $('#pickId select');
        $('#idPdf').onclick = () => downloadPdf(`/students/${sel.value}/idcard.pdf`, `id-card-${sel.value}.pdf`).catch(x => alert(x.message));
        sel.onchange = () => drawId(st, sel.value);
        drawId(st, sel.value);
        const ri = $('#reiss');
        if (ri)
            ri.onclick = async () => {
                if (!confirm('Revoke the old QR code and issue a new ID?'))
                    return;
                await api('/students/' + sel.value + '/reissue', { method: 'POST' });
                toast('New ID issued');
                show('idcard');
            };
    }
});
