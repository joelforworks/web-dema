const path = require('path');
const fs = require('fs').promises;
const fsSync = require('fs');
const multer = require('multer');
const { randomUUID } = require('crypto');
const config = require('../config');
const AppError = require('../errors/AppError');

function getGalleryDir() {
    return config.uploads.galleryPath;
}

function getTracksDir() {
    return config.uploads.tracksPath;
}

function ensureDir(dir) {
    try { fsSync.mkdirSync(dir, { recursive: true }); } catch {}
    return dir;
}

// Gallery multer config
const galleryStorage = multer.diskStorage({
    destination(req, file, cb) {
        try { cb(null, ensureDir(getGalleryDir())); }
        catch (err) { cb(err); }
    },
    filename(req, file, cb) {
        const ext = path.extname(file.originalname) || '';
        cb(null, randomUUID() + ext);
    }
});

const upload = multer({
    storage: galleryStorage,
    limits: { fileSize: 200 * 1024 * 1024 },
    fileFilter(req, file, cb) {
        if (file.fieldname === 'media') {
            const isImage = file.mimetype.startsWith('image/');
            const isVideo = file.mimetype.startsWith('video/');
            if (isImage || isVideo) return cb(null, true);
            return cb(new Error('Unsupported media type. Please upload images or videos only.'), false);
        }
        if (file.fieldname === 'thumbnail') {
            if (file.mimetype.startsWith('image/')) return cb(null, true);
            return cb(new Error('Thumbnail must be an image file.'), false);
        }
        return cb(new Error('Unexpected file field received'), false);
    }
});

const uploadMedia = upload.fields([
    { name: 'media', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 }
]);

function handleMediaUpload(req, res, next) {
    uploadMedia(req, res, (err) => {
        if (err) {
            let status = 400;
            let message = 'Media upload failed';
            if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
                status = 413;
                message = 'File exceeds the 200 MB size limit';
            } else if (err.message) {
                message = err.message;
            }
            return next(new AppError(message, status));
        }
        next();
    });
}

// Track multer config
const trackStorage = multer.diskStorage({
    destination(req, file, cb) {
        try { cb(null, ensureDir(getTracksDir())); }
        catch (err) { cb(err); }
    },
    filename(req, file, cb) {
        const safeName = file.originalname.replace(/[^a-zA-Z0-9.\-_ ()]/g, '') || randomUUID() + path.extname(file.originalname);
        cb(null, safeName);
    }
});

const uploadTrack = multer({
    storage: trackStorage,
    limits: { fileSize: 100 * 1024 * 1024 },
    fileFilter(req, file, cb) {
        const name = file.originalname.toLowerCase();
        if (name.endsWith('.mp3') || name.endsWith('.wav')) {
            cb(null, true);
        } else {
            cb(new Error('Only .mp3 and .wav files are allowed'), false);
        }
    }
}).single('track');

function createUploadController(db) {
    return {
        handleMediaUpload,

        async addPhoto(req, res, next) {
            const mediaFile = req.files?.media?.[0];
            const thumbnailFile = req.files?.thumbnail?.[0];

            if (!mediaFile) return next(AppError.badRequest('No media file uploaded'));

            const newPhoto = {
                id: randomUUID(),
                filename: mediaFile.filename,
                title: req.body?.title || mediaFile.originalname,
                description: req.body?.description || '',
                order: parseInt(req.body?.order, 10),
                mediaType: (req.body?.mediaType || '').toLowerCase() === 'video' || mediaFile.mimetype.startsWith('video/') ? 'video' : 'photo',
                thumbnail: thumbnailFile ? thumbnailFile.filename : undefined,
                mimeType: mediaFile.mimetype
            };

            if (!newPhoto.thumbnail && newPhoto.mediaType === 'photo') {
                newPhoto.thumbnail = mediaFile.filename;
            }
            if (!newPhoto.order) {
                newPhoto.order = db.getNextGalleryOrder();
            }

            try {
                const result = db.addPhoto(newPhoto);
                if (!result || result.changes === 0) throw new Error('No rows inserted');
                res.json({ success: true, photo: newPhoto, message: 'Media uploaded successfully' });
            } catch (insertErr) {
                const galleryDir = getGalleryDir();
                try { await fs.unlink(path.join(galleryDir, mediaFile.filename)); }
                catch (e) { console.warn('Could not remove file after failed insert:', e.message); }
                if (thumbnailFile) {
                    try { await fs.unlink(path.join(galleryDir, thumbnailFile.filename)); }
                    catch (e) { console.warn('Could not remove thumbnail after failed insert:', e.message); }
                }
                console.error('Error saving photo to DB:', insertErr);
                next(AppError.internal('Error uploading media'));
            }
        },

        async deletePhoto(req, res, next) {
            try {
                const { photoId } = req.body;
                const gallery = db.getGallery();
                const photo = gallery.gallery.photos.find(p => p.id === photoId);
                if (!photo) throw AppError.notFound('Media item not found');

                if (db.deletePhoto(photoId)) {
                    try { await fs.unlink(path.join(getGalleryDir(), photo.filename)); }
                    catch (e) { console.warn(`Could not delete file ${photo.filename}:`, e.message); }
                    if (photo.thumbnail && photo.thumbnail !== photo.filename) {
                        try { await fs.unlink(path.join(getGalleryDir(), photo.thumbnail)); }
                        catch (e) { console.warn(`Could not delete thumbnail ${photo.thumbnail}:`, e.message); }
                    }
                    res.json({ success: true, message: 'Media item deleted successfully' });
                } else {
                    throw AppError.notFound('Media item not found in database');
                }
            } catch (error) {
                next(error);
            }
        },

        reorderPhotos(req, res, next) {
            try {
                const { photoId, targetIndex } = req.body;
                const gallery = db.getGallery();
                const photos = gallery.gallery.photos || [];

                const photoIndex = photos.findIndex((p) => p.id === photoId);
                if (photoIndex === -1) throw AppError.notFound('Media item not found');

                const [moved] = photos.splice(photoIndex, 1);
                photos.splice(Number(targetIndex), 0, moved);

                const ordered = photos.map((p, i) => ({ id: p.id, order: i + 1 }));
                db.reorderPhotos(ordered);
                res.json({ success: true, message: 'Media reordered successfully' });
            } catch (error) {
                next(error);
            }
        },

        addTrack(req, res) {
            uploadTrack(req, res, async (err) => {
                if (err) {
                    return res.status(400).json({ status: 'fail', message: err.message || 'Error uploading track' });
                }
                if (!req.file) {
                    return res.status(400).json({ status: 'fail', message: 'No track file uploaded' });
                }
                try {
                    const track = db.addTrack({
                        filename: req.file.filename,
                        title: req.body?.title || req.file.originalname,
                        mimeType: req.file.mimetype
                    });
                    res.json({ success: true, track, message: 'Track uploaded successfully' });
                } catch (e) {
                    try { await fs.unlink(path.join(getTracksDir(), req.file.filename)); }
                    catch (unlinkErr) { console.warn('Could not remove file after failed insert:', unlinkErr.message); }
                    console.error('Error saving track to DB:', e);
                    res.status(500).json({ status: 'error', message: 'Error saving track' });
                }
            });
        },

        async deleteTrack(req, res, next) {
            try {
                const { id, filename } = req.body;
                const track = id != null
                    ? db.getTrackById(Number(id))
                    : (filename && typeof filename === 'string' && !filename.includes('..') && !filename.includes('/'))
                        ? db.getTrackByFilename(filename)
                        : null;

                if (!track) throw AppError.notFound('Track not found');

                try { await fs.unlink(path.join(getTracksDir(), track.filename)); }
                catch (e) { console.warn('Could not delete track file:', e.message); }

                db.deleteTrack(track.id);
                res.json({ success: true, message: 'Track deleted successfully' });
            } catch (error) {
                next(error);
            }
        }
    };
}

module.exports = createUploadController;
