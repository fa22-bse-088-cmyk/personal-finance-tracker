// (Optional) helper functions for backup. Controllers currently write backups inline.
// Keeping file for extension points.

const fs = require('fs');
const path = require('path');

const saveJsonToFile = (data, dir, filename) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const filepath = path.join(dir, filename);
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf-8');
  return filepath;
};

module.exports = { saveJsonToFile };
