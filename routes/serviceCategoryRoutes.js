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



/**
 * @swagger
 * tags:
 *   name: Service Categories
 *   description: Service category management
 */

/**
 * @swagger
 * /api/service-categories:
 *   post:
 *     summary: Create a service category
 *     description: Creates a new service category. Admin access required.
 *     tags: [Service Categories]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *                 example: Plumbing
 *               description:
 *                 type: string
 *                 example: Plumbing installation and repair services.
 *     responses:
 *       201:
 *         description: Service category created successfully.
 *       400:
 *         description: Validation error.
 *       401:
 *         description: Authentication required or invalid token.
 *       403:
 *         description: Admin permission required.
 *       409:
 *         description: This service category already exists.
 *       500:
 *         description: Server error.
 *
 *   get:
 *     summary: Get all service categories
 *     description: Retrieves all service categories in alphabetical order. Public access.
 *     tags: [Service Categories]
 *     responses:
 *       200:
 *         description: Service categories retrieved successfully.
 *       500:
 *         description: Server error.
 */

/**
 * @swagger
 * /api/service-categories/{id}:
 *   put:
 *     summary: Update a service category
 *     description: Updates an existing category. Admin access required.
 *     tags: [Service Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Service category ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *                 example: Electrical
 *               description:
 *                 type: string
 *                 example: Electrical installation and repair services.
 *     responses:
 *       200:
 *         description: Service category updated successfully.
 *       400:
 *         description: Validation error.
 *       401:
 *         description: Authentication required or invalid token.
 *       403:
 *         description: Admin permission required.
 *       404:
 *         description: Service category not found.
 *       409:
 *         description: This service category already exists.
 *       500:
 *         description: Server error.
 *
 *   delete:
 *     summary: Delete a service category
 *     description: Deletes a category if it is not linked to existing records. Admin access required.
 *     tags: [Service Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Service category ID
 *     responses:
 *       200:
 *         description: Service category deleted successfully.
 *       401:
 *         description: Authentication required or invalid token.
 *       403:
 *         description: Admin permission required.
 *       404:
 *         description: Service category not found.
 *       409:
 *         description: Cannot delete this category because it is linked to existing records.
 *       500:
 *         description: Server error.
 */



module.exports = router;