// Builds the Express application: setup, then every route group
const express = require('express');

const app = express();
require('./lib/migrate'); // adds new modules/settings to an older database

require('./middleware/setup')(app);
require('./routes/auth')(app);
require('./routes/reports')(app);
require('./routes/students')(app);
require('./routes/permissions')(app);
require('./routes/library')(app);
require('./routes/community')(app);
require('./routes/requests')(app);
require('./routes/attendance')(app);
require('./routes/fees')(app);
require('./routes/timetable')(app);
require('./routes/reportcard')(app);
require('./routes/users')(app);
require('./routes/settings')(app);
require('./routes/marks')(app);
require('./routes/studentfiles')(app);
require('./routes/transcripts')(app);
require('./routes/classes')(app);

module.exports = app;
