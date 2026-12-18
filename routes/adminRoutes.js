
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
    resolve,
    resolveCompletionDisputeController,
    getCompletionDisputeHistoryController
} = require('../controllers/complaintController');

const {
    getUsers,
    changeUserStatus
} = require('../controllers/adminUserController');

const { getDashboard } = require('../controllers/adminDashboardController');


/**
 * @swagger
 * /api/admin/dashboard:
 *   get:
 *     summary: Get admin dashboard metrics
 *     description: >
 *       Retrieves platform-wide HomeTrust metrics covering users, artisan
 *       verification, bookings, complaints, reviews, payments, subscriptions,
 *       featured listings, and unread notifications. Payment totals include
 *       successful payments only and do not represent net revenue.
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Admin dashboard metrics retrieved successfully.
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
 *                   example: Admin dashboard retrieved successfully.
 *                 dashboard:
 *                   type: object
 *                   properties:
 *                     total_users:
 *                       type: integer
 *                       example: 16
 *                     total_customers:
 *                       type: integer
 *                       example: 10
 *                     total_artisans:
 *                       type: integer
 *                       example: 5
 *                     total_admins:
 *                       type: integer
 *                       example: 1
 *                     active_users:
 *                       type: integer
 *                       example: 16
 *                     suspended_users:
 *                       type: integer
 *                       example: 0
 *                     removed_users:
 *                       type: integer
 *                       example: 0
 *                     verified_users:
 *                       type: integer
 *                       example: 8
 *                     unverified_users:
 *                       type: integer
 *                       example: 8
 *                     total_artisan_profiles:
 *                       type: integer
 *                       example: 3
 *                     pending_artisan_profiles:
 *                       type: integer
 *                       example: 2
 *                     approved_artisan_profiles:
 *                       type: integer
 *                       example: 1
 *                     rejected_artisan_profiles:
 *                       type: integer
 *                       example: 0
 *                     pending_verification_submissions:
 *                       type: integer
 *                       example: 1
 *                     total_bookings:
 *                       type: integer
 *                       example: 5
 *                     pending_bookings:
 *                       type: integer
 *                       example: 0
 *                     accepted_bookings:
 *                       type: integer
 *                       example: 0
 *                     declined_bookings:
 *                       type: integer
 *                       example: 0
 *                     in_progress_bookings:
 *                       type: integer
 *                       example: 0
 *                     awaiting_customer_confirmation:
 *                       type: integer
 *                       example: 0
 *                     completion_disputed:
 *                       type: integer
 *                       example: 0
 *                     completed_bookings:
 *                       type: integer
 *                       example: 3
 *                     cancelled_bookings:
 *                       type: integer
 *                       example: 2
 *                     total_complaints:
 *                       type: integer
 *                       example: 4
 *                     open_complaints:
 *                       type: integer
 *                       example: 0
 *                     complaints_under_review:
 *                       type: integer
 *                       example: 0
 *                     closed_complaints:
 *                       type: integer
 *                       example: 4
 *                     general_complaints:
 *                       type: integer
 *                       example: 3
 *                     completion_dispute_complaints:
 *                       type: integer
 *                       example: 1
 *                     total_reviews:
 *                       type: integer
 *                       example: 1
 *                     average_rating:
 *                       type: string
 *                       example: '5.00'
 *                     total_payments:
 *                       type: integer
 *                       example: 1
 *                     successful_payments:
 *                       type: integer
 *                       example: 1
 *                     pending_payments:
 *                       type: integer
 *                       example: 0
 *                     failed_payments:
 *                       type: integer
 *                       example: 0
 *                     total_successful_payment_amount:
 *                       type: string
 *                       example: '7500.00'
 *                     successful_subscription_amount:
 *                       type: string
 *                       example: '7500.00'
 *                     successful_verification_amount:
 *                       type: string
 *                       example: '0.00'
 *                     successful_featured_listing_amount:
 *                       type: string
 *                       example: '0.00'
 *                     total_subscriptions:
 *                       type: integer
 *                       example: 1
 *                     active_subscriptions:
 *                       type: integer
 *                       example: 0
 *                     expired_subscriptions:
 *                       type: integer
 *                       example: 1
 *                     cancelled_subscriptions:
 *                       type: integer
 *                       example: 0
 *                     active_standard_subscriptions:
 *                       type: integer
 *                       example: 0
 *                     active_premium_subscriptions:
 *                       type: integer
 *                       example: 0
 *                     total_featured_listings:
 *                       type: integer
 *                       example: 0
 *                     pending_featured_listings:
 *                       type: integer
 *                       example: 0
 *                     active_featured_listings:
 *                       type: integer
 *                       example: 0
 *                     expired_featured_listings:
 *                       type: integer
 *                       example: 0
 *                     unread_notifications:
 *                       type: integer
 *                       example: 1
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Admin access required.
 *       500:
 *         description: Failed to retrieve admin dashboard metrics.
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
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       403:
 *         description: Admin access required.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       500:
 *         description: Unable to retrieve pending verifications.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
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
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Authentication required.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       403:
 *         description: Admin access required.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       404:
 *         description: Verification submission not found.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Unable to retrieve verification documents or required document metadata is missing.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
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
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Authentication required.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       403:
 *         description: Admin access required.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       404:
 *         description: Verification submission not found.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Verification has already been reviewed.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Unable to review verification submission.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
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
 *                       complaint_type:
 *                         type: string
 *                         enum: [general, completion_dispute]
 *                       resolution_outcome:
 *                         type: string
 *                         nullable: true
 *                         enum: [customer_satisfied, artisan_must_rework, customer_claim_rejected]
 *                       resolution_notes:
 *                         type: string
 *                         nullable: true
 *                       resolved_at:
 *                         type: string
 *                         format: date-time
 *                         nullable: true
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                       updated_at:
 *                         type: string
 *                         format: date-time
 *       401:
 *         description: Authentication required.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       403:
 *         description: Admin access required.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       500:
 *         description: Unable to retrieve complaints.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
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
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Authentication required.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       403:
 *         description: Admin access required.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       404:
 *         description: Complaint not found.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Complaint has already been resolved.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Unable to resolve complaint.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * /api/admin/complaints/{complaintId}/resolve-completion-dispute:
 *   put:
 *     summary: Record completion dispute investigation outcome
 *     description: Records the outcome of a completion-dispute investigation. The complaint remains open pending customer confirmation. An artisan_must_rework outcome returns the booking to in_progress.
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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - resolution_outcome
 *               - resolution_notes
 *             properties:
 *               resolution_outcome:
 *                 type: string
 *                 enum: [customer_satisfied, artisan_must_rework, customer_claim_rejected]
 *                 example: artisan_must_rework
 *               resolution_notes:
 *                 type: string
 *                 minLength: 10
 *                 example: Artisan must revisit the property and complete the agreed repair.
 *     responses:
 *       200:
 *         description: Completion dispute investigation recorded successfully.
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
 *                   example: Completion dispute investigation recorded successfully.
 *                 complaint:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     booking_id:
 *                       type: integer
 *                     complaint_type:
 *                       type: string
 *                       example: completion_dispute
 *                     status:
 *                       type: string
 *                       example: open
 *                     resolution_outcome:
 *                       type: string
 *                       enum: [customer_satisfied, artisan_must_rework, customer_claim_rejected]
 *                     resolution_notes:
 *                       type: string
 *                     resolved_at:
 *                       type: string
 *                       format: date-time
 *                       nullable: true
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Invalid request or booking status.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Authentication required.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       403:
 *         description: Admin access required.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       404:
 *         description: Complaint or associated booking not found.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Unable to resolve completion dispute.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *
 * /api/admin/complaints/{complaintId}/investigation-history:
 *   get:
 *     summary: Get completion dispute investigation history
 *     description: Retrieves all administrative investigation decisions for a completion dispute in chronological order.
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
 *     responses:
 *       200:
 *         description: Investigation history retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 complaint_id:
 *                   type: integer
 *                   example: 4
 *                 total:
 *                   type: integer
 *                   example: 2
 *                 history:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       complaint_id:
 *                         type: integer
 *                       resolution_outcome:
 *                         type: string
 *                         enum: [customer_satisfied, artisan_must_rework, customer_claim_rejected]
 *                       resolution_notes:
 *                         type: string
 *                       investigated_at:
 *                         type: string
 *                         format: date-time
 *       400:
 *         description: Invalid complaint ID or complaint type.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Authentication required.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       403:
 *         description: Admin access required.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthenticationError'
 *       404:
 *         description: Complaint not found.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Unable to retrieve investigation history.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

// Admin dashboard
router.get(
    '/dashboard',
    authenticateUser,
    authorizeRoles('admin'),
    getDashboard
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

// Admin records the outcome of a completion-dispute investigation.
router.put(
    '/complaints/:complaintId/resolve-completion-dispute',
    authenticateUser,
    authorizeRoles('admin'),
    resolveCompletionDisputeController
);

// Admin retrieves the investigation history of a completion dispute.
router.get(
    '/complaints/:complaintId/investigation-history',
    authenticateUser,
    authorizeRoles('admin'),
    getCompletionDisputeHistoryController
);

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     summary: Retrieve users
 *     description: Retrieves users with pagination and optional filters for role, account status, email verification and search.
 *     tags: [Admin - User Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [customer, artisan, admin]
 *       - in: query
 *         name: account_status
 *         schema:
 *           type: string
 *           enum: [active, suspended, removed]
 *       - in: query
 *         name: is_email_verified
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: search
 *         description: Search by full name, email or phone number.
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Users retrieved successfully.
 *       400:
 *         description: Invalid query parameters.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Admin access required.
 *       500:
 *         description: Internal server error.
 */
router.get(
    '/users',
    authenticateUser,
    authorizeRoles('admin'),
    getUsers
);

/**
 * @swagger
 * /api/admin/users/{userId}/status:
 *   put:
 *     summary: Activate or suspend a user
 *     description: Updates a user's account status and increments their token version to invalidate existing sessions. Administrators cannot change their own account status. Removed accounts cannot be reactivated through this endpoint.
 *     tags: [Admin - User Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - account_status
 *             properties:
 *               account_status:
 *                 type: string
 *                 enum: [active, suspended]
 *                 example: suspended
 *     responses:
 *       200:
 *         description: User account status updated successfully.
 *       400:
 *         description: Invalid user ID or request body.
 *       401:
 *         description: Authentication required.
 *       403:
 *         description: Admin access required or attempt to change own account status.
 *       404:
 *         description: User not found.
 *       409:
 *         description: Account is already in the requested status or has been removed.
 *       500:
 *         description: Internal server error.
 */
router.put(
    '/users/:userId/status',
    authenticateUser,
    authorizeRoles('admin'),
    changeUserStatus
);


module.exports = router;
