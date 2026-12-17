// Server-sent events (live notifications)

 // school data isolation
const streams = new Set();

 // real-time notifications (Server-Sent Events)
const push = (to, text) => streams.forEach(c => {
    if (to === '*' || c.u.username === to || c.u.studentId === to)
        c.res.write(`data: ${JSON.stringify({ text })}\n\n`);
});

module.exports = { push, streams };
