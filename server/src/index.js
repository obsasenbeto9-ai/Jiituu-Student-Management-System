// Entry point: load .env, open the database, then start the HTTP(S) server
try { require('dotenv').config(); } catch {} // reads .env if present
const fs = require('fs');
const { PORT } = require('./config');

require('./db').init().then(() => {
    const app = require('./app');
    if (process.env.SSL_KEY && process.env.SSL_CERT)
        require('https').createServer({ key: fs.readFileSync(process.env.SSL_KEY), cert: fs.readFileSync(process.env.SSL_CERT) }, app)
            .listen(PORT, () => console.log('JIITUU (https) on port ' + PORT));
    else
        app.listen(PORT, () => console.log('JIITUU running at http://localhost:' + PORT));
}).catch(e => { console.error('Could not start:', e.message); process.exit(1); });
