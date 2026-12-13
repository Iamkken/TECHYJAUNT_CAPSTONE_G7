
const { registerSchema, loginSchema } = require('../validations/authValidation');

const {
    registerUser,
    loginUser,
    logoutUser
} = require('../services/authService');

const verifyOtp = require('../services/verifyOtpService');


const register = async (req, res) => {
    try {
        const { error } = registerSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                message: error.details[0].message
            });
        }

        const result = await registerUser(req.body);

        return res.status(201).json(result);

    } catch (error) {
        console.error(error);

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Email address is already registered.'
            });
        }

        return res.status(500).json({
            message: 'Registration failed.'
        });
    }
};


const verifyEmail = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                message: 'Email and OTP are required.'
            });
        }

        const result = await verifyOtp(email, otp);

        if (!result.success) {
            return res.status(400).json(result);
        }

        return res.status(200).json(result);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Email verification failed.'
        });
    }
};


const login = async (req, res) => {
    try {
        const { error } = loginSchema.validate(req.body);

        if (error) {
            return res.status(400).json({
                message: error.details[0].message
            });
        }

        const { email, password } = req.body;

        const result = await loginUser(email, password);

        if (!result.success) {

            if (result.message === 'Invalid email or password.') {
                req.loginFailed = true;
            }

            return res.status(result.statusCode || 401).json(result);
        }

        return res.status(200).json(result);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Login failed.'
        });
    }
};


const logout = async (req, res) => {
    try {
        const result = await logoutUser(req.user.id);

        return res.status(200).json(result);

    } catch (error) {
        console.error('Logout error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to log out.'
        });
    }
};


module.exports = { register, verifyEmail, login, logout };
