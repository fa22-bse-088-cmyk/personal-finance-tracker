const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { roleMiddleware } = require('../middleware/roleMiddleware');

// all admin routes protected
router.use(authMiddleware);
router.use(roleMiddleware('admin'));

// POST /pft/admin/register-user
router.post('/register-user', adminController.registerUser);

// GET /pft/admin/users
router.get('/users', adminController.getAllUsers);

// GET /pft/admin/users/:id
router.get('/users/:id', adminController.getUserById);

// PUT /pft/admin/users/:id
router.put('/users/:id', adminController.updateUser);

// DELETE /pft/admin/users/:id
router.delete('/users/:id', adminController.deleteUser);

// GET /pft/admin/backup
router.get('/backup', adminController.triggerBackup);

module.exports = router;
