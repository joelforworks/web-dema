const sessionMiddleware = require('./session');
const { isAuthenticated, requireAuth } = require('./auth');
const rateLimiter = require('./rateLimiter');
const { securityHeaders, noCacheHeaders, NO_STORE_CACHE } = require('./security');
const { sanitizeString, validateTourData, hasReplacementCharsDeep } = require('./validation');
const { notFoundHandler, errorHandler } = require('./error');

module.exports = {
    sessionMiddleware,
    isAuthenticated,
    requireAuth,
    rateLimiter,
    securityHeaders,
    noCacheHeaders,
    NO_STORE_CACHE,
    sanitizeString,
    validateTourData,
    hasReplacementCharsDeep,
    notFoundHandler,
    errorHandler
};
