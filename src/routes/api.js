const express = require('express');
const createPublicController = require('../controllers/publicController');

module.exports = (db) => {
    const router = express.Router();
    const ctrl = createPublicController(db);

    router.get('/health', ctrl.healthCheck);
    router.post('/contact', ctrl.contact);
    router.get('/tours', ctrl.getTours);
    router.get('/countdown', ctrl.getCountdown);
    router.get('/band-info', ctrl.getBandInfo);
    router.get('/releases', ctrl.getReleases);
    router.get('/window-config', ctrl.getWindowConfig);
    router.get('/gallery', ctrl.getGallery);
    router.get('/gallery/file/:filename', ctrl.getGalleryFile);
    router.get('/tracks', ctrl.getTracks);
    router.get('/tracks/file/:id', ctrl.getTrackFile);

    return router;
};
