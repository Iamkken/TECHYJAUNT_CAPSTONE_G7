
const pool = require('../config/db');
const {
    artisanVerificationSchema
} = require('../validations/artisanVerificationValidation');

const uploadVerificationDocument = require('../services/documentStorageService');
const cloudinary = require('../config/cloudinary');

const submitVerification = async (req, res) => {
    const { error, value } = artisanVerificationSchema.validate(req.body);

    if (error) {
        return res.status(400).json({
            success: false,
            message: error.details[0].message
        });
    }

    const files = req.files;

    if (
        !files ||
        !files.government_id ||
        !files.selfie ||
        !files.proof_of_address ||
        !files.referee_id
    ) {
        return res.status(400).json({
            success: false,
            message: 'Government ID, selfie, proof of address and referee ID are all required.'
        });
    }

    const uploadedDocuments = [];

    try {
        const profileResult = await pool.query(
            'SELECT id FROM artisan_profiles WHERE user_id = $1',
            [req.user.id]
        );

        if (profileResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Artisan profile not found.'
            });
        }

        const artisanId = profileResult.rows[0].id;

        const existingResult = await pool.query(
            `SELECT id, status, document_metadata
             FROM artisan_verifications
             WHERE artisan_id = $1`,
            [artisanId]
        );

        const existingVerification = existingResult.rows[0];

        if (
            existingVerification &&
            existingVerification.status !== 'rejected'
        ) {
            return res.status(409).json({
                success: false,
                message: 'You cannot submit another application while your current verification is pending or approved.'
            });
        }

        // Upload government ID
        const governmentId = await uploadVerificationDocument(
            files.government_id[0],
            artisanId,
            'government_id'
        );
        uploadedDocuments.push(governmentId);

        // Upload selfie
        const selfie = await uploadVerificationDocument(
            files.selfie[0],
            artisanId,
            'selfie'
        );
        uploadedDocuments.push(selfie);

        // Upload proof of address
        const proofOfAddress = await uploadVerificationDocument(
            files.proof_of_address[0],
            artisanId,
            'proof_of_address'
        );
        uploadedDocuments.push(proofOfAddress);

        // Upload referee ID
        const refereeId = await uploadVerificationDocument(
            files.referee_id[0],
            artisanId,
            'referee_id'
        );
        uploadedDocuments.push(refereeId);

        // Store all four document metadata objects
        const documentMetadata = {
            government_id: governmentId,
            selfie: selfie,
            proof_of_address: proofOfAddress,
            referee_id: refereeId
        };

        let result;

        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            if (existingVerification) {
                // Update the rejected verification application
                result = await client.query(
                    `UPDATE artisan_verifications
                     SET government_id_document_key = $1,
                         selfie_document_key = $2,
                         proof_of_address_document_key = $3,
                         referee_name = $4,
                         referee_phone = $5,
                         service_details = $6,
                         document_metadata = $7,
                         status = 'pending',
                         rejection_reason = NULL,
                         reviewed_by = NULL,
                         reviewed_at = NULL,
                         submitted_at = CURRENT_TIMESTAMP
                     WHERE id = $8
                     RETURNING id, artisan_id, status, submitted_at`,
                    [
                        governmentId.public_id,
                        selfie.public_id,
                        proofOfAddress.public_id,
                        value.referee_name,
                        value.referee_phone,
                        value.service_details,
                        documentMetadata,
                        existingVerification.id
                    ]
                );

            } else {
                // Create a new verification application
                result = await client.query(
                    `INSERT INTO artisan_verifications
                    (
                        artisan_id,
                        government_id_document_key,
                        selfie_document_key,
                        proof_of_address_document_key,
                        referee_name,
                        referee_phone,
                        service_details,
                        document_metadata
                    )
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                    RETURNING id, artisan_id, status, submitted_at`,
                    [
                        artisanId,
                        governmentId.public_id,
                        selfie.public_id,
                        proofOfAddress.public_id,
                        value.referee_name,
                        value.referee_phone,
                        value.service_details,
                        documentMetadata
                    ]
                );
            }

            // Reset artisan profile verification status
            await client.query(
                `UPDATE artisan_profiles
                 SET verification_status = 'pending',
                     updated_at = CURRENT_TIMESTAMP
                 WHERE id = $1`,
                [artisanId]
            );

            await client.query('COMMIT');

        } catch (databaseError) {
            await client.query('ROLLBACK');
            throw databaseError;

        } finally {
            client.release();
        }

        // Delete old documents only after the database update succeeds
        if (existingVerification) {
            const oldDocuments = Object.values(
                existingVerification.document_metadata || {}
            );

            await Promise.all(
                oldDocuments
                    .filter(document => document.public_id)
                    .map(document =>
                        cloudinary.uploader.destroy(document.public_id, {
                            resource_type: document.resource_type,
                            type: 'authenticated'
                        }).catch(error => {
                            console.error(
                                'Old document cleanup failed:',
                                error.message
                            );
                        })
                    )
            );
        }

        return res.status(201).json({
            success: true,
            message: existingVerification
                ? 'Verification application resubmitted successfully.'
                : 'Verification documents submitted successfully.',
            verification: result.rows[0]
        });

    } catch (error) {
        console.error('Verification submission error:', error.message);

        // Clean up newly uploaded documents if submission fails
        await Promise.all(
            uploadedDocuments.map(document =>
                cloudinary.uploader.destroy(document.public_id, {
                    resource_type: document.resource_type,
                    type: 'authenticated'
                }).catch(cleanupError => {
                    console.error(
                        'Document cleanup failed:',
                        cleanupError.message
                    );
                })
            )
        );

        return res.status(500).json({
            success: false,
            message: 'Unable to submit verification documents.'
        });
    }
};

module.exports = { submitVerification };


