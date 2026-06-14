const fs = require('fs');
const path = require('path');
const Papa = require('papaparse');
const { validateTransactions } = require('../utils/csvUtils');

const CSV_COLUMNS = ['Date', 'Particulars', 'Deposit', 'Withdrawal', 'Balance'];

function generateCsv(transactions, exportDir) {
  validateTransactions(transactions);

  const rows = transactions.map((t) => ({
    Date: t.date || '',
    Particulars: t.particulars || '',
    Deposit: t.deposit || '',
    Withdrawal: t.withdrawal || '',
    Balance: t.balance || ''
  }));

  const csvContent = Papa.unparse({
    fields: CSV_COLUMNS,
    data: rows
  });

  if (!fs.existsSync(exportDir)) {
    fs.mkdirSync(exportDir, { recursive: true });
  }

  const filename = 'statement_converted.csv';
  const filePath = path.join(exportDir, filename);

  fs.writeFileSync(filePath, '\uFEFF' + csvContent, { encoding: 'utf8' });

  return filename;
}

module.exports = { generateCsv, CSV_COLUMNS };
