const { parseInteger, parseTrustProxy } = require('./env');

module.exports = {
    port: parseInteger(process.env.PORT, 3001),
    staticRoot: 'public',
    jsonBodyLimit: process.env.JSON_BODY_LIMIT || '1mb',
    trustProxy: parseTrustProxy(process.env.TRUST_PROXY)
};
