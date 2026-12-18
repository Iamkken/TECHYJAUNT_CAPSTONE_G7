
const multer = require('multer');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp'
    ];

    if (!allowedTypes.includes(file.mimetype)) {
        return cb(
            new Error('Only JPG, PNG and WEBP images are allowed.')
        );
    }

    cb(null, true);
};

const uploadPortfolioImages = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 1 * 1024 * 1024,
        files: 10
    }
}).array('images', 10);

module.exports = uploadPortfolioImages;
