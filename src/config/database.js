const { nodeEnv } = require('./env');

module.exports = {
    path: process.env.DATABASE_PATH || (nodeEnv === 'production' ? '/app/data/band.db' : './data/band.db')
};
