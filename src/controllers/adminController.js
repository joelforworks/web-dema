const config = require('../config');
const { isAuthenticated } = require('../middleware/auth');
const { sanitizeString, validateTourData, hasReplacementCharsDeep } = require('../middleware/validation');
const AppError = require('../errors/AppError');

function createAdminController(db) {
    return {
        checkSession(req, res) {
            res.json({ authenticated: isAuthenticated(req) });
        },

        login(req, res, next) {
            try {
                const configuredPassword = config.auth.adminPassword;
                if (!configuredPassword) {
                    throw AppError.internal('Admin authentication is not configured');
                }

                const password = typeof req.body?.password === 'string' ? req.body.password : '';
                if (!password) throw AppError.badRequest('Password is required');
                if (password !== configuredPassword) throw AppError.unauthorized('Invalid credentials');

                req.session.auth = true;
                res.json({ success: true, authenticated: true });
            } catch (error) {
                next(error);
            }
        },

        logout(req, res) {
            req.session = null;
            res.json({ success: true, authenticated: false });
        },

        addTour(req, res, next) {
            try {
                const validationError = validateTourData(req.body);
                if (validationError) throw AppError.badRequest(validationError);

                const tourData = {
                    date: req.body.date,
                    city: sanitizeString(req.body.city),
                    venue: sanitizeString(req.body.venue),
                    ticketLink: sanitizeString(req.body.ticketLink || '')
                };
                res.json(db.addTour(tourData));
            } catch (error) {
                next(error);
            }
        },

        updateTour(req, res, next) {
            try {
                const tourId = parseInt(req.params.id);
                if (isNaN(tourId)) throw AppError.badRequest('Invalid tour ID');

                const validationError = validateTourData(req.body);
                if (validationError) throw AppError.badRequest(validationError);

                const tourData = {
                    date: req.body.date,
                    city: sanitizeString(req.body.city),
                    venue: sanitizeString(req.body.venue),
                    ticketLink: sanitizeString(req.body.ticketLink || '')
                };
                const success = db.updateTour(tourId, tourData);
                if (!success) throw AppError.notFound('Tour not found');
                res.json({ success: true, id: tourId, ...tourData });
            } catch (error) {
                next(error);
            }
        },

        deleteTour(req, res, next) {
            try {
                const tourId = parseInt(req.params.id);
                if (isNaN(tourId)) throw AppError.badRequest('Invalid tour ID');

                const success = db.deleteTour(tourId);
                if (!success) throw AppError.notFound('Tour not found');
                res.json({ success: true });
            } catch (error) {
                next(error);
            }
        },

        updateCountdown(req, res, next) {
            try {
                const countdownData = {
                    title: sanitizeString(req.body.title),
                    description: sanitizeString(req.body.description),
                    releaseDate: req.body.releaseDate,
                    enabled: Boolean(req.body.enabled),
                    completedTitle: sanitizeString(req.body.completedTitle),
                    completedDescription: sanitizeString(req.body.completedDescription)
                };
                const updated = db.updateCountdown(countdownData);
                res.json({ success: true, data: { release: updated } });
            } catch (error) {
                next(error);
            }
        },

        async createBackup(req, res, next) {
            try {
                const backupPath = await db.createBackup();
                res.json({ success: true, backupPath });
            } catch (error) {
                next(error);
            }
        },

        updateBandInfo(req, res, next) {
            try {
                const incoming = req.body;
                if (!incoming || typeof incoming !== 'object') throw AppError.badRequest('Invalid payload');
                if (hasReplacementCharsDeep(incoming)) {
                    throw AppError.badRequest('Invalid text encoding detected. Please save using UTF-8 input.');
                }
                const updated = db.updateBandInfo(incoming);
                res.json({ success: true, data: updated });
            } catch (error) {
                next(error);
            }
        },

        addRelease(req, res, next) {
            try {
                if (hasReplacementCharsDeep(req.body)) {
                    throw AppError.badRequest('Invalid text encoding detected. Please save using UTF-8 input.');
                }
                const title = sanitizeString(req.body?.title || '', 200);
                if (!title) throw AppError.badRequest('Release title is required');

                const created = db.addRelease({ ...req.body, title });
                res.json({ success: true, release: created });
            } catch (error) {
                next(error);
            }
        },

        updateRelease(req, res, next) {
            try {
                const releaseId = parseInt(req.params.id, 10);
                if (Number.isNaN(releaseId)) throw AppError.badRequest('Invalid release ID');
                if (hasReplacementCharsDeep(req.body)) {
                    throw AppError.badRequest('Invalid text encoding detected. Please save using UTF-8 input.');
                }
                const title = sanitizeString(req.body?.title || '', 200);
                if (!title) throw AppError.badRequest('Release title is required');

                const updated = db.updateRelease(releaseId, { ...req.body, title });
                if (!updated) throw AppError.notFound('Release not found');
                res.json({ success: true, release: updated });
            } catch (error) {
                next(error);
            }
        },

        deleteRelease(req, res, next) {
            try {
                const releaseId = parseInt(req.params.id, 10);
                if (Number.isNaN(releaseId)) throw AppError.badRequest('Invalid release ID');

                const success = db.deleteRelease(releaseId);
                if (!success) throw AppError.notFound('Release not found');
                res.json({ success: true });
            } catch (error) {
                next(error);
            }
        },

        reorderReleases(req, res, next) {
            try {
                const releaseId = parseInt(req.body?.releaseId, 10);
                const targetIndex = parseInt(req.body?.targetIndex, 10);
                if (Number.isNaN(releaseId) || Number.isNaN(targetIndex)) {
                    throw AppError.badRequest('Invalid reorder payload');
                }

                const result = db.reorderRelease(releaseId, targetIndex);
                if (!result.success) {
                    const status = result.error === 'Release not found' ? 404 : 400;
                    throw new AppError(result.error || 'Unable to reorder releases', status);
                }
                res.json({ success: true, releases: result.releases });
            } catch (error) {
                next(error);
            }
        },

        updateWindowConfig(req, res, next) {
            try {
                const incoming = req.body;
                if (!incoming || typeof incoming !== 'object') throw AppError.badRequest('Invalid payload');
                const saved = db.saveWindowConfig(incoming);
                res.json({ success: true, config: saved });
            } catch (error) {
                next(error);
            }
        }
    };
}

module.exports = createAdminController;
