const mongoose = require('mongoose');

const backupLogSchema = new mongoose.Schema({
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  timestamp: { type: Date, default: Date.now },
  filePath: { type: String }
});

module.exports = mongoose.model('BackupLog', backupLogSchema);
