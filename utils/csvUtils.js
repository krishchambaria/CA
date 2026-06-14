function validateTransactions(transactions) {
  if (!Array.isArray(transactions)) {
    throw new Error('INVALID_TRANSACTIONS');
  }

  if (transactions.length === 0) {
    throw new Error('EMPTY_TRANSACTIONS');
  }

  for (const t of transactions) {
    if (typeof t !== 'object' || t === null) {
      throw new Error('INVALID_TRANSACTION_ITEM');
    }
  }
}

function isSafeCsvFilename(filename) {
  if (typeof filename !== 'string' || filename.length === 0) return false;
  if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) return false;
  if (!filename.toLowerCase().endsWith('.csv')) return false;
  return true;
}

module.exports = { validateTransactions, isSafeCsvFilename };
