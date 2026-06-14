const DATE_LINE_PATTERN = /^\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4}$/;

const NON_TRANSACTION_PATTERNS = [
  /^date\s+particulars/i,
  /^total\b/i,
  /^statement\s*generated/i,
  /^\*+$/,
  /^-+$/
];

function isLikelyNonTransactionLine(line) {
  return NON_TRANSACTION_PATTERNS.some((pattern) => pattern.test(line));
}

module.exports = { DATE_LINE_PATTERN, isLikelyNonTransactionLine };
