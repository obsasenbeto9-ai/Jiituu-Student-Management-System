// Page: verify
Object.assign(views, {
async verify() {
        return `<h2>Verify student ID</h2><div class="box"><form class="inline" id="ver"><input name="qr" placeholder="Scanned QR token, e.g. a1f93c0de2b4" required><button class="btn">Verify</button></form><div id="vres"></div></div>`;
    }
});

Object.assign(bind, {
verify: () => onForm('#ver', async (b) => {
        const r = await api('/verify/' + encodeURIComponent(b.qr));
        $('#vres').innerHTML = r.valid ? `<p>${r.photo ? `<img data-photo="${r.id}" alt="" style="width:64px;border-radius:8px;vertical-align:middle"> ` : ''}<span class="pill Approved">Valid</span> ${esc(r.name)} · Grade ${esc(r.grade)} · ${esc(r.school)}</p>` : '<p><span class="pill Rejected">Invalid or revoked</span></p>';
    })
});
