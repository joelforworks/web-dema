require('dotenv').config();

function parseInteger(value, fallback) {
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) ? parsed : fallback;
}

function parseTrustProxy(value) {
    if (value === undefined || value === null || value === '') return false;
    if (value === 'true') return true;
    if (value === 'false') return false;
    const parsed = Number.parseInt(value, 10);
    if (Number.isFinite(parsed)) return parsed;
    return value;
}

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

module.exports = { nodeEnv, isProduction, parseInteger, parseTrustProxy };
