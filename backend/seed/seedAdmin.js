const bcrypt = require('bcrypt');
const User = require('../models/User');

const ADMIN_EMAIL = 'admin@pft.com';
const ADMIN_PASSWORD = 'Admin@123';

const seedAdminIfNeeded = async () => {
  try {
    const exists = await User.findOne({ email: ADMIN_EMAIL });
    if (exists) {
      console.log('Admin exists, skipping seed');
      return;
    }
    const hashed = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await User.create({
      name: 'Admin',
      email: ADMIN_EMAIL,
      password: hashed,
      role: 'admin'
    });
    console.log('Default admin created:', ADMIN_EMAIL);
  } catch (err) {
    console.error('Error seeding admin:', err);
    throw err;
  }
};

module.exports = { seedAdminIfNeeded };
