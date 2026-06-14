const NOISE_PATTERNS = [
  /^customer\s*id/i,
  /^name\b/i,
  /^phone\b/i,
  /^mobile\b/i,
  /^address\b/i,
  /^branch\s*code/i,
  /^branch\s*name/i,
  /^branch\s*address/i,
  /^ifsc/i,
  /^opening\s*balance/i,
  /^closing\s*balance/i,
  /^disclaimer/i,
  /beware\s*of\s*phishing/i,
  /^ombudsman/i,
  /^end\s*of\s*statement/i,
  /security\s*warning/i,
  /^statement\s*period/i,
  /^account\s*no/i,
  /^a\/?c\s*no/i,
  /^email\b/i,
  /^nominee\b/i,
  /^cif\s*no/i,
  /^micr/i
];

const PAGE_NUMBER_PATTERN = /^page\s*\d+(\s*(of|\/)\s*\d+)?$/i;

const REPEATED_HEADER_PATTERN = /^date\s+particulars\s+(deposits|withdrawals|debit|credit)/i;

function isEmptyLine(line) {
  return line.length === 0;
}

function isPageNumberLine(line) {
  return PAGE_NUMBER_PATTERN.test(line);
}

function isNoiseLine(line) {
  return NOISE_PATTERNS.some((pattern) => pattern.test(line));
}

function isRepeatedHeaderLine(line) {
  return REPEATED_HEADER_PATTERN.test(line);
}

module.exports = {
  isEmptyLine,
  isPageNumberLine,
  isNoiseLine,
  isRepeatedHeaderLine
};
