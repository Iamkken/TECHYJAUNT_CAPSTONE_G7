
const multer = require('multer');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'image/jpeg',
        'image/png',
        'application/pdf'
    ];

    if (!allowedTypes.includes(file.mimetype)) {
        return cb(
            new Error('Only JPG, PNG and PDF files are allowed.')
        );
    }

    cb(null, true);
};

const uploadVerificationDocuments = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 1 * 1024 * 1024,
        files: 4
    }
}).fields([
    { name: 'government_id', maxCount: 1 },
    { name: 'selfie', maxCount: 1 },
    { name: 'proof_of_address', maxCount: 1 },
    { name: 'referee_id', maxCount: 1 }
]);

module.exports = uploadVerificationDocuments;
