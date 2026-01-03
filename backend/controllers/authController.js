const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET || 'secret_key_123', {
    expiresIn: '1d',
  });
};

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password required' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({ name, email, password });

    // Generate token
    const token = generateToken(user._id, user.role);

    const safeUser = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt
    };

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: safeUser
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    const found = await User.findOne({ email }).select('+password');
    if (!found) return res.status(400).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, found.password);
    if (!match) return res.status(400).json({ message: 'Invalid credentials' });

    // Generate Token
    const token = generateToken(found._id, found.role);

    // return safe user object
    const safeUser = {
      _id: found._id,
      name: found.name,
      email: found.email,
      role: found.role,
      createdAt: found.createdAt
    };

    res.json({ message: 'Login successful', token, role: found.role, user: safeUser });
  } catch (err) {
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    // With JWT, backend usually doesn't need to do anything, 
    // unless we maintain a blocklist. For now, just success.
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
};

const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new password required' });
    }

    const userId = req.user.id;
    const user = await User.findById(userId).select('+password');

    if (!user) return res.status(404).json({ message: 'User not found' });

    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) return res.status(400).json({ message: 'Incorrect current password' });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { login, logout, register, updatePassword };
