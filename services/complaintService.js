
const pool = require('../config/db');

const submitComplaint = async (reporterId, reporterRole, complaintData) => {
    const {
        reported_user_id,
        booking_id,
        subject,
        description,
        evidence_url
    } = complaintData;

    // Prevent users from reporting themselves.
    if (reporterId === reported_user_id) {
        throw new Error('You cannot report your own account.');
    }

    // Confirm the reported account exists and is not an admin.
    const reportedUser = await pool.query(
        `SELECT id, role
         FROM users
         WHERE id = $1`,
        [reported_user_id]
    );

    if (
        reportedUser.rows.length === 0 ||
        !['customer', 'artisan'].includes(reportedUser.rows[0].role)
    ) {
        throw new Error('Reported customer or artisan account not found.');
    }

    // If a booking is supplied, confirm both users participated in it.
    if (booking_id) {
        const booking = await pool.query(
            `SELECT b.id
             FROM bookings b
             JOIN artisan_profiles ap
                ON ap.id = b.artisan_id
             WHERE b.id = $1
               AND (
                    (b.customer_id = $2 AND ap.user_id = $3)
                    OR
                    (b.customer_id = $3 AND ap.user_id = $2)
               )`,
            [booking_id, reporterId, reported_user_id]
        );

        if (booking.rows.length === 0) {
            throw new Error(
                'The booking does not belong to the complaint participants.'
            );
        }
    }

    const result = await pool.query(
        `INSERT INTO complaints
        (reporter_id, reported_user_id, booking_id, subject, description, evidence_url)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, reported_user_id, booking_id, subject,
                  description, evidence_url, status, created_at`,
        [
            reporterId,
            reported_user_id,
            booking_id || null,
            subject,
            description,
            evidence_url || null
        ]
    );

    return {
        success: true,
        message: 'Complaint submitted successfully.',
        complaint: result.rows[0]
    };
};


const getAllComplaints = async () => {
    const result = await pool.query(
        `SELECT
            c.id,
            c.reporter_id,
            reporter.full_name AS reporter_name,
            reporter.role AS reporter_role,
            c.reported_user_id,
            reported.full_name AS reported_user_name,
            reported.role AS reported_user_role,
            c.booking_id,
            c.subject,
            c.description,
            c.evidence_url,
            c.status,
            c.admin_action,
            c.complaint_type,
            c.resolution_outcome,
            c.resolution_notes,
            c.resolved_at,
            c.created_at,
            c.updated_at
         FROM complaints c
         JOIN users reporter
            ON reporter.id = c.reporter_id
         JOIN users reported
            ON reported.id = c.reported_user_id
         ORDER BY c.created_at DESC`
    );

    return {
        success: true,
        total: result.rows.length,
        complaints: result.rows
    };
};


const getMyComplaints = async (reporterId) => {
    const result = await pool.query(
        `SELECT
            c.id,
            c.reported_user_id,
            reported.full_name AS reported_user_name,
            reported.role AS reported_user_role,
            c.booking_id,
            c.subject,
            c.description,
            c.evidence_url,
            c.status,
            c.admin_action,
            c.complaint_type,
            c.resolution_outcome,
            c.resolution_notes,
            c.resolved_at,
            c.created_at,
            c.updated_at
         FROM complaints c
         JOIN users reported
            ON reported.id = c.reported_user_id
         WHERE c.reporter_id = $1
         ORDER BY c.created_at DESC`,
        [reporterId]
    );

    return {
        success: true,
        total: result.rows.length,
        complaints: result.rows
    };
};


const resolveComplaint = async (complaintId, adminAction) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Lock the complaint while it is being resolved.
        const complaintResult = await client.query(
            `SELECT
    id,
    reporter_id,
    reported_user_id,
    subject,
    status,
    complaint_type
 FROM complaints
 WHERE id = $1
 FOR UPDATE`,
            [complaintId]
        );

        if (complaintResult.rows.length === 0) {
            throw new Error('Complaint not found.');
        }

        const complaint = complaintResult.rows[0];

        if (complaint.complaint_type === 'completion_dispute') {
            throw new Error(
                'Completion disputes must be handled through the dedicated resolution process.'
            );
        }

        if (complaint.status === 'closed') {
            throw new Error('This complaint has already been resolved.');
        }

        // Enforce suspension or removal immediately.
        if (adminAction === 'suspended' || adminAction === 'removed') {
            await client.query(
                `UPDATE users
                 SET account_status = $1,
                     token_version = token_version + 1
                 WHERE id = $2`,
                [adminAction, complaint.reported_user_id]
            );
        }

        const result = await client.query(
            `UPDATE complaints
             SET status = 'closed',
                 admin_action = $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $2
             RETURNING id, status, admin_action, updated_at`,
            [adminAction, complaintId]
        );

        // Notify the user who submitted the complaint.
        await client.query(
            `INSERT INTO notifications (user_id, title, message)
     VALUES ($1, $2, $3)`,
            [
                complaint.reporter_id,
                'Complaint Update',
                `Your complaint #${complaintId} (${complaint.subject}) has been resolved. Admin action: ${adminAction}.`
            ]
        );

        // Notify the reported user when a warning or account action is issued.
        if (['warning', 'suspended', 'removed'].includes(adminAction)) {
            const messages = {
                warning: 'An administrative warning has been issued regarding your account following a complaint review.',
                suspended: 'Your account has been suspended following an administrative complaint review.',
                removed: 'Your account has been marked as removed following an administrative complaint review.'
            };

            await client.query(
                `INSERT INTO notifications (user_id, title, message)
         VALUES ($1, $2, $3)`,
                [
                    complaint.reported_user_id,
                    'Account Notice',
                    messages[adminAction]
                ]
            );
        }

        await client.query('COMMIT');

        return {
            success: true,
            message: 'Complaint resolved successfully.',
            complaint: result.rows[0]
        };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};




const resolveCompletionDispute = async (complaintId, resolutionData) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const complaintResult = await client.query(
            `SELECT
                id,
                booking_id,
                status,
                complaint_type
             FROM complaints
             WHERE id = $1
             FOR UPDATE`,
            [complaintId]
        );

        if (complaintResult.rows.length === 0) {
            throw new Error('Complaint not found.');
        }

        const complaint = complaintResult.rows[0];

        if (complaint.complaint_type !== 'completion_dispute') {
            throw new Error('This is not a completion dispute.');
        }

        if (complaint.status === 'closed') {
            throw new Error('This completion dispute has already been closed.');
        }

        const bookingResult = await client.query(
            `SELECT id, status
             FROM bookings
             WHERE id = $1
             FOR UPDATE`,
            [complaint.booking_id]
        );

        if (bookingResult.rows.length === 0) {
            throw new Error('Associated booking not found.');
        }

        const booking = bookingResult.rows[0];

        if (booking.status !== 'completion_disputed') {
            throw new Error('Booking is not in completion-disputed status.');
        }

        await client.query(
            `INSERT INTO completion_dispute_history (
                complaint_id,
                resolution_outcome,
                resolution_notes
            )
            VALUES ($1, $2, $3)`,
            [
                complaintId,
                resolutionData.resolution_outcome,
                resolutionData.resolution_notes
            ]
        );

        const nextBookingStatus =
            resolutionData.resolution_outcome === 'artisan_must_rework'
                ? 'in_progress'
                : 'awaiting_customer_confirmation';

        await client.query(
            `UPDATE bookings
     SET status = $1,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $2`,
            [nextBookingStatus, booking.id]
        );

        const result = await client.query(
            `UPDATE complaints
             SET resolution_outcome = $1,
                 resolution_notes = $2,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $3
             RETURNING id, booking_id, complaint_type, status,
                       resolution_outcome, resolution_notes,
                       resolved_at, updated_at`,
            [
                resolutionData.resolution_outcome,
                resolutionData.resolution_notes,
                complaintId
            ]
        );

        await client.query('COMMIT');

        return {
            success: true,
            message: 'Completion dispute investigation recorded successfully.',
            complaint: result.rows[0]
        };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};



const getCompletionDisputeHistory = async (complaintId) => {
    const complaintResult = await pool.query(
        `SELECT id, complaint_type
         FROM complaints
         WHERE id = $1`,
        [complaintId]
    );

    if (complaintResult.rows.length === 0) {
        throw new Error('Complaint not found.');
    }

    if (complaintResult.rows[0].complaint_type !== 'completion_dispute') {
        throw new Error('This is not a completion dispute.');
    }

    const historyResult = await pool.query(
        `SELECT
            id,
            complaint_id,
            resolution_outcome,
            resolution_notes,
            investigated_at
         FROM completion_dispute_history
         WHERE complaint_id = $1
         ORDER BY investigated_at ASC, id ASC`,
        [complaintId]
    );

    return {
        success: true,
        complaint_id: Number(complaintId),
        total: historyResult.rows.length,
        history: historyResult.rows
    };
};


module.exports = {
    submitComplaint,
    getAllComplaints,
    resolveComplaint, getMyComplaints, resolveCompletionDispute, getCompletionDisputeHistory
};
