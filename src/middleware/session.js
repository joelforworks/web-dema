const cookieSession = require('cookie-session');
const config = require('../config');

const sessionMiddleware = cookieSession({
    name: config.auth.sessionCookieName,
    secret: config.auth.sessionSecret,
    maxAge: config.auth.sessionTtlMs,
    sameSite: 'strict',
    httpOnly: true,
    secure: config.env.isProduction
});

module.exports = sessionMiddleware;
