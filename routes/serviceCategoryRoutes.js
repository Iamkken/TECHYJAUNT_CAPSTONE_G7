const express = require('express');
const router = express.Router();

const authenticateUser = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');


const {
    createCategory, getAllCategories, updateCategory, deleteCategory
} = require('../controllers/serviceCategoryController');

// Create service category (Admin only)
router.post(
    '/',
    authenticateUser,
    authorizeRoles('admin'),
    createCategory
);

// Get all service categories
router.get(
    '/',
    getAllCategories
);

// Update service category (Admin only)
router.put(
    '/:id',
    authenticateUser,
    authorizeRoles('admin'),
    updateCategory
);

// Delete service category (Admin only)
router.delete(
    '/:id',
    authenticateUser,
    authorizeRoles('admin'),
    deleteCategory
);


module.exports = router;