const fs = require('fs');
const path = require('path');

function createTempDir(baseDir, name) {
  const dir = path.join(baseDir, name);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

function cleanupDir(dir) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

module.exports = { createTempDir, cleanupDir };
