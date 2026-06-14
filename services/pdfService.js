const fs = require('fs');
const pdfParse = require('pdf-parse');

async function extractTextFromPdf(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error('FILE_NOT_FOUND');
  }

  const dataBuffer = fs.readFileSync(filePath);

  let result;
  try {
    result = await pdfParse(dataBuffer);
  } catch (err) {
    throw new Error('PDF_PARSE_FAILED');
  }

  if (!result || typeof result.text !== 'string') {
    throw new Error('PDF_PARSE_FAILED');
  }

  return result.text;
}

module.exports = { extractTextFromPdf };
