const { isProduction, parseInteger } = require('./env');

const adminPassword = process.env.ADMIN_PASSWORD || '';

if (isProduction && !adminPassword) {
    throw new Error('ADMIN_PASSWORD must be set in production.');
}

module.exports = {
    adminPassword,
    sessionCookieName: process.env.ADMIN_SESSION_COOKIE_NAME || 'dema_admin_session',
    sessionTtlMs: parseInteger(process.env.ADMIN_SESSION_TTL_MS, 8 * 60 * 60 * 1000),
    sessionSecret: process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || 'dema-session-secret'
};
