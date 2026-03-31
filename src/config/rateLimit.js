const { parseInteger } = require('./env');

module.exports = {
    windowMs: parseInteger(process.env.RATE_LIMIT_WINDOW_MS, 60 * 1000),
    max: parseInteger(process.env.RATE_LIMIT_MAX, 100)
};
