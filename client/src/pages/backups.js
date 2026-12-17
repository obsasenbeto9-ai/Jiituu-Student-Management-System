// Page: backups
Object.assign(views, {
async backups() {
        const l = await api('/backups');
        return `<h2>Backups</h2><p class="who">A backup is made automatically every day and kept for 14 days.</p><p><button class="btn" id="bkNow">Back up now</button></p><div class="box"><table><tr><th>Backup</th><th></th></tr>${l.map(f => `<tr><td class="mono">${f}</td><td><button class="ghost small" data-rs="${f}">Restore</button></td></tr>`).join('')}</table></div>`;
    }
});

Object.assign(bind, {
backups: () => {
        $('#bkNow').onclick = async () => {
            await api('/backups', { method: 'POST' });
            show('backups');
        };
        $('#view').onclick = async (e) => {
            const f = e.target.dataset.rs;
            if (f && confirm('Restore ' + f + '? Current data is backed up first.')) {
                await api('/backups/' + f + '/restore', { method: 'POST' });
                toast('Backup restored');
                show('backups');
            }
        };
    }
});
