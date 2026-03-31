const config = require('../config');

function notFoundHandler(req, res, next) {
    const err = new Error('Not Found');
    err.status = 404;
    next(err);
}

function errorHandler(err, req, res, next) {
    if (res.headersSent) return next(err);

    const status = err.status || err.statusCode || 500;
    const message = err.message || 'Internal server error';

    if (status >= 500) {
        console.error('Request error:', err);
    }

    res.status(status).json({
        status: status >= 500 ? 'error' : 'fail',
        message: (status >= 500 && config.env.isProduction) ? 'Internal server error' : message
    });
}

module.exports = { notFoundHandler, errorHandler };
