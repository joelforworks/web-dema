const { nodeEnv, isProduction } = require('./env');
const server = require('./server');
const auth = require('./auth');
const database = require('./database');
const uploads = require('./uploads');
const rateLimit = require('./rateLimit');

module.exports = {
    env: { nodeEnv, isProduction },
    server,
    auth,
    database,
    uploads,
    rateLimit
};
