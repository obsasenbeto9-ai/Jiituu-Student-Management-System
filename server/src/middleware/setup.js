// Security headers, JSON body parser, static files
const express = require('express');
const fs = require('fs');
const path = require('path');
const { ROOT } = require('../config');

module.exports = app => {
     // add new modules to old data
    if (process.env.TRUST_PROXY)
        app.set('trust proxy', 1);

     // set when behind nginx / a hosting proxy
    app.use((req, res, next) => {
        res.set({
            'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin'
        });
        if (req.secure || req.headers['x-forwarded-proto'] === 'https')
            res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        else if (process.env.FORCE_HTTPS === '1')
            return res.redirect(301, 'https://' + req.headers.host + req.url);
        next();
    });

    app.use(express.json({ limit: '30mb' }));

    fs.mkdirSync(path.join(ROOT, 'uploads'), { recursive: true });

    app.use('/files', express.static(path.join(ROOT, 'uploads')));

    app.use(express.static(path.join(ROOT, '..', 'client')));
};
