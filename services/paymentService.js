
const pool = require('../config/db');
const crypto = require('crypto');
const calculateExpiryDate = require('../utils/subscriptionDate');


// Initialize an artisan's subscription payment.
const initializeSubscriptionPayment = async (userId, planName) => {

    if (!process.env.PAYSTACK_SECRET_KEY) {
        throw new Error('Paystack secret key is not configured.');
    }

    // Retrieve artisan details and the selected plan price.
    const result = await pool.query(
        `SELECT
            ap.id AS artisan_id,
            u.email,
            sp.amount
         FROM artisan_profiles ap
         JOIN users u ON ap.user_id = u.id
         JOIN subscription_plans sp
            ON sp.plan_name = $2
         WHERE ap.user_id = $1`,
        [userId, planName]
    );

    if (result.rows.length === 0) {
        throw new Error('Artisan profile or subscription plan not found.');
    }

    const { artisan_id, email, amount } = result.rows[0];

    const amountInKobo = Math.round(Number(amount) * 100);

    // Generate a unique Paystack reference.
    const reference =
        `HTSUB${Date.now()}${crypto.randomBytes(6).toString('hex')}`;

    // Create a pending payment record.
    await pool.query(
        `INSERT INTO payments (
            artisan_id,
            payment_type,
            plan_name,
            amount,
            payment_reference,
            payment_status,
            payment_method
        )
        VALUES ($1, 'subscription', $2, $3, $4, 'pending', 'paystack')`,
        [artisan_id, planName, amount, reference]
    );

    // Initialize payment with Paystack.
    const response = await fetch(
        'https://api.paystack.co/transaction/initialize',
        {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email,
                amount: amountInKobo,
                currency: 'NGN',
                reference
            })
        }
    );

    const paystackResult = await response.json();

    if (!response.ok || !paystackResult.status) {

        await pool.query(
            `UPDATE payments
             SET payment_status = 'failed'
             WHERE payment_reference = $1`,
            [reference]
        );

        throw new Error('Unable to initialize Paystack payment.');
    }

    return {
        success: true,
        message: 'Payment initialized successfully.',
        payment_url: paystackResult.data.authorization_url,
        reference: paystackResult.data.reference
    };
};



// Verify payment and activate the artisan's subscription.
const verifySubscriptionPayment = async (userId, reference) => {

    if (!process.env.PAYSTACK_SECRET_KEY) {
        throw new Error('Paystack secret key is not configured.');
    }

    // Confirm that this payment belongs to the authenticated artisan.
    const paymentResult = await pool.query(
        `SELECT
            p.id,
            p.artisan_id,
            p.plan_name,
            p.amount,
            p.payment_status
         FROM payments p
         JOIN artisan_profiles ap
            ON p.artisan_id = ap.id
         WHERE p.payment_reference = $1
            AND ap.user_id = $2
            AND p.payment_type = 'subscription'`,
        [reference, userId]
    );

    if (paymentResult.rows.length === 0) {
        throw new Error('Payment record not found.');
    }

    const payment = paymentResult.rows[0];

    // Check whether this payment has already activated a subscription.
    const existingSubscription = await pool.query(
        `SELECT id
         FROM subscriptions
         WHERE payment_reference = $1`,
        [reference]
    );

    if (existingSubscription.rows.length > 0) {
        return {
            success: true,
            message: 'This subscription payment has already been processed.'
        };
    }

    if (payment.payment_status !== 'pending') {
        return {
            success: false,
            message: 'This payment cannot be processed again.'
        };
    }

    // Verify the transaction directly with Paystack.
    const response = await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
        {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`
            }
        }
    );

    const paystackResult = await response.json();

    if (!response.ok || !paystackResult.status) {
        throw new Error('Unable to verify payment with Paystack.');
    }

    const transaction = paystackResult.data;

    const expectedAmount = Math.round(
        Number(payment.amount) * 100
    );

    // Validate the transaction before activating the subscription.
    if (
        transaction.status !== 'success' ||
        transaction.reference !== reference ||
        transaction.amount !== expectedAmount ||
        transaction.currency !== 'NGN'
    ) {
        return {
            success: false,
            message: 'Payment verification failed. No subscription was activated.'
        };
    }

    // Update the payment and subscription together.
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const lockedPayment = await client.query(
            `SELECT payment_status
             FROM payments
             WHERE id = $1
             FOR UPDATE`,
            [payment.id]
        );

        if (lockedPayment.rows[0].payment_status !== 'pending') {
            const existing = await client.query(
                `SELECT id
                 FROM subscriptions
                 WHERE payment_reference = $1`,
                [reference]
            );

            await client.query('ROLLBACK');

            if (existing.rows.length > 0) {
                return {
                    success: true,
                    message: 'This subscription payment has already been processed.'
                };
            }

            return {
                success: false,
                message: 'This payment cannot be processed again.'
            };
        }

        const startDate = new Date();
        const expiryDate = calculateExpiryDate(startDate);

        // Expire any previous active paid subscription.
        await client.query(
            `UPDATE subscriptions
             SET status = 'expired'
             WHERE artisan_id = $1
                AND status = 'active'
                AND plan_name IN ('standard', 'premium')`,
            [payment.artisan_id]
        );

        // Activate the newly purchased subscription.
        await client.query(
            `INSERT INTO subscriptions (
                artisan_id,
                plan_name,
                amount,
                status,
                start_date,
                expiry_date,
                payment_reference
            )
            VALUES ($1, $2, $3, 'active', $4, $5, $6)`,
            [
                payment.artisan_id,
                payment.plan_name,
                payment.amount,
                startDate,
                expiryDate,
                reference
            ]
        );

        // Mark the payment as successful.
        await client.query(
            `UPDATE payments
             SET payment_status = 'successful'
             WHERE id = $1`,
            [payment.id]
        );

        await client.query('COMMIT');

        return {
            success: true,
            message: 'Subscription activated successfully.',
            subscription: {
                plan_name: payment.plan_name,
                amount: payment.amount,
                start_date: startDate,
                expiry_date: expiryDate
            }
        };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};


module.exports = {
    initializeSubscriptionPayment, verifySubscriptionPayment
};
