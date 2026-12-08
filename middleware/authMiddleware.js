
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const authenticateUser = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Access denied. No token provided.'
            });
        }

        const token = authHeader.split(' ')[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const result = await pool.query(
            `SELECT token_version, account_status
             FROM users
             WHERE id = $1`,
            [decoded.id]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: 'User account not found.'
            });
        }

        const user = result.rows[0];

        if (user.account_status === 'suspended') {
            return res.status(403).json({
                message: 'Your account has been suspended.'
            });
        }

        if (user.account_status === 'removed') {
            return res.status(403).json({
                message: 'Your account has been removed.'
            });
        }

        if (decoded.token_version !== user.token_version) {
            return res.status(401).json({
                message: 'Session expired. Please log in again.'
            });
        }

        req.user = decoded;
        next();

    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token.'
        });
    }
};

module.exports = authenticateUser;
