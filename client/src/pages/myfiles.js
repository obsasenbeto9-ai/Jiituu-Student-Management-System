// Page: myfiles
Object.assign(views, {
async myfiles() {
        const l = await api('/myfiles');
        return `<h2>My school files</h2><p class="who">Papers the school shared with you. You can open them but not change them.</p>${l.map(k => `<div class="box"><h3>${esc(k.name)} <span class="who mono">${k.id}</span></h3>${k.files.length ? `<table><tr><th>Kind</th><th>File</th><th>Note</th><th>Added</th><th></th></tr>${k.files.map(x => `<tr><td>${DOCT[x.type] || x.type}</td><td>${esc(x.name)}</td><td>${esc(x.note)}</td><td>${x.date.slice(0, 10)}</td><td><button class="ghost small" data-sid="${k.id}" data-open="${x.id}">View</button></td></tr>`).join('')}</table>` : '<p class="who">The school has not shared any file yet.</p>'}</div>`).join('') || '<p class="who">No student linked yet.</p>'}`;
    }
});

Object.assign(bind, {
myfiles: () => {
        $('#view').onclick = async (e) => {
            const d = e.target.dataset;
            if (!d.open)
                return;
            try {
                const r = await api(`/myfiles/${d.sid}/${d.open}/link`);
                window.open(r.url, '_blank', 'noopener');
            }
            catch (x) {
                alert(x.message);
            }
        };
    }
});
