const apiRoutes = require('./api');
const adminApiRoutes = require('./adminApi');

function mountRoutes(app, db) {
    app.use('/api', apiRoutes(db));
    app.use('/admin/api', adminApiRoutes(db));
}

module.exports = mountRoutes;
