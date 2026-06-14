const path = require('path');

function isSafeFilename(filename) {
  if (typeof filename !== 'string' || filename.length === 0) return false;
  if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) return false;
  return true;
}

function getUploadPath(uploadDir, filename) {
  return path.join(uploadDir, filename);
}

module.exports = { isSafeFilename, getUploadPath };
