const {
    subscribeSchema
} = require('../validations/subscriptionValidation');
const {
    getSubscriptionPlans,
    subscribeArtisan, getArtisanSubscription, initiateSubscription
} = require('../services/subscriptionService');
const {
    verifySubscriptionPayment
} = require('../services/paymentService');



const getPlans = async (req, res) => {
    try {
        const plans = await getSubscriptionPlans();

        return res.status(200).json({
            success: true,
            plans
        });

    } catch (error) {
        console.error('Get subscription plans error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve subscription plans.'
        });
    }
};

const subscribe = async (req, res) => {
    const { error, value } = subscribeSchema.validate(req.body);

    if (error) {
        return res.status(400).json({
            success: false,
            message: error.details[0].message
        });
    }

    try {
        const result = await subscribeArtisan(
            req.user.id,
            value.plan_name
        );

        return res.status(result.success ? 200 : 400).json(result);

    } catch (error) {
        console.error('Subscription error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to process subscription.'
        });
    }
};


// Retrieve the authenticated artisan's current subscription.
const getMySubscription = async (req, res) => {
    try {
        const subscription = await getArtisanSubscription(req.user.id);

        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: 'Artisan profile not found.'
            });
        }

        return res.status(200).json({
            success: true,
            subscription
        });

    } catch (error) {
        console.error('Get subscription error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve subscription.'
        });
    }
};


// Initialize payment for a paid subscription.
const initializePayment = async (req, res) => {
    const { error, value } = subscribeSchema.validate(req.body);

    if (error) {
        return res.status(400).json({
            success: false,
            message: error.details[0].message
        });
    }

    try {
        const result = await initiateSubscription(
            req.user.id,
            value.plan_name
        );

        return res.status(200).json(result);

    } catch (error) {
        console.error('Payment initialization error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to initialize subscription payment.'
        });
    }
};


// Verify a subscription payment with Paystack.
const verifyPayment = async (req, res) => {
    const { reference } = req.body;

    if (
        typeof reference !== 'string' ||
        reference.trim().length === 0
    ) {
        return res.status(400).json({
            success: false,
            message: 'A valid payment reference is required.'
        });
    }

    try {
        const result = await verifySubscriptionPayment(
            req.user.id,
            reference.trim()
        );

        return res.status(result.success ? 200 : 400).json(result);

    } catch (error) {
        console.error('Payment verification error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to verify payment.'
        });
    }
};


module.exports = {
    getPlans,
    subscribe, getMySubscription, initializePayment, verifyPayment
};