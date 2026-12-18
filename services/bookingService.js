
const pool = require('../config/db');

const createBooking = async (customerId, bookingData) => {
    const {
        artisan_id,
        category_id,
        service_description,
        service_location,
        preferred_date
    } = bookingData;

    const result = await pool.query(
        `INSERT INTO bookings
        (customer_id, artisan_id, category_id, service_description, service_location, preferred_date)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *`,
        [
            customerId,
            artisan_id,
            category_id,
            service_description,
            service_location,
            preferred_date
        ]
    );

    return result.rows[0];
};


const getCustomerBookings = async (customerId) => {
    const result = await pool.query(
        `SELECT
            b.*,
            ap.business_name AS artisan_name,
            sc.name AS category_name
         FROM bookings b
         JOIN artisan_profiles ap
            ON b.artisan_id = ap.id
         JOIN service_categories sc
            ON b.category_id = sc.id
         WHERE b.customer_id = $1
         ORDER BY b.created_at DESC`,
        [customerId]
    );

    return result.rows;
};



// Cancel a booking owned by the customer.
// Only pending and accepted bookings can be cancelled.
const cancelCustomerBooking = async (customerId, bookingId, reason) => {
    const result = await pool.query(
        `UPDATE bookings
         SET status = 'cancelled',
             cancellation_reason = $3,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1
           AND customer_id = $2
           AND status IN ('pending', 'accepted')
         RETURNING *`,
        [bookingId, customerId, reason]
    );

    if (result.rows.length > 0) {
        return result.rows[0];
    }

    const bookingResult = await pool.query(
        `SELECT id
         FROM bookings
         WHERE id = $1
           AND customer_id = $2`,
        [bookingId, customerId]
    );

    if (bookingResult.rows.length === 0) {
        throw new Error('Booking not found.');
    }

    throw new Error('Booking cannot be cancelled in its current status.');
};



const confirmBookingCompletion = async (customerId, bookingId) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const bookingResult = await client.query(
            `SELECT id, status
             FROM bookings
             WHERE id = $1 AND customer_id = $2
             FOR UPDATE`,
            [bookingId, customerId]
        );

        if (bookingResult.rows.length === 0) {
            throw new Error('Booking not found.');
        }

        if (bookingResult.rows[0].status !== 'awaiting_customer_confirmation') {
            throw new Error('Booking is not awaiting customer confirmation.');
        }

        const result = await client.query(
            `UPDATE bookings
             SET status = 'completed',
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $1
             RETURNING *`,
            [bookingId]
        );

        await client.query(
            `UPDATE complaints
             SET status = 'closed',
                 resolved_at = CURRENT_TIMESTAMP,
                 updated_at = CURRENT_TIMESTAMP
             WHERE booking_id = $1
               AND complaint_type = 'completion_dispute'
               AND status = 'open'`,
            [bookingId]
        );

        await client.query('COMMIT');

        return result.rows[0];

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};


const disputeBookingCompletion = async (customerId, bookingId, disputeData) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const bookingResult = await client.query(
            `SELECT
                b.id,
                b.status,
                ap.user_id AS artisan_user_id
             FROM bookings b
             JOIN artisan_profiles ap
                ON ap.id = b.artisan_id
             WHERE b.id = $1
               AND b.customer_id = $2
             FOR UPDATE OF b`,
            [bookingId, customerId]
        );

        if (bookingResult.rows.length === 0) {
            throw new Error('Booking not found.');
        }

        const booking = bookingResult.rows[0];

        if (booking.status !== 'awaiting_customer_confirmation') {
            throw new Error('Booking is not awaiting customer confirmation.');
        }

        const existingComplaint = await client.query(
            `SELECT id
             FROM complaints
             WHERE booking_id = $1
               AND complaint_type = 'completion_dispute'
             FOR UPDATE`,
            [bookingId]
        );

        let complaintResult;

        if (existingComplaint.rows.length > 0) {
            complaintResult = await client.query(
                `UPDATE complaints
                 SET description = $1,
                     evidence_url = $2,
                     status = 'open',
                     resolution_outcome = NULL,
                     resolution_notes = NULL,
                     resolved_at = NULL,
                     updated_at = CURRENT_TIMESTAMP
                 WHERE id = $3
                 RETURNING *`,
                [
                    disputeData.description,
                    disputeData.evidence_url || null,
                    existingComplaint.rows[0].id
                ]
            );
        } else {
            complaintResult = await client.query(
                `INSERT INTO complaints (
                    reporter_id,
                    reported_user_id,
                    booking_id,
                    subject,
                    description,
                    evidence_url,
                    complaint_type
                 )
                 VALUES ($1, $2, $3, $4, $5, $6, 'completion_dispute')
                 RETURNING *`,
                [
                    customerId,
                    booking.artisan_user_id,
                    bookingId,
                    'Dispute over booking completion',
                    disputeData.description,
                    disputeData.evidence_url || null
                ]
            );
        }

        const updatedBooking = await client.query(
            `UPDATE bookings
             SET status = 'completion_disputed',
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $1
             RETURNING *`,
            [bookingId]
        );

        await client.query('COMMIT');

        return {
            booking: updatedBooking.rows[0],
            complaint: complaintResult.rows[0]
        };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};


module.exports = {
    createBooking,
    getCustomerBookings,
    cancelCustomerBooking,
    confirmBookingCompletion,
    disputeBookingCompletion
};
