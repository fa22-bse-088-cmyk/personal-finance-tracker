const Category = require('../models/Category');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const Report = require('../models/Report');
const mongoose = require('mongoose');

/**
 * Categories
 */
const createCategory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { name, type } = req.body;
    if (!name || !type) return res.status(400).json({ message: 'name and type required' });
    const category = await Category.create({ userId, name, type });
    res.status(201).json({ category });
  } catch (err) {
    next(err);
  }
};

const getCategories = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const categories = await Category.find({ userId });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const cat = await Category.findOneAndUpdate(
      { _id: req.params.id, userId },
      req.body,
      { new: true }
    );
    if (!cat) return res.status(404).json({ message: 'Category not found' });
    res.json({ category: cat });
  } catch (err) {
    next(err);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const cat = await Category.findOneAndDelete({ _id: req.params.id, userId });
    if (!cat) return res.status(404).json({ message: 'Category not found' });
    res.json({ message: 'Category deleted' });
  } catch (err) {
    next(err);
  }
};

/**
 * Transactions
 */
const createTransaction = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { categoryId, type, amount, description, date } = req.body;
    if (!categoryId || !type || amount == null) return res.status(400).json({ message: 'categoryId, type and amount required' });

    // basic validation: ensure category belongs to user
    const category = await Category.findOne({ _id: categoryId, userId });
    if (!category) return res.status(400).json({ message: 'Invalid category' });

    // Validate Expense vs Balance
    if (type === 'expense') {
      const transactions = await Transaction.find({ userId });
      const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
      const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
      const currentBalance = totalIncome - totalExpense;

      if (amount > currentBalance) {
        return res.status(400).json({ message: `Insufficient balance. Available: ${currentBalance}` });
      }
    }

    const tx = await Transaction.create({ userId, categoryId, type, amount, description, date });
    res.status(201).json({ transaction: tx });
  } catch (err) {
    next(err);
  }
};

const getTransactions = async (req, res, next) => {
  try {
    const userId = req.user.id;
    // optional filters: startDate, endDate, categoryId, type
    const { startDate, endDate, categoryId, type } = req.query;
    const filter = { userId };
    if (categoryId) filter.categoryId = categoryId;
    if (type) filter.type = type;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    const txs = await Transaction.find(filter).sort({ date: -1 }).populate('categoryId'); // Populated for UI

    // UI expects array or { transactions: [] }
    res.json({ transactions: txs });
  } catch (err) {
    next(err);
  }
};

const updateTransaction = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { amount, type } = req.body;

    // Check if update allows it
    if (amount != null || type) {
      const txToUpdate = await Transaction.findOne({ _id: req.params.id, userId });
      if (!txToUpdate) return res.status(404).json({ message: 'Transaction not found' });

      // If changing to expense or increasing expense amount
      const newType = type || txToUpdate.type;
      const newAmount = amount != null ? amount : txToUpdate.amount;

      // Calculate potential new balance
      const transactions = await Transaction.find({ userId });

      // Exclude the current transaction from calculation
      const otherTxs = transactions.filter(t => t._id.toString() !== req.params.id);

      const totalIncome = otherTxs.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
      const totalExpense = otherTxs.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);

      let projectedBalance = 0;
      if (newType === 'income') {
        projectedBalance = (totalIncome + newAmount) - totalExpense;
      } else {
        projectedBalance = totalIncome - (totalExpense + newAmount);
      }

      if (projectedBalance < 0) {
        return res.status(400).json({ message: `Insufficient funds for this update. New balance would be: ${projectedBalance}` });
      }
    }

    const tx = await Transaction.findOneAndUpdate({ _id: req.params.id, userId }, req.body, { new: true });
    if (!tx) return res.status(404).json({ message: 'Transaction not found' });
    res.json({ transaction: tx });
  } catch (err) {
    next(err);
  }
};

const deleteTransaction = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const txToDelete = await Transaction.findOne({ _id: req.params.id, userId });
    if (!txToDelete) return res.status(404).json({ message: 'Transaction not found' });

    // Validate if deleting this causes negative balance
    if (txToDelete.type === 'income') {
      const transactions = await Transaction.find({ userId });
      // Removing this income
      const totalIncome = transactions.filter(t => t.type === 'income' && t._id.toString() !== req.params.id).reduce((acc, t) => acc + t.amount, 0);
      const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);

      if (totalIncome - totalExpense < 0) {
        return res.status(400).json({ message: `Cannot delete income. Balance would become negative (${totalIncome - totalExpense}).` });
      }
    }

    await Transaction.deleteOne({ _id: req.params.id });
    res.json({ message: 'Transaction deleted' });
  } catch (err) {
    next(err);
  }
};

/**
 * Budgets
 */
const createBudget = async (req, res, next) => {
  try {
    const userId = req.user.id;
    let { categoryId, amount, limitAmount, month, year } = req.body;

    // Support both fields for robust handling (in case of frontend/backend mismatch during dev)
    const finalAmount = amount !== undefined ? amount : limitAmount;

    if (!categoryId || finalAmount == null) {
      return res.status(400).json({
        message: 'categoryId and amount required',
        received: req.body // Debug info back to client
      });
    }

    const category = await Category.findOne({ _id: categoryId, userId });
    if (!category) return res.status(400).json({ message: 'Invalid category' });

    // Ensure we save 'amount' to DB as per schema
    const budget = await Budget.create({
      userId,
      categoryId,
      amount: finalAmount,
      month,
      year
    });
    res.status(201).json({ budget });
  } catch (err) {
    next(err);
  }
};

const getBudgets = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const budgets = await Budget.find({ userId }).populate('categoryId');
    res.json({ budgets });
  } catch (err) {
    next(err);
  }
};

/**
 * Reports
 */
const generateSummary = async (req, res, next) => {
  try {
    const userId = req.user.id;
    // accept query param period: daily, weekly, monthly (default monthly)
    const period = req.query.period || 'monthly';

    // Aggregate totals
    const agg = await Transaction.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
      {
        $lookup: {
          from: 'categories',
          localField: 'categoryId',
          foreignField: '_id',
          as: 'category'
        }
      },
      { $unwind: '$category' },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' }
        }
      }
    ]);

    let incomeTotal = 0;
    let expenseTotal = 0;
    for (const a of agg) {
      if (a._id === 'income') incomeTotal = a.total;
      if (a._id === 'expense') expenseTotal = a.total;
    }

    // byCategory breakdown
    const byCatAgg = await Transaction.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
      {
        $lookup: {
          from: 'categories',
          localField: 'categoryId',
          foreignField: '_id',
          as: 'category'
        }
      },
      { $unwind: '$category' },
      {
        $group: {
          _id: '$category.name',
          total: { $sum: '$amount' }
        }
      }
    ]);

    const byCategory = {};
    byCatAgg.forEach((b) => { byCategory[b._id] = b.total; });

    const summary = {
      incomeTotal,
      expenseTotal,
      savings: incomeTotal - expenseTotal,
      byCategory
    };

    // save report doc if needed, or just return summary
    // const report = await Report.create({ userId, period, summary });

    res.json(summary); // Returning direct summary matches frontend expectation
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory,
  createTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction,
  createBudget,
  getBudgets,
  generateSummary
};
