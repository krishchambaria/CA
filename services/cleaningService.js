const {
  isNoiseLine,
  isPageNumberLine,
  isRepeatedHeaderLine,
  isEmptyLine
} = require('../utils/textFilters');

function cleanStatementText(rawText) {
  if (typeof rawText !== 'string' || rawText.trim().length === 0) {
    throw new Error('EMPTY_TEXT');
  }

  const lines = rawText.split(/\r?\n/);
  const cleanedLines = [];
  let headerSeen = false;

  for (let rawLine of lines) {
    const line = rawLine.trim();

    if (isEmptyLine(line)) continue;
    if (isPageNumberLine(line)) continue;
    if (isNoiseLine(line)) continue;

    if (isRepeatedHeaderLine(line)) {
      if (headerSeen) continue;
      headerSeen = true;
    }

    cleanedLines.push(line);
  }

  return cleanedLines.join('\n');
}

module.exports = { cleanStatementText };
