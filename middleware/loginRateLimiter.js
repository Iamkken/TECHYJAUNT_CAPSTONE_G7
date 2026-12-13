const { rateLimit } = require('express-rate-limit');

const loginRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,

    limit: 5,

    standardHeaders: 'draft-8',
    legacyHeaders: false,

    skipSuccessfulRequests: true,

    requestWasSuccessful: (req, res) => {
        return !req.loginFailed;
    },

    message: {
        success: false,
        message: 'Too many failed login attempts. Please try again after 15 minutes.'
    },

    handler: (req, res) => {
        res.status(429).json({
            success: false,
            message: 'Too many failed login attempts. Please try again after 15 minutes.'
        });
    }
});

module.exports = loginRateLimiter;