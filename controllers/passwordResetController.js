
const {
    requestResetSchema,
    verifyResetOtpSchema,
    resetPasswordSchema
} = require('../validations/passwordResetValidation');

const {
    requestPasswordReset,
    verifyPasswordResetOtp,
    resetUserPassword
} = require('../services/passwordResetService');

const requestReset = async (req, res) => {
    const { error, value } = requestResetSchema.validate(req.body);

    if (error) {
        return res.status(400).json({
            success: false,
            message: error.details[0].message
        });
    }

    try {
        const result = await requestPasswordReset(value.email);

        return res.status(200).json(result);

    } catch (error) {
        console.error('Password reset request error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to process password reset request.'
        });
    }
};

const verifyResetOtp = async (req, res) => {
    const { error, value } = verifyResetOtpSchema.validate(req.body);

    if (error) {
        return res.status(400).json({
            success: false,
            message: error.details[0].message
        });
    }

    try {
        const result = await verifyPasswordResetOtp(
            value.email,
            value.otp
        );

        return res.status(result.success ? 200 : 400).json(result);

    } catch (error) {
        console.error('OTP verification error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to verify password reset OTP.'
        });
    }
};

const resetPassword = async (req, res) => {
    const { error, value } = resetPasswordSchema.validate(req.body);

    if (error) {
        return res.status(400).json({
            success: false,
            message: error.details[0].message
        });
    }

    try {
        const result = await resetUserPassword(
            value.email,
            value.reset_token,
            value.new_password
        );

        return res.status(result.success ? 200 : 400).json(result);

    } catch (error) {
        console.error('Password reset error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to reset password.'
        });
    }
};

module.exports = {
    requestReset,
    verifyResetOtp,
    resetPassword
};
