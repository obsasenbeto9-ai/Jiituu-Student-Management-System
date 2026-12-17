# JIITUU — Student Management & Digital Services System

## Project structure
```
jiituu/
├── client/                      Browser app (what users see)
│   ├── index.html
│   ├── css/style.css
│   └── src/
│       ├── i18n.js              translations (English, Afaan Oromoo, Amharic)
│       ├── core/                dom helpers, sign-in state, calls to the server (api)
│       ├── shell/               menu (who sees which page), page router, sign in / out
│       ├── ui/                  shared pieces: forms, photos, ID card, map, transcript table
│       ├── pages/               ONE FILE PER PAGE: dashboard, students, accounts, studentfiles ...
│       │                        each file has the page HTML (views) and its buttons/forms (bind)
│       └── boot/start.js        sign-in link, reset link, restore session
├── server/
│   ├── src/
│   │   ├── index.js             starts the server (http or https)
│   │   ├── app.js               builds the Express app: setup + every route group
│   │   ├── config.js            paths and port
│   │   ├── db/                  index.js (MongoDB or data.json), seed.js (demo data)
│   │   ├── middleware/          auth.js (sign-in, roles, page permissions, 2FA), setup.js (headers, static files)
│   │   ├── lib/                 security, files, mail, notify, perms, access (link + password), grades, pdf, backup ...
│   │   └── routes/              auth, users, students, classes, marks, fees, attendance, library, studentfiles ...
│   ├── tests/                   automatic checks: smoke, twofa, staff, files
│   ├── fonts/                   optional Ethiopic font for Amharic PDFs
│   └── data.json, private/, uploads/, backups/   created at run time (not in git)
├── .env.example                 copy to server/.env and fill in
├── docker-compose.yml           local MongoDB (optional)
└── package.json                 root shortcuts: npm install, npm start, npm test
```
Where to change things: a new API endpoint goes into the matching file in `server/src/routes/`; a rule shared by several routes goes into `server/src/lib/`; a page's screen and behaviour are both in `client/src/pages/<page>.js`; a new page also needs one line in `client/src/shell/menu.js` and one `<script>` line in `client/index.html`.

The server serves the `client/` folder, so one command starts both: `npm install` then `npm start` in this folder, then open http://localhost:3000. The `.env` file lives in `server/`.

Full-stack web app built from the JIITUU project documentation (Node.js + Express API, HTML/CSS/JS frontend, light & dark themes).

## Tests
`npm test` runs the smoke test, `npm run test:2fa` the two-factor test, `npm run test:all` both. Each test starts the server by itself on port 3999 with a fresh throw-away database and the right 2FA setting, so your real `data.json` is never touched. (Before, `npm test` needed a server already running and failed because administrators must use 2FA.)

## Languages: English, Afaan Oromoo, አማርኛ
Every admin and user chooses their own language with the **Language** box at the top of the page (also on the sign-in window). The choice is saved in their account (and in the browser before sign-in), so it follows them to any device.
- `client/src/i18n.js` holds the translations: a table of rows `['English', 'Afaan Oromoo', 'አማርኛ']`. To fix a word or add a sentence, edit or add a row. Rows with `{0}` are sentences that contain a name or number. Text that has no row simply stays in English.
- Server messages (errors and notifications) are translated in the browser by the same table, so old notifications are translated too.
- Dropdown *values* (e.g. Present / Absent, Semester 1, Monday) always stay English inside the system; only the displayed words change.
- PDFs (ID card, report card, transcript) stay in English as official documents. Afaan Oromoo names print normally. For **Amharic names** in PDFs, put the font file `NotoSansEthiopic-Regular.ttf` (optionally `NotoSansEthiopic-Bold.ttf`) in `server/fonts/`; it is used automatically.
- API: `PUT /api/language` with `{ "lang": "en" | "om" | "am" }`.

## Run in VS Code with a database
1. Install **Node.js 18+** and open this folder in VS Code (install the recommended extensions: *MongoDB for VS Code*).
2. Get MongoDB: free **MongoDB Atlas** cluster, or locally with `docker compose up -d`.
3. Copy `server/.env.example` to `server/.env`; set `MONGODB_URI` (Atlas: Connect → Drivers → copy the string) and a long random `JWT_SECRET`.
4. Terminal: `npm install` then `npm start` (or press F5 → "Run JIITUU"). Open http://localhost:3000
5. In the MongoDB extension, connect with the same URI: database `jiituu`, collection `store`.

First start seeds demo data, or imports your existing `data.json` automatically. Without `MONGODB_URI` the app keeps using `data.json`.
Data model: one document per collection in `store` (`students`, `users`, `fees`, `audit`, ...). The app keeps a live copy in memory and writes only changed collections to MongoDB. This suits a pilot; for very large schools split each collection into its own MongoDB collection.
Uploaded files still live in `private/` and `uploads/` on the server disk. On a cloud host use a persistent disk or move them to object storage (Cloudinary/S3).

## Demo accounts
| Role | Username | Password |
|---|---|---|
| Super admin | super | super123 |
| School admin | admin | admin123 |
| Teacher | teacher | teach123 |
| Librarian | librarian | lib123 |
| Parent | parent | parent123 |
| Student | JT-1001 | JT-1001 (ID number is username and password) |

Data is saved to `data.json` (delete it to reset). For production, replace the JSON store with MongoDB (MERN) and hash passwords.

## New modules
Attendance (teachers take daily attendance), Fees (payments with receipt numbers), Timetable, and Report card (use **Download PDF** → "Save as PDF" in the print dialog).
Also: multiple schools with data isolation, Super Admin school & account management, teacher marks entry with locking and audit log, printable ID card with real QR code, document verification & general services, and notifications (absence, marks, decisions).
Also: Reports & analytics (Excel + PDF export), PDF upload to the digital library (preview/download), bulk student import from Excel, and Certificates of Achievement for the Top 3. Uploaded files are stored in `uploads/`.

## Security & governance (v3)
- Passwords hashed with scrypt (old plain passwords are converted automatically on start). Signed login tokens (8 h). Set `JWT_SECRET` in production.
- Two-factor authentication (Google Authenticator) from the dashboard; required for administrators.
- Super Admin can suspend, restore or withdraw authority instantly; the last active Super Admin is protected.
- Student documents are stored in `private/` and open only for the owner, linked parent and same-school admins. Statuses: Submitted, Under Review, Verified, Rejected (with reason), Resubmission Required.
- Permissions: "More info" with comments, overdue flag, approved absence/medical marks attendance as Excused. Fees show overdue.

## v4
Settings (school profile, academic year, semesters, weighted assessment components, tie-break subject, grades, sections, departments, subjects), announcements, parents & guardian linking, publication consent, timetable builder with teacher/room conflict detection, celebration approval with Student of the Year and history, and real-time notifications (Server-Sent Events).

## v5 — email, SMS, password recovery, backups, full reports
Set these environment variables (e.g. in a `.env` loaded by your host):
| Variable | Purpose |
|---|---|
| `JWT_SECRET` | Secret for signing login tokens |
| `BASE_URL` | Public site address, used in password-reset links |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Email (nodemailer). Without them, emails are printed in the server console |
| `SMS_URL`, `SMS_TOKEN`, `SMS_SENDER` | SMS provider HTTP endpoint; receives JSON `{ to, message, sender }` |

- Users add email/phone and choose email/SMS notifications in **My profile**.
- **Forgot password?** on the sign-in screen sends a 30-minute reset link.
- Backups: automatic daily copy in `backups/` (14 kept); Super Admin can back up now or restore.
- Reports: totals, students by school/class, performance by subject, attendance, documents, library uploads & downloads, top-10 ranking, user activity — all exportable to Excel and PDF.

## v6
- Teacher assignments (class + subject); teachers see, mark and take attendance only for assigned classes.
- 2FA is required for Super Admins and School Admins (set `REQUIRE_2FA=false` only for local testing).
- Edit students, status (Active/Transferred/Graduated/Suspended), student photo, ID reissue that revokes the old QR; verification shows the photo.
- Permission categories from Settings, attachments, admins notified of new requests.
- Fee structures per grade/term, PDF receipts, overdue reminders (manual + weekly).
- Top 3 by grade and section. Dark theme is black & gold (section 16).

## v7
Library management (draft/publish/unpublish, edit, delete, covers, categories from Settings), 10-minute signed links for private files, exam schedule, marks import/export with Excel, parent-initiated student registration, invitations by email, audit log with IP address, data retention settings, and "show all" pagination for long tables.

## v8
Per-period attendance (Settings → Attendance mode), several roles per person and per-area switches (Accounts → Roles & access), file content checks (PDF/PNG/JPEG signatures) with optional ClamAV scanning (`CLAMAV=1`, needs `clamscan` installed), 10-minute signed links for student photos, award cards for celebrations.

## v9
- **Staff map (Super Admin):** teachers and school admins who tick "Share my location with the Super Administrator" in My profile appear on an OpenStreetMap (Leaflet) map with school positions. Browsers allow location only on https or localhost.
- **School administrators:** only the Super Admin can register them (Accounts / Invite), with a limit per school (default 3, set in Schools).
- **Marks:** teachers can enter marks only for their assigned class+subject, only for active students, with a valid component and score 0–100. A mark can be entered once; a later change goes to **Mark approvals** for the school admin. Locked periods stay locked. All actions are in the audit log.

## v10
- **Classes & staff** (admin): add/delete classes, homeroom teacher per class, department per teacher, and "takes attendance for all classes" per teacher. Homeroom teachers can take attendance for their own class.
- **Several roles:** all pages honour extra roles. **Switches** can be whole areas (`fees`) or only reading/changing (`fees:write`, `marks:read`).
- **Librarians** can serve several schools; library resources belong to one school or to all schools.
- **Resubmission:** when a document is "Resubmission Required", the owner uploads a new file on the same request; history is kept.
- **Report card:** choose a previous semester; **Download PDF** is generated by the server (Latin text only).
- **Security:** login lockout (5 wrong passwords = 15 min), rate limiting on sign-in and password reset, security headers, HTTPS redirect/HSTS and optional built-in https (see `.env.example`). Lockout counters are kept in memory and reset when the server restarts.

## Testing (v11)
`tests/smoke.js` runs 60 checks against a running server (sign-in for every role, role limits, marks rules and approvals, attendance, fees, documents and resubmission, signed file links, library upload, timetable conflicts, celebrations, reports, backups, map, admin limits, lockout).
1. Use an empty database: delete `data.json` (or use an empty MongoDB database).
2. Start the server: `PORT=3999 REQUIRE_2FA=false npm start` (on Windows PowerShell: `$env:PORT=3999; $env:REQUIRE_2FA="false"; npm start`).
3. In a second terminal: `npm test`.
`tests/twofa.js` checks the two-factor flow and must run against a fresh database with 2FA required (do not set `REQUIRE_2FA`): `PORT=3999 npm start`, then `npm run test:2fa`.

## v12 — Transcripts (Ethiopia)
Menu **Transcripts**: two official formats.
- **Special boarding school admission:** Grades 7–8 (both semesters of each year; Grade 8 regional exam shown if entered).
- **University admission:** Grades 9–12 and the Grade 10 national examination (Grade 12 examination shown if entered).
School admin: *Archive results* saves the current year of all active students into their transcripts; *Add or correct a yearly record* is for earlier years and students who joined from other schools; *National or regional examination result* for Grade 8/10/12.
**Issue official PDF** creates a unique code, logged under the student; anyone can check it at `/#verify=CODE` (no sign-in). Incomplete transcripts need confirmation and say INCOMPLETE. Students and parents see their own record, download an *unofficial* PDF and send "Request official copy" to the school.
Demo: JT-1001 has Grades 7–8 records.

## v13 — photo upload, ID card PDF, semester table, logo
- **Student photo + ID card PDF:** after the school approves the registration (status *Active*; admins can set *Pending approval* → *Active (approve)* in Students), the student signs in with the **ID number** (username and password) and uploads a photo on the dashboard. The photo is cropped to passport shape and the system immediately downloads the **ID card as PDF** (front and back, real card size, with logo, photo, ID No, grade, QR). Students/parents can download it again from *ID card*. Pending students cannot sign in.
- **Report card & transcript tables:** every subject shows each semester's score and the **Average** (Semester 1 = 90, Semester 2 = 98 → 94), then **Total**, **Average**, **Conduct** and **Absent (days)** rows for each semester. The report card PDF is now made with pdfkit (logo + photo).
- **Conduct / absent per semester:** teachers (own classes) and admins set them under *Report card*. Blank absent days = counted automatically from attendance (attendance now remembers the semester). *Archive results* and *Add yearly record* store them in the transcript.
- **Logo:** administrators upload the logo in *Settings* (PNG/JPG). It appears on the site header, ID cards and report cards.
- New packages: `pdfkit`, `qrcode` → run `npm install` once. PDF fonts are Latin only (Afaan Oromoo, English); other scripts print as `?`.

## v14 — Staff accounts, page permissions, password reset
- **Register staff (Accounts → Register staff, Super Admin only):** enter name, role (admin / teacher / librarian), school, email/phone and tick the **pages** the person may open. The system makes the **username and password**, shows them once to the Super Admin (with Copy), and sends them by email/SMS when an address or phone is given. The person signs in directly with them and must choose their own password first.
- **Add or remove authority later:** Accounts → **Pages** (tick/untick pages), **Suspend / Restore**, **Remove**. Changes apply on the person's next request. The menu shows only permitted pages and the server refuses the rest (`perms` on the user; users without `perms` keep their role defaults). A page can only be granted if the person's role (or extra role) can use it.
- **Forgotten username/password:** Accounts → **Reset password** makes a new password (optionally also resets two-factor). Only the Super Admin can do this.
- **Profile:** every staff member can add a photo, job title, address, about text, email and phone, and change their own password (**My profile**). Photos are stored privately and shown through 10-minute signed links.
- API: `POST /api/users/staff`, `PATCH /api/users/:u {action:'perms', perms:[...]}`, `POST /api/users/:u/reset-password`, `POST /api/password`, `POST /api/profile/photo`, `GET /api/me`. Test: `node server/tests/run.js staff`.

### v14.1 — Link + password in two messages, several roles, view/full pages, admins who register staff
- Registration needs an **email**. The **sign-in link** is emailed; the **password** is sent separately (SMS if a phone is given, else a second email). It is never shown on screen. The person opens the link (valid 7 days, one use), types the password, then chooses a new one. Messages are sent in the person's language (English, Afaan Oromoo, Amharic). Set `BASE_URL`, SMTP and SMS in `.env`; without them messages are only printed in the server log.
- **Roles you can give:** admin, teacher, librarian (one main role + extra roles). Parent and student accounts keep their own forms. For each page choose **View only** or **Full**.
- **Admins who register staff:** on an admin's *Pages* dialog the Super Admin ticks which roles he may register (teacher / librarian) and how many people. The admin then sees *Accounts*, registers staff for his own school, can give at most the pages (and level) he has, and manages (pages, suspend, reset, remove) only staff he registered. Reducing an admin's pages later does not change staff he already registered.
- **Reset password** (Super Admin, or the admin who registered the person) sends a new link and a new password. Super Admin can also reset two-factor.

### v14.2 — Student files (replaces paper folders)
- **Student files** page (admin / super admin; a page the Super Admin can give or take away like any other): pick a student, add scanned papers (PDF, JPG, PNG, up to 10 MB, 30 per student) by kind: birth certificate, transfer / previous school certificate, previous report card, health record, parent/guardian ID, other. Add a note, view, delete.
- **Overview** table shows which student has which paper, and can list students missing a chosen paper.
- Files are stored in the private folder (never served statically) and open only through a 5-minute signed link; staff of another school cannot see them. Every add/delete is in the audit log.
- API: `GET /api/studentfiles`, `GET|POST /api/studentfiles/:id`, `GET /api/studentfiles/:id/:docId/link`, `DELETE /api/studentfiles/:id/:docId`. Test: `node server/tests/run.js files`.
- Note: the Backups page saves the database. Also copy `server/private/` (the scanned files) when you back up the server.

### v14.3 — Families can see shared files
- On **Student files** the admin ticks **Share with student and parents** when adding a file, or switches a file between *Hidden* and *Shared* later. Files are **hidden by default** (health papers and the like stay with the school). Sharing sends the student a notification.
- Students and parents get a read-only page **My school files** showing only the shared files of their own record / linked children. They cannot see hidden files, other students' files or the admin page. Same 5-minute signed links.
- API: `PATCH /api/studentfiles/:id/:docId {family}`, `GET /api/myfiles`, `GET /api/myfiles/:id/:docId/link`. Tests: `node server/tests/run.js files` (18 checks).

### v15 — Clean `src/` structure (no behaviour change)
- The server is now split into `server/src/` (config, db, middleware, lib, routes) and the client into `client/src/` (core, shell, ui, pages). Same features, same tests (smoke 83, twofa, staff 35, files 18) and browser checks all pass.
- Bug fixed on the way: with `SSL_KEY`/`SSL_CERT` set, the "resubmit request" route used to be skipped and the server tried to listen twice on the same port. Now it is always registered and the server listens once.
- Run all checks: `npm --prefix server run test:all`.
