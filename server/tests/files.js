// Student files: private scanned documents per student
const B = 'http://localhost:' + (process.env.PORT || 3999); let n = 0, bad = 0;
const call = async (m, p, tok, body) => { const r = await fetch(B + p, { method: m, headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: body && JSON.stringify(body) }); let j = {}; try { j = await r.json(); } catch {} return { s: r.status, j }; };
const ok = (name, cond) => { n++; if (!cond) bad++; console.log((cond ? 'ok   ' : 'FAIL ') + name); };
const pdf = 'data:application/pdf;base64,' + Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF').toString('base64');
(async () => {
  const sup = (await call('POST', '/api/login', null, { username: 'super', password: 'super123' })).j.token, st = (await call('GET', '/api/students', sup)).j[0];
  const t = await call('POST', '/api/login', null, { username: 'teacher', password: 'teach123' }); const tt = t.j.token;
  ok('overview lists students', (await call('GET', '/api/studentfiles', sup)).j.some(s => s.id === st.id));
  ok('wrong kind refused', (await call('POST', '/api/studentfiles/' + st.id, sup, { type: 'x', file: pdf, fileName: 'a.pdf' })).s === 400);
  ok('wrong file type refused', (await call('POST', '/api/studentfiles/' + st.id, sup, { type: 'birth', file: 'data:text/html;base64,PGI+', fileName: 'a.html' })).s === 400);
  const up = await call('POST', '/api/studentfiles/' + st.id, sup, { type: 'birth', note: 'scan', file: pdf, fileName: 'birth.pdf' }); ok('file saved', up.s === 200 && !up.j.file);
  const ls = (await call('GET', '/api/studentfiles/' + st.id, sup)).j; ok('file listed without storage path', ls.length === 1 && !ls[0].file);
  ok('overview counts it', (await call('GET', '/api/studentfiles', sup)).j.find(s => s.id === st.id).types.birth === 1);
  const lk = await call('GET', `/api/studentfiles/${st.id}/${up.j.id}/link`, sup); const f = await fetch(B + lk.j.url);
  ok('signed link opens the PDF', f.status === 200 && f.headers.get('content-type') === 'application/pdf');
  ok('bad signature refused', (await fetch(B + lk.j.url.replace(/sig=.*/, 'sig=x'))).status === 403);
  ok('teacher cannot see or add files', (await call('GET', '/api/studentfiles/' + st.id, tt)).s === 403 && (await call('POST', '/api/studentfiles/' + st.id, tt, { type: 'birth', file: pdf, fileName: 'a.pdf' })).s === 403);
  ok('no login = no list', (await call('GET', '/api/studentfiles/' + st.id)).s === 401);
  ok('student record does not expose files', !JSON.stringify((await call('GET', '/api/students', sup)).j).includes('birth.pdf'));
  // family access
  const fam = await call('POST', '/api/studentfiles/' + st.id, sup, { type: 'transfer', file: pdf, fileName: 'transfer.pdf', family: true }), hid = await call('POST', '/api/studentfiles/' + st.id, sup, { type: 'health', file: pdf, fileName: 'health.pdf' });
  const par = (await call('GET', '/api/users', sup)).j.find(u => u.role === 'parent' && (u.children || []).includes(st.id)), pl = par && (await call('POST', '/api/login', null, { username: par.username, password: 'parent123' })).j.token;
  const mine = pl && (await call('GET', '/api/myfiles', pl)).j; ok('parent sees only the shared file of the child', pl && mine.length === 1 && mine[0].files.length === 1 && mine[0].files[0].id === fam.j.id);
  ok('parent opens the shared file', (await fetch(B + (await call('GET', `/api/myfiles/${st.id}/${fam.j.id}/link`, pl)).j.url)).status === 200);
  ok('parent cannot open a hidden file', (await call('GET', `/api/myfiles/${st.id}/${hid.j.id}/link`, pl)).s === 404);
  ok('parent cannot use the admin pages', (await call('GET', '/api/studentfiles/' + st.id, pl)).s === 403);
  ok('admin shares the hidden file, parent now sees it', (await call('PATCH', `/api/studentfiles/${st.id}/${hid.j.id}`, sup, { family: true })).s === 200 && (await call('GET', '/api/myfiles', pl)).j[0].files.length === 2);
  ok('admin hides it again', (await call('PATCH', `/api/studentfiles/${st.id}/${hid.j.id}`, sup, { family: false })).s === 200 && (await call('GET', '/api/myfiles', pl)).j[0].files.length === 1);
  ok('deleted', (await call('DELETE', `/api/studentfiles/${st.id}/${up.j.id}`, sup)).s === 200 && !(await call('GET', '/api/studentfiles/' + st.id, sup)).j.some(x => x.id === up.j.id));
  console.log(`\n${n - bad}/${n} student-file checks passed`); if (bad) console.log('FAIL');
})().catch(e => { console.log('CRASH', e.message); process.exit(1); });
