
const cloudinary = require('../config/cloudinary');
const { Readable } = require('stream');

const uploadVerificationDocument = (file, artisanId, documentType) => {
    return new Promise((resolve, reject) => {
        const publicId = `artisan_${artisanId}_${documentType}_${Date.now()}`;

        const uploadStream = cloudinary.uploader.upload_stream(
            {
                resource_type: 'image',
                type: 'authenticated',
                folder: 'hometrust/verifications',
                public_id: publicId
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve({
                    public_id: result.public_id,
                    resource_type: result.resource_type,
                    format: result.format
                });
            }
        );

        Readable.from([file.buffer]).pipe(uploadStream);
    });
};

module.exports = uploadVerificationDocument;



