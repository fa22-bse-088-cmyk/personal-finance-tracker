require('dotenv').config();
const express = require('express');
const cors = require('cors');

const morgan = require('morgan');
const fs = require('fs');
const path = require('path');

const connectDB = require('./config/db');
const { seedAdminIfNeeded } = require('./seed/seedAdmin');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const userRoutes = require('./routes/userRoutes');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

// Connect DB
connectDB();

// ensure backups dir exists
const backupDir = process.env.BACKUP_DIR || './backups';
if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

// Middlewares
app.use(cors()); // Allow all origins for development
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Routes (all prefixed with /pft)
app.use('/pft/auth', authRoutes);
app.use('/pft/admin', adminRoutes);
app.use('/pft/user', userRoutes);

// health check
app.get('/pft/health', (req, res) => res.json({ status: 'ok' }));

// error handler
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  console.log(`PFT API running on port ${PORT}`);
  // seed admin
  try {
    await seedAdminIfNeeded();
    console.log('Seed check finished');
  } catch (err) {
    console.error('Seed error:', err);
  }
});
