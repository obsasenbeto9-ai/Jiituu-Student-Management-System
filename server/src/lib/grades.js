// Scores, averages, ranking
const { load } = require('../db');

// Weighted assessment components per subject and semester; legacy single scores count only when no components exist
const subjScores = (s, c, sem = c.semester, info) => {
    const comp = {}, wsum = {}, plain = {}, W = Object.fromEntries(c.components.map(x => [x.name, x.weight / 100]));
    s.marks.filter(m => (m.semester || 'Semester 1') === sem).forEach(m => {
        if (m.comp) {
            comp[m.subject] = (comp[m.subject] || 0) + m.score * (W[m.comp] || 0);
            wsum[m.subject] = (wsum[m.subject] || 0) + (W[m.comp] || 0);
        }
        else
            plain[m.subject] = m.score;
    });
    // Not every component entered yet (e.g. only the Final): the score is shown out of 100 for what is graded so far, not cut down by the missing weights
    Object.keys(comp).forEach(k => {
        if (wsum[k] > 0 && wsum[k] < 0.9999) {
            comp[k] /= wsum[k];
            if (info)
                (info.partial ||= []).push(k);
        }
    });
    const out = {
        ...plain, ...comp
    }, inc = incOf(s, c, sem);
    if (inc['*'])
        return {};
    Object.keys(inc).forEach(k => delete out[k]);
    return out;
};

const incOf = (s, c, sem, year = c.academicYear) => Object.fromEntries((s.incomplete || []).filter(i => i.year === year && i.semester === sem).map(i => [i.subject, i.reason]));

 // subject '*' = all subjects
const hasInc = (s, c, sem) => (s.incomplete || []).some(i => i.year === c.academicYear && (!sem || i.semester === sem));

const avgOf = (s, c, sem) => {
    const v = Object.values(subjScores(s, c, sem));
    return v.length ? +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : 0;
};

const yearAvg = (s, c) => {
    const v = c.semesters.map(x => avgOf(s, c, x)).filter(Boolean);
    return v.length ? +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : 0;
};

const avg = s => avgOf(s, load().settings);

const ranking = (d, list, year, sem) => {
    const c = d.settings, r = list.filter(s => !hasInc(s, c, year ? null : (sem || c.semester))).map(s => ({
        id: s.id, name: s.name, grade: s.grade, section: s.section, consent: s.consent,
        average: year ? yearAvg(s, c) : avgOf(s, c, sem), tie: subjScores(s, c, sem)[c.tieBreak] || 0
    })).sort((a, b) => b.average - a.average || b.tie - a.tie);
    r.forEach((x, i) => x.rank = i && r[i - 1].average === x.average && r[i - 1].tie === x.tie ? r[i - 1].rank : i + 1);
    return r;
};

module.exports = { avg, avgOf, incOf, ranking, subjScores, yearAvg };
