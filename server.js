
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
require('dotenv').config();
const authenticateUser = require('./middleware/authMiddleware');
const authorizeRoles = require('./middleware/roleMiddleware');
const adminRoutes = require('./routes/adminRoutes');
const customerRoutes = require('./routes/customerRoutes');
const artisanRoutes = require('./routes/artisanRoutes');
const serviceCategoryRoutes = require('./routes/serviceCategoryRoutes');
const artisanSearchRoutes = require('./routes/artisanSearchRoutes');
const subscriptionRoutes = require('./routes/subscriptionRoutes');
const expireSubscriptions = require('./services/subscriptionExpiryService');
const complaintRoutes = require('./routes/complaintRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const messageRoutes = require('./routes/messageRoutes');
const cors = require('cors');

const app = express();
app.set('trust proxy', 1);

const PORT = process.env.PORT || 3011;

const pool = require('./config/db');
const authRoutes = require('./routes/authRoutes');

app.use(express.json());
app.use(cors());

// Swagger API documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// OpenAPI JSON specification
app.get('/openapi.json', (req, res) => {
    res.json(swaggerSpec);
});

// Run subscription expiry checks when the server starts.
const runSubscriptionExpiry = async () => {
    try {
        const expiredCount = await expireSubscriptions();

        if (expiredCount > 0) {
            console.log(`${expiredCount} subscription(s) expired.`);
        }
    } catch (error) {
        console.error('Subscription expiry error:', error.message);
    }
};

runSubscriptionExpiry();

// Repeat the expiry check every hour.
setInterval(runSubscriptionExpiry, 60 * 60 * 1000);


// Authentication routes
app.use('/api/auth', authRoutes);

// Admin routes
app.use('/api/admin', adminRoutes);

// Customer routes
app.use('/api/customer', customerRoutes);

// Artisan routes
app.use('/api/artisan', artisanRoutes);

// Service category routes
app.use('/api/service-categories', serviceCategoryRoutes);

// Artisan search routes
app.use('/api/customer/artisans', artisanSearchRoutes);

// Subscription routes
app.use('/api/subscriptions', subscriptionRoutes);

// Customer and artisan complaint routes
app.use('/api/complaints', complaintRoutes);

// Customer and artisan notification routes
app.use('/api/notifications', notificationRoutes);

// Customer and artisan messaging routes
app.use('/api/messages', messageRoutes);


app.get('/', (req, res) => {
    res.send('HomeTrust Backend is running!');
});

// Database connection test
app.get('/test-db', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');
        res.send(`Database connected successfully! Time: ${result.rows[0].now}`);
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Database connection failed');
    }
});

app.get('/test-protected', authenticateUser, (req, res) => {
    res.json({
        message: 'Access granted. Authentication successful.',
        user: req.user
    });
});


app.get(
    '/test-admin',
    authenticateUser,
    authorizeRoles('admin'),
    (req, res) => {
        res.json({
            message: 'Admin access granted.'
        });
    }
);

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
