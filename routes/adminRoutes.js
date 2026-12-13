
const express = require('express');
const router = express.Router();

const authenticateUser = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const {
    getPendingVerifications,
    getVerificationDocuments,
    reviewVerification
} = require('../controllers/adminVerificationController');

const {
    getComplaints,
    resolve
} = require('../controllers/complaintController');



/**
 * @swagger
 * /api/admin/dashboard:
 *   get:
 *     summary: Get admin dashboard
 *     description: Returns the HomeTrust admin dashboard welcome message.
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Admin dashboard retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Welcome to the HomeTrust Admin Dashboard.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Admin access required.
 *
 * /api/admin/verifications/pending:
 *   get:
 *     summary: Get pending artisan verifications
 *     description: Retrieves all pending artisan verification submissions, ordered by submission date, oldest first.
 *     tags: [Admin - Verifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Pending verifications retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 total:
 *                   type: integer
 *                   example: 2
 *                 verifications:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       verification_id:
 *                         type: integer
 *                       artisan_id:
 *                         type: integer
 *                       referee_name:
 *                         type: string
 *                       referee_phone:
 *                         type: string
 *                       service_details:
 *                         type: string
 *                       status:
 *                         type: string
 *                         example: pending
 *                       submitted_at:
 *                         type: string
 *                         format: date-time
 *                       full_name:
 *                         type: string
 *                       email:
 *                         type: string
 *                         format: email
 *                       phone:
 *                         type: string
 *                       business_name:
 *                         type: string
 *                       location:
 *                         type: string
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Admin access required.
 *       500:
 *         description: Unable to retrieve pending verifications.
 *
 * /api/admin/verifications/{verificationId}/documents:
 *   get:
 *     summary: Retrieve artisan verification documents
 *     description: Generates temporary authenticated Cloudinary download links for the four verification documents. Links expire after 5 minutes.
 *     tags: [Admin - Verifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: verificationId
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Verification submission ID.
 *     responses:
 *       200:
 *         description: Verification document links retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 verification_id:
 *                   type: integer
 *                 status:
 *                   type: string
 *                   example: pending
 *                 documents:
 *                   type: object
 *                   properties:
 *                     government_id:
 *                       type: string
 *                       format: uri
 *                     selfie:
 *                       type: string
 *                       format: uri
 *                     proof_of_address:
 *                       type: string
 *                       format: uri
 *                     referee_id:
 *                       type: string
 *                       format: uri
 *       400:
 *         description: Invalid verification ID.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Admin access required.
 *       404:
 *         description: Verification submission not found.
 *       500:
 *         description: Unable to retrieve verification documents.
 *
 * /api/admin/verifications/{verificationId}/review:
 *   put:
 *     summary: Review artisan verification
 *     description: Allows an admin to approve or reject a pending artisan verification submission.
 *     tags: [Admin - Verifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: verificationId
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Verification submission ID.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [approved, rejected]
 *                 example: approved
 *               rejection_reason:
 *                 type: string
 *                 example: Proof of address could not be verified.
 *     responses:
 *       200:
 *         description: Artisan verification reviewed successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Artisan verification approved successfully.
 *       400:
 *         description: Invalid status or missing rejection reason.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Admin access required.
 *       404:
 *         description: Verification submission not found.
 *       409:
 *         description: Verification has already been reviewed.
 *       500:
 *         description: Unable to review verification submission.
 */



/**
 * @swagger
 * /api/admin/complaints:
 *   get:
 *     summary: Get all complaints
 *     description: Retrieves all submitted complaints for administrative review, newest first.
 *     tags: [Admin - Complaints]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All complaints retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 total:
 *                   type: integer
 *                   example: 5
 *                 complaints:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       reporter_id:
 *                         type: integer
 *                       reporter_name:
 *                         type: string
 *                       reporter_role:
 *                         type: string
 *                       reported_user_id:
 *                         type: integer
 *                       reported_user_name:
 *                         type: string
 *                       reported_user_role:
 *                         type: string
 *                       booking_id:
 *                         type: integer
 *                         nullable: true
 *                       subject:
 *                         type: string
 *                       description:
 *                         type: string
 *                       evidence_url:
 *                         type: string
 *                         nullable: true
 *                       status:
 *                         type: string
 *                       admin_action:
 *                         type: string
 *                         nullable: true
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                       updated_at:
 *                         type: string
 *                         format: date-time
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Admin access required.
 *       500:
 *         description: Unable to retrieve complaints.
 *
 * /api/admin/complaints/{complaintId}/resolve:
 *   put:
 *     summary: Resolve a complaint
 *     description: Closes a complaint and records the administrative action. Suspension or removal also updates the reported user's account status.
 *     tags: [Admin - Complaints]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: complaintId
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: ID of the complaint to resolve.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [dismissed, warning, suspended, removed]
 *                 example: warning
 *     responses:
 *       200:
 *         description: Complaint resolved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Complaint resolved successfully.
 *                 complaint:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     status:
 *                       type: string
 *                       example: closed
 *                     admin_action:
 *                       type: string
 *                       example: warning
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Invalid complaint ID or request body.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Admin access required.
 *       404:
 *         description: Complaint not found.
 *       409:
 *         description: Complaint has already been resolved.
 *       500:
 *         description: Unable to resolve complaint.
 */



// Admin dashboard
router.get(
    '/dashboard',
    authenticateUser,
    authorizeRoles('admin'),
    (req, res) => {
        res.json({
            message: 'Welcome to the HomeTrust Admin Dashboard.'
        });
    }
);

// Get all pending artisan verifications
router.get(
    '/verifications/pending',
    authenticateUser,
    authorizeRoles('admin'),
    getPendingVerifications
);

// Retrieve secure document viewing links
router.get(
    '/verifications/:verificationId/documents',
    authenticateUser,
    authorizeRoles('admin'),
    getVerificationDocuments
);

// Approve or reject artisan verification
router.put(
    '/verifications/:verificationId/review',
    authenticateUser,
    authorizeRoles('admin'),
    reviewVerification
);


// Admin retrieves all complaints.
router.get(
    '/complaints',
    authenticateUser,
    authorizeRoles('admin'),
    getComplaints
);

// Admin resolves a complaint.
router.put(
    '/complaints/:complaintId/resolve',
    authenticateUser,
    authorizeRoles('admin'),
    resolve
);


module.exports = router;
