const DATE_LINE_PATTERN = /^\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4}$/;

const CHQ_LINE_PATTERN = /^chq:?\s*([0-9]*)$/i;

const AMOUNT_PATTERN = /^[0-9][0-9,]*\.[0-9]{2}$/;

function extractAmounts(lines) {
  const amounts = [];

  for (const line of lines) {
    const matches = line.match(/[0-9][0-9,]*\.[0-9]{2}/g);
    if (matches) {
      for (const m of matches) {
        amounts.push(m.replace(/,/g, ''));
      }
    }
  }

  return amounts;
}

module.exports = { DATE_LINE_PATTERN, CHQ_LINE_PATTERN, AMOUNT_PATTERN, extractAmounts };
