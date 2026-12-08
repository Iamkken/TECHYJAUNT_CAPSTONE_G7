const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const authenticateUser = async (req, res, next) => {
    try {   
        // Get token from request headers
       const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Access denied. No token provided.'
            });
        }

        // Extract token
        const token = authHeader.split(' ')[1];

        // Verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Check token version to ensure it's still valid
        const result = await pool.query(
            'SELECT token_version FROM users WHERE id = $1',
            [decoded.id]
        );

        // If user not found or token version mismatch, deny access
        if (result.rows.length === 0) {
            return res.status(401).json({
                message: 'User account not found.'
            });
        }

        // Check if the token version matches the one in the database
        if (decoded.token_version !== result.rows[0].token_version) {
            return res.status(401).json({
                message: 'Session expired. Please log in again.'
            });
        }
        // Attach user info to request object for downstream use
        req.user = decoded;
        next();
        
        // Proceed to the next middleware or route handler
    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token.'
        });
    }
};

module.exports = authenticateUser;