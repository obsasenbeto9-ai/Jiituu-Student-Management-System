// PDF builders: report card, ID card, fonts, logo
const fs = require('fs');
const path = require('path');
const { ROOT } = require('../config');
const { incOf, subjScores } = require('./grades');
const { PRIV } = require('./files');
const { today } = require('./scope');

// Server-generated report card PDF (plain Latin text, no extra packages)
const makePdf = (title, rows) => {
    const e = t => String(t).replace(/[^\x20-\x7E]/g, '?').replace(/([\\()])/g, '\\$1'), per = 50, pages = [];
    for (let i = 0; i < rows.length || !pages.length; i += per)
        pages.push(rows.slice(i, i + per));
    const objs = ['<</Type/Catalog/Pages 2 0 R>>', `<</Type/Pages/Kids[${pages.map((_, i) => (5 + i * 2) + ' 0 R').join(' ')}]/Count ${pages.length}>>`, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold>>', '<</Type/Font/Subtype/Type1/BaseFont/Courier>>'];
    pages.forEach((pg, n) => {
        let y = 800, c = `BT /F1 15 Tf 50 ${y} Td (${e(title)}${pages.length > 1 ? ` - page ${n + 1}/${pages.length}` : ''}) Tj ET\n`;
        y -= 14;
        pg.forEach(r => {
            y -= 14;
            const bold = String(r).startsWith('**');
            c += `BT /${bold ? 'F1 11' : 'F2 9.5'} Tf 50 ${y} Td (${e(bold ? r.slice(2) : r)}) Tj ET\n`;
        });
        objs.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents ${6 + n * 2} 0 R/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>>>`, `<</Length ${Buffer.byteLength(c)}>>\nstream\n${c}endstream`);
    });
    let out = '%PDF-1.4\n';
    const off = objs.map((o, i) => {
        const at = Buffer.byteLength(out);
        out += `${i + 1} 0 obj\n${o}\nendobj\n`;
        return at;
    }), x = Buffer.byteLength(out);
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${objs.length + 1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
    return Buffer.from(out, 'latin1');
};

// ===== v13: semester table (average per subject), conduct & absent per semester, student photo + ID card PDF, school logo =====
const PDFDoc = require('pdfkit'), QRCode = require('qrcode');

const r1 = v => +(+v).toFixed(1), sum = a => a.reduce((x, y) => x + y, 0);

// Built-in PDF fonts are Latin only. Afaan Oromoo uses Latin letters, so it always prints. For Amharic (Ethiopic) names put a font file at
// server/fonts/NotoSansEthiopic-Regular.ttf (and optionally NotoSansEthiopic-Bold.ttf); it is then used automatically for those characters.
const ETH_FONT = ['NotoSansEthiopic-Regular.ttf', 'NotoSansEthiopic.ttf'].map(f => path.join(ROOT, 'fonts', f)).find(f => fs.existsSync(f)), ETH_BOLD = path.join(ROOT, 'fonts', 'NotoSansEthiopic-Bold.ttf');

const ETH = /[\u1200-\u139F]/;

const latin = t => String(t ?? '').replace(ETH_FONT ? /[^\x20-\x7E\u00A0-\u00FF\u1200-\u139F\u2019]/g : /[^\x20-\x7E\u00A0-\u00FF\u2019]/g, '?');

if (ETH_FONT) {
    const baseText = PDFDoc.prototype.text;
    PDFDoc.prototype.text = function (t, ...a) {
        if (typeof t !== 'string' || !ETH.test(t))
            return baseText.call(this, t, ...a);
        const prev = this._font, bold = /Bold/i.test((prev && prev.name) || '');
        this.font(bold && fs.existsSync(ETH_BOLD) ? ETH_BOLD : ETH_FONT);
        const r = baseText.call(this, t, ...a);
        this._font = prev;
        return r;
    };
}

// absent days of a semester: counted from attendance (one per date), unless a teacher/admin typed a number
const semInfo0 = (d, s, sem, year = d.settings.academicYear) => {
    const m = (((s.semData || {})[year]) || {})[sem] || {};
    const auto = new Set(d.attendance.filter(a => a.studentId === s.id && a.status === 'Absent' && (a.semester || d.settings.semester) === sem && (a.year || d.settings.academicYear) === year).map(a => a.date)).size;
    return {
        conduct: m.conduct || '', absent: m.absent ?? auto
    };
};

// per subject: score of each semester + average of the semesters (Semester 1 = 90, Semester 2 = 98 -> average 94)
const yearTable = (d, s) => {
    const c = d.settings, terms = c.semesters.map(x => {
        const inf = {};
        subjScores(s, c, x, inf);
        const sc = Object.fromEntries(Object.entries(subjScores(s, c, x)).map(([k, v]) => [k, r1(v)])), v = Object.values(sc);
        return {
            semester: x, incomplete: incOf(s, c, x), scores: sc, partial: inf.partial || [], total: r1(sum(v)), average: v.length ? r1(sum(v) / v.length) : null, ...semInfo0(d, s, x)
        };
    });
    const subjects = [...new Set(terms.flatMap(t => [...Object.keys(t.scores), ...Object.keys(t.incomplete).filter(k => k !== '*')]))].map(name => {
        const got = terms.map(t => t.scores[name]).filter(v => v !== undefined);
        return {
            name, scores: terms.map(t => t.scores[name] ?? null), average: got.length ? r1(sum(got) / got.length) : null
        };
    });
    const avs = subjects.map(x => x.average).filter(x => x !== null);
    return {
        terms, subjects, yearTotal: avs.length ? r1(sum(avs)) : null, yearAverage: avs.length ? r1(sum(avs) / avs.length) : null
    };
};

const assetPath = f => path.join(PRIV, path.basename(f));

const logoFile = d => d.settings.logo && fs.existsSync(assetPath(d.settings.logo)) ? assetPath(d.settings.logo) : null;

const pdfBuffer = fn => new Promise((ok, no) => {
    const doc = new PDFDoc({
        size: 'A4', margin: 40
    }), bufs = [];
    doc.on('data', b => bufs.push(b));
    doc.on('end', () => ok(Buffer.concat(bufs)));
    doc.on('error', no);
    try {
        fn(doc);
        doc.end();
    }
    catch (e) {
        no(e);
    }
});

const GREEN = '#0F6B5C', DARK = '#0B4A40', GOLD = '#E3A21A', INK = '#12312B', SOFT = '#5A716B';

// Report card PDF: every subject with its semester scores and the average, then Total, Average, Conduct, Absent
const reportCardPdf = async (d, r) => {
    const lg = logoFile(d), st = d.students.find(x => x.id === r.id), ph = st && st.photo && fs.existsSync(assetPath(st.photo)) ? assetPath(st.photo) : null;
    return pdfBuffer(doc => {
        const W = 515, L = 40;
        let y = 40;
        doc.rect(0, 0, 595.28, 92).fill(GREEN);
        doc.rect(0, 92, 595.28, 4).fill(GOLD);
        if (lg) {
            doc.roundedRect(L, 18, 60, 60, 8).fill('#fff');
            try {
                doc.image(lg, L + 4, 22, {
                    fit: [52, 52], align: 'center', valign: 'center'
                });
            }
            catch { }
        }
        doc.fillColor('#fff').font('Helvetica-Bold').fontSize(18).text(latin(r.school), lg ? L + 70 : L, 26, { width: W - 80 });
        doc.font('Helvetica').fontSize(11).fillColor('#F3E3B0').text('STUDENT REPORT CARD  |  Academic year ' + latin(r.year), lg ? L + 70 : L, 52);
        y = 112;
        if (ph) {
            try {
                doc.image(ph, L + W - 70, y, {
                    cover: [70, 88], align: 'center', valign: 'center'
                });
                doc.rect(L + W - 70, y, 70, 88).lineWidth(1).stroke(GREEN);
            }
            catch { }
        }
        doc.fillColor(INK).font('Helvetica-Bold').fontSize(15).text(latin(r.name), L, y, { width: W - 90 });
        doc.font('Helvetica').fontSize(10.5).fillColor(SOFT);
        doc.text(`ID No: ${r.id}`, L, y + 24).text(`Grade ${latin(r.grade)}${latin(r.section)}`, L, y + 40).text(`Rank (${latin(r.semester)}): ${r.rank} of ${r.of}`, L, y + 56);
        y += 106;
        const cols = [{
                h: 'Subject', w: 515 - 70 * (r.terms.length + 1)
            }, ...r.terms.map(t => ({
                h: t.semester.replace('Semester', 'Sem.'), w: 70, a: 'center'
            })), {
                h: 'Average', w: 70, a: 'center'
            }];
        const row = (cells, o = {}) => {
            const h = 20;
            if (o.fill)
                doc.rect(L, y, W, h).fill(o.fill);
            let x = L;
            cells.forEach((c, i) => {
                doc.fillColor(o.color || INK).font(o.bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(10).text(latin(c ?? '-'), x + 6, y + 5.5, {
                    width: cols[i].w - 12, align: cols[i].a || 'left', lineBreak: false
                });
                x += cols[i].w;
            });
            doc.moveTo(L, y + h).lineTo(L + W, y + h).lineWidth(.4).stroke('#CBD8D3');
            y += h;
        };
        row(cols.map(c => c.h), {
            fill: GREEN, color: '#fff', bold: true
        });
        r.subjects.forEach((s, i) => row([s.name, ...s.scores.map((v, k) => r.terms[k].incomplete[s.name] || r.terms[k].incomplete['*'] ? 'INC' : v ?? '-'), s.average ?? '-'], { fill: i % 2 ? '#F3F7F5' : null }));
        row(['Total', ...r.terms.map(t => t.average === null ? '-' : t.total), r.yearTotal], {
            bold: true, fill: '#E4EFEA'
        });
        row(['Average', ...r.terms.map(t => t.average ?? '-'), r.yearAverage ?? '-'], {
            bold: true, fill: '#E4EFEA'
        });
        row(['Conduct', ...r.terms.map(t => t.conduct || '-'), ''], { fill: null });
        row(['Absent (days)', ...r.terms.map(t => t.absent), r.terms.reduce((a, t) => a + (+t.absent || 0), 0)], {});
        y += 40;
        doc.fillColor(SOFT).font('Helvetica').fontSize(10).text('Homeroom teacher: ______________________', L, y).text('Director: ______________________', L + 290, y);
        const incs = r.terms.flatMap(t => Object.entries(t.incomplete).map(([k, v]) => `${t.semester}: ${k === '*' ? 'all subjects' : k} (${v})`));
        if (incs.length)
            doc.fillColor('#B3261E').fontSize(9).text('INC = Incomplete - ' + latin(incs.join('; ')), L, y + 24, { width: W });
        doc.fillColor(SOFT).fontSize(8).text('Average = mean of the semester scores. Issued ' + today() + ' by ' + latin(r.school), L, 800, {
            width: W, align: 'center'
        });
    });
};

// Student ID card PDF (A4 sheet, front and back at real CR80 size 85.6 x 54 mm)
const idCardPdf = async (d, s) => {
    const school = (d.schools.find(x => x.id === s.schoolId) || {}).name || d.settings.school.name, lg = logoFile(d), photo = s.photo && fs.existsSync(assetPath(s.photo)) ? assetPath(s.photo) : null;
    const qr = await QRCode.toBuffer('JIITUU:' + s.qr, {
        margin: 1, width: 240, errorCorrectionLevel: 'M'
    }), yr = d.settings.academicYear, to = +String(yr).slice(0, 4) + 1;
    return pdfBuffer(doc => {
        const CW = 242.65, CH = 153.07, X = (595.28 - CW) / 2;
        const card = (Y, draw) => {
            doc.save();
            doc.roundedRect(X, Y, CW, CH, 9).clip();
            draw(Y);
            doc.restore();
            doc.roundedRect(X, Y, CW, CH, 9).lineWidth(.6).stroke('#9DB5AD');
        };
        doc.fillColor(SOFT).font('Helvetica').fontSize(9).text('JIITUU student ID card - print at 100% (actual size) and cut along the border', 0, 40, {
            align: 'center', width: 595.28
        });
        doc.fontSize(8).text('FRONT', X, 66); // front
        card(78, Y => {
            const g = doc.linearGradient(X, Y, X + CW, Y + CH);
            g.stop(0, GREEN).stop(1, DARK);
            doc.rect(X, Y, CW, CH).fill(g);
            doc.rect(X, Y + CH - 16, CW, 16).fill(GOLD);
            if (lg) {
                doc.roundedRect(X + 8, Y + 7, 26, 26, 4).fill('#fff');
                try {
                    doc.image(lg, X + 10, Y + 9, {
                        fit: [22, 22], align: 'center', valign: 'center'
                    });
                }
                catch { }
            }
            doc.fillColor('#fff').font('Helvetica-Bold').fontSize(8.5).text(latin(school).toUpperCase(), X + (lg ? 40 : 10), Y + 10, { width: CW - (lg ? 50 : 20) });
            doc.font('Helvetica').fontSize(6).fillColor('#F3E3B0').text('STUDENT IDENTITY CARD  |  ' + latin(yr), X + (lg ? 40 : 10), Y + 24);
            doc.rect(X + 10, Y + 42, 56, 72).fill('#fff');
            if (photo) {
                try {
                    doc.image(photo, X + 11.5, Y + 43.5, {
                        cover: [53, 69], align: 'center', valign: 'center'
                    });
                }
                catch { }
            }
            else {
                doc.fillColor(GREEN).font('Helvetica-Bold').fontSize(20).text(latin(s.name.split(' ').map(w => w[0]).join('').slice(0, 2)), X + 10, Y + 68, {
                    width: 56, align: 'center'
                });
            }
            let fs0 = 11;
            doc.font('Helvetica-Bold');
            while (fs0 > 7 && doc.fontSize(fs0).widthOfString(latin(s.name)) > 2 * (CW - 148))
                fs0 -= .5;
            doc.fillColor('#fff').fontSize(fs0).text(latin(s.name), X + 74, Y + 42, {
                width: CW - 148, height: 28
            });
            const f = (lab, val, yy) => {
                doc.font('Helvetica').fontSize(5.5).fillColor('#F3E3B0').text(lab.toUpperCase(), X + 74, Y + yy);
                doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#fff').text(latin(val), X + 74, Y + yy + 6.5);
            };
            f('ID No', s.id, 74);
            f('Grade / Section', `Grade ${s.grade}${s.section}`, 91);
            f('Valid until', 'Aug ' + to, 108);
            doc.roundedRect(X + CW - 66, Y + 62, 56, 56, 4).fill('#fff');
            doc.image(qr, X + CW - 63, Y + 65, { width: 50 });
            doc.fillColor(DARK).font('Helvetica-Bold').fontSize(6).text('Scan to verify  |  JIITUU', X, Y + CH - 11, {
                width: CW, align: 'center'
            });
        });
        doc.fillColor(SOFT).font('Helvetica').fontSize(8).text('BACK', X, 252); // back
        card(264, Y => {
            doc.rect(X, Y, CW, CH).fill('#fff');
            doc.rect(X, Y, CW, 20).fill(GREEN);
            doc.rect(X, Y + 20, CW, 2.5).fill(GOLD);
            doc.fillColor('#fff').font('Helvetica-Bold').fontSize(8).text(latin(school).toUpperCase(), X + 8, Y + 6, {
                width: CW - 16, align: 'center'
            });
            doc.fillColor(INK).font('Helvetica-Bold').fontSize(7).text('This card belongs to the school.', X + 12, Y + 32, { width: CW - 24 });
            doc.font('Helvetica').fontSize(6.5).fillColor(SOFT).text('If found, please return it to the school office' + (d.settings.school.contact ? ' (' + latin(d.settings.school.contact) + ')' : '') + '. This card must be shown on request inside the school compound.', X + 12, Y + 43, { width: CW - 24 });
            doc.fillColor(INK).font('Courier-Bold').fontSize(13).text(s.id, X + 12, Y + 78);
            doc.font('Helvetica').fontSize(6).fillColor(SOFT).text('Student: ' + latin(s.name), X + 12, Y + 96, { width: 130 }).text('Issued: ' + today(), X + 12, Y + 105);
            doc.image(qr, X + CW - 74, Y + 70, { width: 62 });
            doc.moveTo(X + 12, Y + 134).lineTo(X + 112, Y + 134).lineWidth(.4).stroke(SOFT);
            doc.fontSize(5.5).text('Director signature', X + 12, Y + 136);
            doc.fontSize(5.5).text('Verify: ' + (process.env.BASE_URL || 'http://localhost:3000'), X + CW - 124, Y + 138, {
                width: 112, align: 'right'
            });
        });
    });
};

module.exports = { assetPath, idCardPdf, logoFile, makePdf, reportCardPdf, semInfo0, yearTable };
