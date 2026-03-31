const config = require('../config');
const AppError = require('../errors/AppError');

function isAuthenticated(req) {
    return Boolean(req.session && req.session.auth === true);
}

function requireAuth(req, res, next) {
    if (!config.auth.adminPassword) {
        return next(AppError.internal('Server configuration error: Admin password not configured'));
    }
    if (isAuthenticated(req)) {
        return next();
    }
    req.session = null;
    return next(AppError.unauthorized());
}

module.exports = { isAuthenticated, requireAuth };
