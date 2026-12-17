// Page: library
Object.assign(views, {
async library() {
        const l = await api('/library'), can = isAdmin() || roles().includes('librarian'), cats = (await api('/settings')).libraryCategories;
        return `<h2>Digital library</h2>${can ? `<form class="inline" id="addB"><input name="title" placeholder="Title" required><input name="author" placeholder="Author"><select name="category">${cats.map(c => `<option>${esc(c)}</option>`).join('')}</select><select name="schoolId">${(roles().includes('superadmin') ? '<option value="*">All schools</option>' : '') + (await api('/schools')).filter(x => roles().includes('superadmin') || [me.schoolId, ...(me.schoolIds || [])].includes(x.id)).map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select><input name="description" placeholder="Description"><input type="file" name="pdf" accept="application/pdf"><label>Cover <input type="file" name="cover" accept="image/png,image/jpeg"></label><label><input type="checkbox" name="pub" checked style="flex:0;min-width:0"> Publish now</label><label><input type="checkbox" name="dl" checked style="flex:0;min-width:0"> Allow download</label><button class="btn">Publish</button></form>` : ''}
    <input id="q" placeholder="Search books…" style="width:100%;margin-bottom:14px"><div class="books">${l.map(b => `<div class="book" data-t="${esc((b.title + b.category).toLowerCase())}"><div class="cover" ${b.cover ? `style="background:url(${b.cover}) center/cover"` : ''}>${b.cover ? '' : esc(b.title[0])}</div><div><h3>${esc(b.title)}</h3><p>${esc(b.author)}</p><span class="pill">${esc(b.category)}</span>${b.status !== 'Published' ? ` <span class="pill Pending">${b.status}</span>` : ''}${can ? `<p class="noprint"><button class="ghost small" data-lib="${b.id}" data-act="${b.status === 'Published' ? 'Unpublished' : 'Published'}">${b.status === 'Published' ? 'Unpublish' : 'Publish'}</button> <button class="ghost small" data-lib="${b.id}" data-act="edit">Edit</button> <button class="ghost small" data-lib="${b.id}" data-act="delete">Delete</button></p>` : ''}${b.fileUrl ? `<p><a href="/api/library/${b.id}/file?t=${token}" target="_blank">Preview</a>${b.downloadAllowed ? ` · <a href="/api/library/${b.id}/file?download=1&t=${token}" target="_blank">Download</a>` : ''}</p>` : ''}</div></div>`).join('')}</div>`;
    }
});

Object.assign(bind, {
library: () => {
        $('#view').onclick = async (e) => {
            const d = e.target.dataset;
            if (!d.lib)
                return;
            try {
                if (d.act === 'delete') {
                    if (!confirm('Delete this resource?'))
                        return;
                    await api('/library/' + d.lib, { method: 'DELETE' });
                }
                else if (d.act === 'edit') {
                    const title = prompt('New title');
                    if (!title)
                        return;
                    await api('/library/' + d.lib, {
                        method: 'PATCH', body: {
                            title, description: prompt('Description') || ''
                        }
                    });
                }
                else
                    await api('/library/' + d.lib, {
                        method: 'PATCH', body: { status: d.act }
                    });
                show('library');
            }
            catch (x) {
                alert(x.message);
            }
        };
        const f = $('#addB');
        if (f)
            f.onsubmit = async (e) => {
                e.preventDefault();
                const fd = new FormData(f), file = fd.get('pdf'), b = {
                    title: fd.get('title'), author: fd.get('author'), category: fd.get('category'), schoolId: fd.get('schoolId'), description: fd.get('description'), downloadAllowed: fd.get('dl') === 'on', publish: fd.get('pub') === 'on'
                };
                const cv = fd.get('cover');
                if (cv && cv.size)
                    b.cover = await readFile(cv);
                if (file && file.size) {
                    b.fileName = file.name;
                    b.file = await new Promise(r => {
                        const rd = new FileReader();
                        rd.onload = () => r(rd.result);
                        rd.readAsDataURL(file);
                    });
                }
                try {
                    await api('/library', {
                        method: 'POST', body: b
                    });
                    show('library');
                }
                catch (x) {
                    alert(x.message);
                }
            };
        $('#q').oninput = e => document.querySelectorAll('.book').forEach(b => b.classList.toggle('hide', !b.dataset.t.includes(e.target.value.toLowerCase())));
    }
});
