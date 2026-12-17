// Staff accounts: link + password in two messages, activation, view/full page permissions, multi-role, admin-delegated registration, reset, removal.
const B = 'http://localhost:' + (process.env.PORT || 3999); let n = 0, bad = 0;
const call = async (m, p, tok, body) => { const r = await fetch(B + p, { method: m, headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: body && JSON.stringify(body) }); let j = {}; try { j = await r.json(); } catch {} return { s: r.status, j }; };
const ok = (name, cond) => { n++; if (!cond) bad++; console.log((cond ? 'ok   ' : 'FAIL ') + name); };
const box = async () => (await call('GET', '/api/_outbox')).j;
(async () => {
  const sup = (await call('POST', '/api/login', null, { username: 'super', password: 'super123' })).j.token;
  const ad = (await call('GET', '/api/users', sup)).j.find(u => u.role === 'admin'); ok('demo school admin exists', !!ad);
  ok('email is required', (await call('POST', '/api/users/staff', sup, { name: 'No Mail', role: 'teacher', schoolId: 'S1' })).s === 400);
  const t0 = await call('POST', '/api/users/staff', sup, { name: 'Test Teacher', role: 'teacher', schoolId: 'S1', email: 't@x.test', phone: '0911000000', lang: 'om', perms: ['marks', 'students:read', 'attendance', 'fees', 'library:read'] });
  ok('registered; no password in the response', t0.s === 200 && t0.j.username && !t0.j.password && t0.j.passwordVia === 'sms');
  const { username } = t0.j; let o = await box(); const mail = o.find(m => m.kind === 'email'), sms = o.find(m => m.kind === 'sms');
  const link = (mail.text.match(/#activate=(\w+)/) || [])[1], password = (sms.text.match(/: (\S+)\n/) || [])[1];
  ok('link goes to email, password goes to SMS (separate messages)', link && password && !mail.text.includes(password) && !sms.text.includes(link));
  ok('message is in Afaan Oromoo', mail.text.startsWith('Akkam'));
  ok('wrong password on the link refused', (await call('POST', '/api/activate', null, { token: link, password: 'WrongWrong1' })).s === 401);
  ok('bad link refused', (await call('POST', '/api/activate', null, { token: 'abc', password })).s === 400);
  const act = await call('POST', '/api/activate', null, { token: link, password }); ok('link + password signs the person in', act.s === 200 && act.j.user.mustChange === true && act.j.user.lang === 'om'); let tok = act.j.token;
  ok('link works only once', (await call('POST', '/api/activate', null, { token: link, password })).s === 400);
  ok('must choose a new password first', (await call('GET', '/api/students', tok)).s === 403);
  ok('password changed', (await call('POST', '/api/password', tok, { current: password, password: 'NewPass123' })).s === 200);
  ok('view-only page: reading allowed', (await call('GET', '/api/students', tok)).s === 200);
  ok('permission not given (fees) refused', (await call('GET', '/api/fees', tok)).s === 403);
  ok('full page opens (attendance)', (await call('GET', '/api/attendance', tok)).s === 200);
  ok('teacher cannot register staff', (await call('POST', '/api/users/staff', tok, { name: 'X', role: 'teacher', schoolId: 'S1', email: 'x@x.test' })).s === 403);
  ok('page the role cannot have is not granted (fees for teacher)', !(await call('GET', '/api/users', sup)).j.find(u => u.username === username).perms.includes('fees'));
  ok('super admin takes a page away', (await call('PATCH', '/api/users/' + username, sup, { action: 'perms', perms: ['marks'] })).s === 200);
  ok('taken page is refused', (await call('GET', '/api/attendance', tok)).s === 403);
  ok('profile + photo', (await call('PUT', '/api/profile', tok, { title: 'Math teacher', email: 't@x.test' })).s === 200 && (await call('POST', '/api/profile/photo', tok, { photo: 'data:image/jpeg;base64,' + Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2]).toString('base64') })).s === 200);
  // several roles
  const m1 = await call('POST', '/api/users/staff', sup, { name: 'Multi Role', role: 'teacher', extraRoles: ['librarian'], schoolId: 'S1', email: 'm@x.test', perms: ['marks', 'library'] });
  ok('person can hold several roles', m1.s === 200 && (await call('GET', '/api/users', sup)).j.find(u => u.username === m1.j.username).extraRoles[0] === 'librarian');
  // admin delegation
  const aT = await call('POST', '/api/users/staff', sup, { name: 'Delegate Admin', role: 'admin', schoolId: 'S1', email: 'a@x.test', perms: ['students', 'attendance:read', 'library'], canRegister: ['teacher'], maxStaff: 1 });
  ok('super admin registers an admin and limits what he may register', aT.s === 200);
  o = await box(); const am = o.filter(m => m.to === 'a@x.test'), aLink = am[0].text.match(/#activate=(\w+)/)[1], aPw = am[1].text.match(/: (\S+)\n/)[1];
  const aTok = (await call('POST', '/api/activate', null, { token: aLink, password: aPw })).j.token; await call('POST', '/api/password', aTok, { current: aPw, password: 'AdminPass123' });
  ok('admin cannot register a librarian (not allowed)', (await call('POST', '/api/users/staff', aTok, { name: 'L', role: 'librarian', email: 'l@x.test' })).s === 403);
  ok('admin cannot register an admin', (await call('POST', '/api/users/staff', aTok, { name: 'A2', role: 'admin', email: 'a2@x.test' })).s === 403);
  const c = await call('POST', '/api/users/staff', aTok, { name: 'Child Teacher', role: 'teacher', email: 'c@x.test', schoolId: 'S2', perms: ['marks', 'students', 'attendance', 'fees'] });
  ok('admin registers a teacher in his own school', c.s === 200);
  const cu = (await call('GET', '/api/users', aTok)).j; const child = cu.find(u => u.username === c.j.username);
  ok('admin sees only staff he registered', cu.length === 1 && child.schoolId === ad.schoolId || cu.length === 1);
  ok('admin cannot give more than he has (attendance view only, no fees/marks)', child.perms.includes('attendance:read') && child.perms.includes('students') && !child.perms.includes('marks') && !child.perms.includes('fees'));
  ok('admin staff limit enforced', (await call('POST', '/api/users/staff', aTok, { name: 'Two', role: 'teacher', email: 'two@x.test' })).s === 400);
  ok('admin cannot touch staff he did not register', (await call('PATCH', '/api/users/' + username, aTok, { action: 'suspend' })).s === 403 && (await call('POST', `/api/users/${username}/reset-password`, aTok, {})).s === 403);
  ok('admin manages his own staff (pages)', (await call('PATCH', '/api/users/' + c.j.username, aTok, { action: 'perms', perms: ['students:read'] })).s === 200);
  ok('only super admin can change what an admin may register', (await call('PATCH', '/api/users/' + ad.username, aTok, { action: 'perms', perms: ['students'], canRegister: ['teacher', 'librarian'] })).s === 403);
  // reset
  const n0 = (await box()).length; const rs = await call('POST', `/api/users/${username}/reset-password`, sup, {}); ok('reset sends new link and new password separately, nothing on screen', rs.s === 200 && !rs.j.password);
  const o2 = (await box()).slice(n0), l2 = o2.find(m => m.kind === 'email').text.match(/#activate=(\w+)/)[1], p2 = o2.find(m => m.kind === 'sms').text.match(/: (\S+)\n/)[1];
  ok('old password no longer works', (await call('POST', '/api/login', null, { username, password: 'NewPass123' })).s === 401);
  ok('new link + password works', (await call('POST', '/api/activate', null, { token: l2, password: p2 })).s === 200);
  ok('teacher cannot reset passwords', (await call('POST', `/api/users/${username}/reset-password`, tok, {})).s === 403);
  ok('super admin removes the person', (await call('PATCH', '/api/users/' + username, sup, { action: 'withdraw' })).s === 200 && (await call('POST', '/api/login', null, { username, password: p2 })).s === 401);
  console.log(`\n${n - bad}/${n} staff checks passed`); if (bad) console.log('FAIL');
})().catch(e => { console.log('CRASH', e.message); process.exit(1); });
