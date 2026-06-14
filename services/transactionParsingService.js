const {
  DATE_LINE_PATTERN,
  CHQ_LINE_PATTERN,
  AMOUNT_PATTERN,
  extractAmounts
} = require('../utils/parsingHelpers');

function parseTransaction(rawTransaction) {
  const lines = rawTransaction.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);

  if (lines.length === 0) {
    throw new Error('EMPTY_TRANSACTION');
  }

  const dateMatch = lines[0].match(DATE_LINE_PATTERN);
  const date = dateMatch ? lines[0] : '';

  const particularsLines = [];
  let chqNumber = '';
  const amountLines = [];

  let collectingParticulars = true;

  for (let i = date ? 1 : 0; i < lines.length; i++) {
    const line = lines[i];

    const chqMatch = line.match(CHQ_LINE_PATTERN);
    if (chqMatch) {
      chqNumber = chqMatch[1] ? chqMatch[1].trim() : '';
      collectingParticulars = false;
      continue;
    }

    if (collectingParticulars) {
      if (AMOUNT_PATTERN.test(line) && !/[a-zA-Z]/.test(line)) {
        amountLines.push(line);
        collectingParticulars = false;
        continue;
      }
      particularsLines.push(line);
    } else {
      amountLines.push(line);
    }
  }

  let particulars = particularsLines.join(' ').replace(/\s+/g, ' ').trim();
  if (chqNumber) {
    particulars = particulars ? `${particulars} ${chqNumber}` : chqNumber;
  }

  const amounts = extractAmounts(amountLines);

  const { deposit, withdrawal, balance } = classifyAmounts(amounts, rawTransaction);

  return {
    date,
    particulars,
    deposit,
    withdrawal,
    balance
  };
}

function classifyAmounts(amounts, rawTransaction) {
  let deposit = '';
  let withdrawal = '';
  let balance = '';

  if (amounts.length === 0) {
    return { deposit, withdrawal, balance };
  }

  if (amounts.length === 1) {
    balance = amounts[0];
    return { deposit, withdrawal, balance };
  }

  balance = amounts[amounts.length - 1];
  const transactionAmount = amounts[amounts.length - 2];

  const isCredit = /\bCR\b|credit|deposit/i.test(rawTransaction);
  const isDebit = /\bDR\b|debit|withdraw/i.test(rawTransaction);

  if (isCredit && !isDebit) {
    deposit = transactionAmount;
  } else if (isDebit && !isCredit) {
    withdrawal = transactionAmount;
  } else {
    withdrawal = transactionAmount;
  }

  return { deposit, withdrawal, balance };
}

function parseTransactions(transactionBlocks) {
  const parsed = [];

  for (const block of transactionBlocks) {
    try {
      const result = parseTransaction(block.rawTransaction);
      parsed.push(result);
    } catch (err) {
      continue;
    }
  }

  return parsed;
}

module.exports = { parseTransactions, parseTransaction };
