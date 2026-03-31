const express = require('express');
const { requireAuth } = require('../middleware/auth');
const createAdminController = require('../controllers/adminController');
const createUploadController = require('../controllers/uploadController');

module.exports = (db) => {
    const router = express.Router();
    const admin = createAdminController(db);
    const uploads = createUploadController(db);

    // Public auth routes (no auth required)
    router.get('/session', admin.checkSession);
    router.post('/login', admin.login);
    router.post('/logout', admin.logout);

    // All routes below require authentication
    router.use(requireAuth);

    // Tours
    router.post('/tours', admin.addTour);
    router.put('/tours/:id', admin.updateTour);
    router.delete('/tours/:id', admin.deleteTour);

    // Countdown
    router.post('/countdown', admin.updateCountdown);

    // Backup
    router.post('/backup', admin.createBackup);

    // Band info
    router.put('/band-info', admin.updateBandInfo);

    // Releases
    router.post('/releases', admin.addRelease);
    router.put('/releases/:id', admin.updateRelease);
    router.delete('/releases/:id', admin.deleteRelease);
    router.post('/releases/reorder', admin.reorderReleases);

    // Window config
    router.put('/window-config', admin.updateWindowConfig);

    // File uploads
    router.post('/add-photo', uploads.handleMediaUpload, uploads.addPhoto);
    router.post('/delete-photo', uploads.deletePhoto);
    router.post('/reorder-photos', uploads.reorderPhotos);
    router.post('/add-track', uploads.addTrack);
    router.post('/delete-track', uploads.deleteTrack);

    return router;
};
