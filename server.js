const config = require('./src/config');
const { createDb } = require('./src/db');
const createApp = require('./src/app');

let db;

const shutdown = () => {
    console.log('Shutting down server...');
    if (db) db.close();
    process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

async function startServer() {
    try {
        db = await createDb();

        if (!config.auth.adminPassword) {
            console.warn('WARNING: ADMIN_PASSWORD environment variable not set. Admin write actions will be blocked.');
        }

        const app = createApp(db);
        const PORT = config.server.port;

        app.listen(PORT, () => {
            console.log(`Dema website running on http://localhost:${PORT}`);
            console.log(`Admin panel: http://localhost:${PORT}/admin`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

startServer();
