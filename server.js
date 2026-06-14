const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { extractTextFromPdf } = require('./services/pdfService');
const { convertPdfToImages } = require('./services/pdfToImageService');
const { runOcrOnImages } = require('./services/ocrService');
const { cleanStatementText } = require('./services/cleaningService');
const { detectTransactions } = require('./services/transactionDetectionService');
const { parseTransactions } = require('./services/transactionParsingService');
const { generateCsv } = require('./services/csvService');
const { isSafeCsvFilename } = require('./utils/csvUtils');
const { isSafeFilename, getUploadPath } = require('./utils/fileUtils');
const { createTempDir, cleanupDir } = require('./utils/tempUtils');

const app = express();
const PORT = process.env.PORT || 3000;

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const exportDir = path.join(__dirname, 'exports');
if (!fs.existsSync(exportDir)) {
  fs.mkdirSync(exportDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_');
    cb(null, `${timestamp}-${safeName}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('INVALID_FILE_TYPE'));
    }
  }
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/upload', (req, res) => {
  upload.single('pdf')(req, res, (err) => {
    if (err) {
      if (err.message === 'INVALID_FILE_TYPE') {
        return res.status(400).json({ success: false, message: 'Only PDF files are allowed' });
      }
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, message: 'File size exceeds 20MB limit' });
      }
      return res.status(400).json({ success: false, message: 'Upload failed' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    if (req.file.size === 0) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, message: 'Uploaded file is empty' });
    }

    res.json({ success: true, filename: req.file.filename });
  });
});

app.post('/extract-text', async (req, res) => {
  const { filename } = req.body;

  if (!isSafeFilename(filename)) {
    return res.status(400).json({ success: false, message: 'Invalid filename' });
  }

  const filePath = getUploadPath(uploadDir, filename);

  let pdfText = '';
  try {
    pdfText = await extractTextFromPdf(filePath);
  } catch (err) {
    if (err.message === 'FILE_NOT_FOUND') {
      return res.status(404).json({ success: false, message: 'File not found' });
    }
    pdfText = '';
  }

  if (pdfText && pdfText.trim().length >= 100) {
    try {
      const cleanedText = cleanStatementText(pdfText);
      const transactionBlocks = detectTransactions(cleanedText);
      const parsedTransactions = parseTransactions(transactionBlocks);
      return res.json({
        success: true,
        text: pdfText,
        cleanedText,
        transactionCount: parsedTransactions.length,
        transactions: parsedTransactions,
        source: 'pdf-parse'
      });
    } catch (err) {
      return res.json({ success: true, text: pdfText, cleanedText: '', transactionCount: 0, transactions: [], source: 'pdf-parse' });
    }
  }

  const tempDir = createTempDir(uploadDir, `ocr-${Date.now()}`);

  try {
    const imagePaths = await convertPdfToImages(filePath, tempDir);
    const ocrText = await runOcrOnImages(imagePaths);

    cleanupDir(tempDir);

    if (!ocrText || ocrText.trim().length === 0) {
      return res.status(500).json({ success: false, message: 'Unable to extract PDF text' });
    }

    let cleanedText = '';
    let parsedTransactions = [];
    try {
      cleanedText = cleanStatementText(ocrText);
      const transactionBlocks = detectTransactions(cleanedText);
      parsedTransactions = parseTransactions(transactionBlocks);
    } catch (err) {
      cleanedText = '';
      parsedTransactions = [];
    }

    return res.json({
      success: true,
      text: ocrText,
      cleanedText,
      transactionCount: parsedTransactions.length,
      transactions: parsedTransactions,
      source: 'ocr'
    });
  } catch (err) {
    cleanupDir(tempDir);
    return res.status(500).json({ success: false, message: 'Unable to extract PDF text' });
  }
});

app.post('/generate-csv', (req, res) => {
  const { transactions } = req.body;

  if (!Array.isArray(transactions) || transactions.length === 0) {
    return res.status(400).json({ success: false, message: 'No transactions to export' });
  }

  try {
    const filename = generateCsv(transactions, exportDir);
    res.json({ success: true, filename });
  } catch (err) {
    if (err.message === 'EMPTY_TRANSACTIONS' || err.message === 'INVALID_TRANSACTIONS' || err.message === 'INVALID_TRANSACTION_ITEM') {
      return res.status(400).json({ success: false, message: 'No valid transactions provided' });
    }
    res.status(500).json({ success: false, message: 'Unable to generate CSV' });
  }
});

app.get('/download/:filename', (req, res) => {
  const { filename } = req.params;

  if (!isSafeCsvFilename(filename)) {
    return res.status(400).json({ success: false, message: 'Invalid filename' });
  }

  const filePath = path.join(exportDir, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ success: false, message: 'File not found' });
  }

  res.download(filePath, filename);
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
