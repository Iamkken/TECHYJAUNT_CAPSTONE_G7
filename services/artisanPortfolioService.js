
const pool = require('../config/db');
const cloudinary = require('../config/cloudinary');
const { Readable } = require('stream');
const { randomUUID } = require('crypto');

const uploadToCloudinary = (file, artisanId) => {
    return new Promise((resolve, reject) => {
        const publicId = `artisan_${artisanId}_${randomUUID()}`;

        const uploadStream = cloudinary.uploader.upload_stream(
            {
                resource_type: 'image',
                type: 'upload',
                folder: 'hometrust/portfolio',
                public_id: publicId
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve({
                    image_url: result.secure_url,
                    public_id: result.public_id
                });
            }
        );

        Readable.from([file.buffer]).pipe(uploadStream);
    });
};


const getArtisanPortfolio = async (userId) => {
    const result = await pool.query(
        `SELECT
            portfolio.id,
            portfolio.image_url,
            portfolio.created_at
         FROM artisan_portfolio portfolio
         JOIN artisan_profiles ap
            ON ap.id = portfolio.artisan_id
         WHERE ap.user_id = $1
         ORDER BY portfolio.created_at DESC`,
        [userId]
    );

    return result.rows;
};


const uploadArtisanPortfolioImages = async (userId, files) => {
    const profileResult = await pool.query(
        `SELECT id
         FROM artisan_profiles
         WHERE user_id = $1`,
        [userId]
    );

    if (profileResult.rows.length === 0) {
        const error = new Error('Artisan profile not found.');
        error.statusCode = 404;
        throw error;
    }

    const artisanId = profileResult.rows[0].id;
    const uploadedImages = [];

    try {
        for (const file of files) {
            const uploadedImage = await uploadToCloudinary(file, artisanId);
            uploadedImages.push(uploadedImage);
        }

        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            const savedImages = [];

            for (const image of uploadedImages) {
                const result = await client.query(
                    `INSERT INTO artisan_portfolio
                        (artisan_id, image_url, public_id)
                     VALUES ($1, $2, $3)
                     RETURNING id, image_url, created_at`,
                    [
                        artisanId,
                        image.image_url,
                        image.public_id
                    ]
                );

                savedImages.push(result.rows[0]);
            }

            await client.query('COMMIT');

            return savedImages;

        } catch (error) {
            await client.query('ROLLBACK');
            throw error;

        } finally {
            client.release();
        }

    } catch (error) {
        for (const image of uploadedImages) {
            try {
                await cloudinary.uploader.destroy(image.public_id, {
                    resource_type: 'image',
                    type: 'upload'
                });
            } catch (cleanupError) {
                console.error(
                    'Portfolio upload cleanup failed:',
                    cleanupError.message
                );
            }
        }

        throw error;
    }
};


const deleteArtisanPortfolioImage = async (userId, imageId) => {
    const result = await pool.query(
        `SELECT
            portfolio.id,
            portfolio.public_id
         FROM artisan_portfolio portfolio
         JOIN artisan_profiles ap
            ON ap.id = portfolio.artisan_id
         WHERE portfolio.id = $1
           AND ap.user_id = $2`,
        [imageId, userId]
    );

    if (result.rows.length === 0) {
        const error = new Error('Portfolio image not found.');
        error.statusCode = 404;
        throw error;
    }

    const image = result.rows[0];

    await pool.query(
        `DELETE FROM artisan_portfolio
         WHERE id = $1`,
        [image.id]
    );

    try {
        await cloudinary.uploader.destroy(image.public_id, {
            resource_type: 'image',
            type: 'upload'
        });
    } catch (error) {
        console.error(
            'Portfolio image Cloudinary cleanup failed:',
            error.message
        );

        const cleanupError = new Error(
            'Portfolio image record deleted, but Cloudinary cleanup failed.'
        );
        cleanupError.statusCode = 500;
        throw cleanupError;
    }

    return true;
};


module.exports = {
    getArtisanPortfolio,
    uploadArtisanPortfolioImages,
    deleteArtisanPortfolioImage
};
