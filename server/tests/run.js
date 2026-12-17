// Runs the automatic checks the right way: for each test it starts the server on port 3999 with a fresh throw-away database
// (your real data.json is never touched) and the correct 2FA setting, runs the test, then stops the server.
//   npm test          -> smoke test (REQUIRE_2FA=false, because the smoke test signs in as admin without an authenticator app)
//   npm run test:2fa  -> two-factor test (2FA required, as in real use)
//   npm run test:all  -> both
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const SUITES = { smoke: { file: 'smoke.js', env: { REQUIRE_2FA: 'false' } }, files: { file: 'files.js', env: { REQUIRE_2FA: 'false' } }, staff: { file: 'staff.js', env: { REQUIRE_2FA: 'false', TEST_OUTBOX: '1' } }, twofa: { file: 'twofa.js', env: {} } };
const names = process.argv.slice(2).length ? process.argv.slice(2) : ['smoke'];
const wait = ms => new Promise(r => setTimeout(r, ms));
async function up(port) { for (let i = 0; i < 50; i++) { try { await fetch(`http://localhost:${port}/api/logo`); return true; } catch { await wait(200); } } return false; }
async function run(name) {
  const s = SUITES[name]; if (!s) { console.log('Unknown test:', name, '(use smoke or twofa)'); return 1; }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'jiituu-test-')), env = { ...process.env, PORT: '3999', DATA_FILE: path.join(tmp, 'data.json'), ...s.env }; delete env.MONGODB_URI;
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'src', 'index.js')], { env, cwd: path.join(__dirname, '..'), stdio: 'ignore' });
  try { if (!(await up(3999))) { console.log('Server did not start for', name); return 1; }
    console.log(`\n=== ${name} ===`);
    return await new Promise(res => { const t = spawn(process.execPath, [path.join(__dirname, s.file)], { env, stdio: ['ignore', 'pipe', 'inherit'] }); let out = ''; t.stdout.on('data', d => { out += d; process.stdout.write(d); });
      t.on('close', () => res(/FAIL|CRASH/.test(out) || /: false/.test(out) ? 1 : 0)); });
  } finally { srv.kill(); fs.rmSync(tmp, { recursive: true, force: true }); } }
(async () => { let bad = 0; for (const n of names) bad += await run(n); console.log(bad ? '\nSome checks failed.' : '\nAll checks passed.'); process.exit(bad ? 1 : 0); })();
