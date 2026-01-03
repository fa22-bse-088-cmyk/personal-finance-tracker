const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authMiddleware } = require('../middleware/authMiddleware');

/**
 * All /pft/user/* routes require login
 */
router.use(authMiddleware);

/**
 * Categories
 */
router.post('/categories', userController.createCategory);
router.get('/categories', userController.getCategories);
router.put('/categories/:id', userController.updateCategory);
router.delete('/categories/:id', userController.deleteCategory);

/**
 * Transactions
 */
router.post('/transactions', userController.createTransaction);
router.get('/transactions', userController.getTransactions);
router.put('/transactions/:id', userController.updateTransaction);
router.delete('/transactions/:id', userController.deleteTransaction);

/**
 * Budgets
 */
router.post('/budgets', userController.createBudget);
router.get('/budgets', userController.getBudgets);

/**
 * Reports
 */
router.get('/reports/summary', userController.generateSummary);

module.exports = router;
