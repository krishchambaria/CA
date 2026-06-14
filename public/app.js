const pdfInput = document.getElementById('pdfInput');
const convertBtn = document.getElementById('convertBtn');
const statusMessage = document.getElementById('statusMessage');
const downloadBtn = document.getElementById('downloadBtn');
const loadingIndicator = document.getElementById('loadingIndicator');
const previewSection = document.getElementById('previewSection');
const previewCount = document.getElementById('previewCount');
const previewTableBody = document.getElementById('previewTableBody');

let extractedPdfText = '';
let cleanedStatementText = '';
let detectedTransactions = [];
let generatedCsvFilename = '';
let isProcessing = false;

function setStatus(message, type) {
  statusMessage.textContent = message;
  statusMessage.className = type ? `status ${type}` : 'status';
}

function setLoading(isLoading) {
  loadingIndicator.hidden = !isLoading;
}

function setControlsDisabled(disabled) {
  pdfInput.disabled = disabled;
  convertBtn.disabled = disabled;
  if (disabled) {
    downloadBtn.disabled = true;
  }
}

function resetState() {
  extractedPdfText = '';
  cleanedStatementText = '';
  detectedTransactions = [];
  generatedCsvFilename = '';
  previewSection.hidden = true;
  previewTableBody.innerHTML = '';
  previewCount.textContent = '';
}

convertBtn.addEventListener('click', async () => {
  if (isProcessing) return;

  if (!pdfInput.files.length) {
    setStatus('Please select a PDF file.', 'error');
    return;
  }

  const file = pdfInput.files[0];

  if (file.type !== 'application/pdf') {
    setStatus('Only PDF files are allowed', 'error');
    return;
  }

  resetState();
  isProcessing = true;
  setControlsDisabled(true);
  setLoading(true);

  try {
    const filename = await uploadFile(file);
    if (!filename) return;

    const extraction = await extractTextStep(filename);
    if (!extraction) return;

    if (detectedTransactions.length === 0) {
      setStatus('No transactions found in this statement.', 'error');
      return;
    }

    await generateCsvFile();
  } finally {
    isProcessing = false;
    setControlsDisabled(false);
    setLoading(false);
  }
});

async function uploadFile(file) {
  const formData = new FormData();
  formData.append('pdf', file);

  setStatus('Uploading PDF...');

  try {
    const response = await fetch('/upload', { method: 'POST', body: formData });
    const data = await response.json();

    if (data.success) {
      return data.filename;
    }

    setStatus(data.message || 'Upload failed', 'error');
    return null;
  } catch (err) {
    setStatus('Upload failed. Please try again.', 'error');
    return null;
  }
}

async function extractTextStep(filename) {
  setStatus('Extracting Text...');

  try {
    const response = await fetch('/extract-text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename })
    });

    const data = await response.json();

    if (!data.success) {
      setStatus(data.message || 'Unable to extract PDF text', 'error');
      return null;
    }

    extractedPdfText = data.text;
    cleanedStatementText = data.cleanedText || '';
    detectedTransactions = data.transactions || [];

    if (data.source === 'ocr') {
      setStatus('Running OCR...');
      await delay(300);
    }

    setStatus('Cleaning Statement...');
    await delay(150);

    setStatus('Extracting Transactions...');
    await delay(150);

    renderPreview(detectedTransactions);

    return data;
  } catch (err) {
    setStatus('Unable to extract PDF text', 'error');
    return null;
  }
}

async function generateCsvFile() {
  setStatus('Generating CSV...');

  try {
    const response = await fetch('/generate-csv', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transactions: detectedTransactions })
    });

    const data = await response.json();

    if (data.success) {
      generatedCsvFilename = data.filename;
      downloadBtn.disabled = false;
      setStatus('Ready for Download', 'success');
    } else {
      setStatus(data.message || 'CSV generation failed', 'error');
    }
  } catch (err) {
    setStatus('CSV generation failed.', 'error');
  }
}

function renderPreview(transactions) {
  previewTableBody.innerHTML = '';

  const subset = transactions.slice(0, 50);

  for (const t of subset) {
    const row = document.createElement('tr');

    const dateCell = document.createElement('td');
    dateCell.textContent = t.date || '';

    const particularsCell = document.createElement('td');
    particularsCell.textContent = t.particulars || '';

    const depositCell = document.createElement('td');
    depositCell.textContent = t.deposit || '';

    const withdrawalCell = document.createElement('td');
    withdrawalCell.textContent = t.withdrawal || '';

    const balanceCell = document.createElement('td');
    balanceCell.textContent = t.balance || '';

    row.appendChild(dateCell);
    row.appendChild(particularsCell);
    row.appendChild(depositCell);
    row.appendChild(withdrawalCell);
    row.appendChild(balanceCell);

    previewTableBody.appendChild(row);
  }

  previewCount.textContent = `Showing ${subset.length} of ${transactions.length} transactions`;
  previewSection.hidden = false;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

downloadBtn.addEventListener('click', () => {
  if (!generatedCsvFilename) return;
  window.location.href = `/download/${generatedCsvFilename}`;
});
