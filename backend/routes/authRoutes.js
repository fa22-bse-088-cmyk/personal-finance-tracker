const express = require('express');
const router = express.Router();
const { login, logout, register } = require('../controllers/authController');

/**
 * POST /pft/auth/register
 * body: { name, email, password }
 */
router.post('/register', register);

/**
 * POST /pft/auth/login
 * body: { email, password }
 */
router.post('/login', login);

/**
 * POST /pft/auth/logout
 */
router.post('/logout', logout);

/**
 * POST /pft/auth/update-password
 * body: { currentPassword, newPassword }
 * Protected: (handled by middleware in server.js or explicitly here? 
 * The authMiddleware is applied globally to /user routes, but /auth routes are usually public except logout/update? 
 * Actually usually login/register are public. UpdatePassword implies logged in.
 * We should probably move this to a user route or ensure auth middleware is used.
 * The current server.js mounts authRoutes at /pft/auth.
 * User must be logged in to update password.
 * Backend server.js likely doesn't protect /pft/auth.
 * I should add authMiddleware to this specific route or move it.
 * OR, I can import authMiddleware here.
 */
// Assuming authMiddleware is needed, let's verify where it is attached.
// Assuming authMiddleware is needed, let's verify where it is attached.
const { authMiddleware } = require('../middleware/authMiddleware');
router.post('/update-password', authMiddleware, require('../controllers/authController').updatePassword);

module.exports = router;
