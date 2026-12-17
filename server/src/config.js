// Paths and settings shared by the whole server
const path = require('path');

module.exports = {
    ROOT: path.join(__dirname, '..'), // the server folder: data.json, private/, uploads/, backups/, fonts/ live here
    PORT: process.env.PORT || 3000,
};
