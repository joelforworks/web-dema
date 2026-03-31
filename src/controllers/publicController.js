const path = require('path');
const fs = require('fs').promises;
const { createReadStream } = require('fs');
const config = require('../config');
const AppError = require('../errors/AppError');

function createPublicController(db) {
    return {
        healthCheck(req, res, next) {
            try {
                db.getTours();
                res.json({ ok: true, db: 'ok' });
            } catch {
                res.status(503).json({ ok: false, db: 'error' });
            }
        },

        contact(req, res, next) {
            try {
                const { name, email, message, subject } = req.body || {};

                if (!name || typeof name !== 'string' || !name.trim()) {
                    throw AppError.badRequest('El nom és obligatori');
                }
                if (!email || typeof email !== 'string' || !email.trim()) {
                    throw AppError.badRequest('El correu electrònic és obligatori');
                }
                if (!message || typeof message !== 'string' || !message.trim()) {
                    throw AppError.badRequest('El missatge és obligatori');
                }

                const trimmedEmail = email.trim().slice(0, 320);
                if (!trimmedEmail.includes('@')) {
                    throw AppError.badRequest('Introduïu un correu electrònic vàlid');
                }

                res.json({ success: true, message: 'Missatge rebut. Us respondrem aviat.' });
            } catch (error) {
                next(error);
            }
        },

        getTours(req, res, next) {
            try {
                res.json({ tours: db.getTours() });
            } catch (error) {
                next(error);
            }
        },

        getCountdown(req, res, next) {
            try {
                res.json({ release: db.getCountdown() });
            } catch (error) {
                next(error);
            }
        },

        getBandInfo(req, res, next) {
            try {
                res.json(db.getBandInfo());
            } catch (error) {
                next(error);
            }
        },

        getReleases(req, res, next) {
            try {
                res.json({ releases: db.getReleases() });
            } catch (error) {
                next(error);
            }
        },

        getWindowConfig(req, res, next) {
            try {
                res.json(db.getWindowConfig());
            } catch (error) {
                next(error);
            }
        },

        getGallery(req, res, next) {
            try {
                res.json(db.getGallery());
            } catch (error) {
                next(error);
            }
        },

        async getGalleryFile(req, res, next) {
            try {
                const { filename } = req.params;
                if (!filename || filename.includes('..') || filename.includes('/')) {
                    throw AppError.badRequest('Invalid filename');
                }

                const photo = db.getPhotoByFilename(filename);
                if (!photo) throw AppError.notFound();

                const galleryPath = config.uploads.galleryPath;
                const filePath = path.join(galleryPath, filename);
                await fs.access(filePath);

                res.setHeader('Content-Type', photo.mime_type || 'application/octet-stream');
                res.setHeader('Cache-Control', 'public, max-age=86400');
                createReadStream(filePath).pipe(res);
            } catch (err) {
                if (err.code === 'ENOENT') return next(AppError.notFound());
                next(err);
            }
        },

        getTracks(req, res, next) {
            try {
                const list = db.getTracks();
                const baseUrl = '/api/tracks/file';
                const tracks = list.map((t) => ({
                    id: t.id,
                    src: `${baseUrl}/${t.id}`,
                    name: t.title || t.filename,
                    filename: t.filename
                }));
                res.json({ tracks });
            } catch (error) {
                next(error);
            }
        },

        async getTrackFile(req, res, next) {
            try {
                const id = parseInt(req.params.id, 10);
                if (!Number.isFinite(id)) throw AppError.badRequest('Invalid id');

                const track = db.getTrackById(id);
                if (!track) throw AppError.notFound();

                const tracksPath = config.uploads.tracksPath;
                const filePath = path.join(tracksPath, track.filename);
                await fs.access(filePath);

                res.setHeader('Content-Type', track.mime_type || 'audio/mpeg');
                res.setHeader('Cache-Control', 'public, max-age=86400');
                createReadStream(filePath).pipe(res);
            } catch (err) {
                if (err.code === 'ENOENT') return next(AppError.notFound());
                next(err);
            }
        }
    };
}

module.exports = createPublicController;
