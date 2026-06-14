const { DATE_LINE_PATTERN, isLikelyNonTransactionLine } = require('../utils/transactionFilters');

function detectTransactions(cleanedText) {
  if (typeof cleanedText !== 'string' || cleanedText.trim().length === 0) {
    throw new Error('EMPTY_CLEANED_TEXT');
  }

  const lines = cleanedText.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);

  const blocks = [];
  let currentBlock = null;

  for (const line of lines) {
    if (DATE_LINE_PATTERN.test(line)) {
      if (currentBlock) {
        blocks.push(currentBlock);
      }
      currentBlock = [line];
    } else {
      if (!currentBlock) {
        continue;
      }
      if (isLikelyNonTransactionLine(line)) {
        continue;
      }
      currentBlock.push(line);
    }
  }

  if (currentBlock) {
    blocks.push(currentBlock);
  }

  return blocks.map((blockLines) => ({
    rawTransaction: blockLines.join('\n')
  }));
}

module.exports = { detectTransactions };
