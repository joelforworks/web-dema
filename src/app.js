const express = require('express');
const path = require('path');
const config = require('./config');
const {
    sessionMiddleware,
    rateLimiter,
    securityHeaders,
    noCacheHeaders,
    NO_STORE_CACHE,
    notFoundHandler,
    errorHandler
} = require('./middleware');
const mountRoutes = require('./routes');

function createApp(db) {
    const app = express();
    const STATIC_ROOT = path.join(__dirname, '..', config.server.staticRoot);

    app.set('trust proxy', config.server.trustProxy);

    // Body parsing
    app.use(express.json({ limit: config.server.jsonBodyLimit }));

    // Session
    app.use(sessionMiddleware);

    // Static files with cache control
    app.use(express.static(STATIC_ROOT, {
        setHeaders: (res, filePath) => {
            const lower = String(filePath || '').toLowerCase();
            if (lower.endsWith('.html') || lower.endsWith('.js') || lower.endsWith('.css')) {
                res.setHeader('Cache-Control', NO_STORE_CACHE);
                res.setHeader('Pragma', 'no-cache');
                res.setHeader('Expires', '0');
                res.setHeader('Surrogate-Control', 'no-store');
            }
        }
    }));

    // Rate limiting
    app.use(rateLimiter);

    // Security headers
    app.use(securityHeaders);

    // Prevent stale API data behind browser/proxy caches
    app.use('/api', noCacheHeaders);

    // Admin interface
    app.get('/admin', (req, res) => {
        res.sendFile(path.join(STATIC_ROOT, 'admin.html'));
    });

    // API routes
    mountRoutes(app, db);

    // 404 + error handling
    app.use(notFoundHandler);
    app.use(errorHandler);

    return app;
}

module.exports = createApp;
