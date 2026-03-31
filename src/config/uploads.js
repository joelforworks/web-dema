const { nodeEnv } = require('./env');

module.exports = {
    galleryPath: process.env.GALLERY_PATH || (nodeEnv === 'production' ? '/app/data/gallery' : './public/assets/gallery'),
    tracksPath: process.env.TRACKS_PATH || (nodeEnv === 'production' ? '/app/data/tracks' : './public/assets/audio/tracks')
};
