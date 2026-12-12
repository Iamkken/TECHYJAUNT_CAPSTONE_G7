
const pool = require('../config/db');
const cloudinary = require('../config/cloudinary');

// Admin retrieves pending verification submissions
const getPendingVerifications = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                av.id AS verification_id,
                av.artisan_id,
                av.referee_name,
                av.referee_phone,
                av.service_details,
                av.status,
                av.submitted_at,
                u.full_name,
                u.email,
                u.phone,
                ap.business_name,
                ap.location
             FROM artisan_verifications av
             JOIN artisan_profiles ap ON av.artisan_id = ap.id
             JOIN users u ON ap.user_id = u.id
             WHERE av.status = 'pending'
             ORDER BY av.submitted_at ASC`
        );

        return res.status(200).json({
            success: true,
            total: result.rows.length,
            verifications: result.rows
        });

    } catch (error) {
        console.error('Pending verifications error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve pending verifications.'
        });
    }
};


// Admin retrieves secure document viewing links
const getVerificationDocuments = async (req, res) => {
    try {
        const verificationId = Number(req.params.verificationId);

        if (!Number.isInteger(verificationId) || verificationId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid verification ID.'
            });
        }

        const result = await pool.query(
            `SELECT
                id,
                artisan_id,
                status,
                document_metadata
             FROM artisan_verifications
             WHERE id = $1`,
            [verificationId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Verification submission not found.'
            });
        }

        const verification = result.rows[0];
        const metadata = verification.document_metadata;

        const documentTypes = [
            'government_id',
            'selfie',
            'proof_of_address',
            'referee_id'
        ];

        const documents = {};

        for (const documentType of documentTypes) {
            const document = metadata[documentType];

            if (
                !document ||
                !document.public_id ||
                !document.format ||
                !document.resource_type
            ) {
                return res.status(500).json({
                    success: false,
                    message: `Missing metadata for ${documentType}.`
                });
            }

            documents[documentType] =
                cloudinary.utils.private_download_url(
                    document.public_id,
                    document.format,
                    {
                        resource_type: document.resource_type,
                        type: 'authenticated',
                        expires_at: Math.floor(Date.now() / 1000) + 300
                    }
                );
        }

        return res.status(200).json({
            success: true,
            verification_id: verification.id,
            status: verification.status,
            documents
        });

    } catch (error) {
        console.error('Document retrieval error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve verification documents.'
        });
    }
};


// Admin approves or rejects artisan verification
const reviewVerification = async (req, res) => {
    const { status, rejection_reason } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
        return res.status(400).json({
            success: false,
            message: 'Status must be approved or rejected.'
        });
    }

    if (
        status === 'rejected' &&
        (!rejection_reason || !rejection_reason.trim())
    ) {
        return res.status(400).json({
            success: false,
            message: 'A rejection reason is required.'
        });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const verificationResult = await client.query(
            `SELECT id, artisan_id, status
             FROM artisan_verifications
             WHERE id = $1
             FOR UPDATE`,
            [req.params.verificationId]
        );

        if (verificationResult.rows.length === 0) {
            await client.query('ROLLBACK');

            return res.status(404).json({
                success: false,
                message: 'Verification submission not found.'
            });
        }

        const verification = verificationResult.rows[0];

        if (verification.status !== 'pending') {
            await client.query('ROLLBACK');

            return res.status(409).json({
                success: false,
                message: 'This verification has already been reviewed.'
            });
        }

        await client.query(
            `UPDATE artisan_verifications
             SET status = $1,
                 rejection_reason = $2,
                 reviewed_by = $3,
                 reviewed_at = CURRENT_TIMESTAMP
             WHERE id = $4`,
            [
                status,
                status === 'rejected' ? rejection_reason.trim() : null,
                req.user.id,
                verification.id
            ]
        );

        await client.query(
            `UPDATE artisan_profiles
             SET verification_status = $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $2`,
            [status, verification.artisan_id]
        );

        await client.query('COMMIT');

        return res.status(200).json({
            success: true,
            message: `Artisan verification ${status} successfully.`
        });

    } catch (error) {
        await client.query('ROLLBACK');

        console.error('Verification review error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to review verification submission.'
        });

    } finally {
        client.release();
    }
};

module.exports = {
    getPendingVerifications,
    getVerificationDocuments,
    reviewVerification
};
