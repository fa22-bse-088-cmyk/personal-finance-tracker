const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const User = require('../models/User');
const BackupLog = require('../models/BackupLog');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const Report = require('../models/Report');

const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'email and password required' });

    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: 'User already exists' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role: role || 'user' });

    res.status(201).json({ message: 'User created', user: { _id: user._id, email: user.email, role: user.role } });
  } catch (err) {
    next(err);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password');
    res.json({ users });
  } catch (err) {
    next(err);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const updates = { ...req.body };
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 10);
    }
    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User updated', user });
  } catch (err) {
    next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    // optional: cascade delete categories/transactions/budgets/reports
    await Category.deleteMany({ userId: user._id });
    await Transaction.deleteMany({ userId: user._id });
    await Budget.deleteMany({ userId: user._id });
    await Report.deleteMany({ userId: user._id });
    res.json({ message: 'User and related data deleted' });
  } catch (err) {
    next(err);
  }
};

const triggerBackup = async (req, res, next) => {
  try {
    const backupDir = process.env.BACKUP_DIR || './backups';
    if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

    // pull collections
    const users = await User.find().select('-password').lean();
    const categories = await Category.find().lean();
    const transactions = await Transaction.find().lean();
    const budgets = await Budget.find().lean();
    const reports = await Report.find().lean();

    const dump = {
      timestamp: new Date(),
      users,
      categories,
      transactions,
      budgets,
      reports
    };

    const filename = `backup-${new Date().toISOString().replace(/[:.]/g, '-')}-${uuidv4()}.json`;
    const filepath = path.join(backupDir, filename);

    fs.writeFileSync(filepath, JSON.stringify(dump, null, 2), 'utf-8');

    // log
    const log = await BackupLog.create({ adminId: req.session.userId, filePath: filepath });

    res.json({ message: 'Backup created', filePath: filepath, logId: log._id });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  registerUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  triggerBackup
};
