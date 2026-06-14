# Bank Statement PDF to CSV Converter

Convert bank statement PDFs into clean transaction CSVs, with automatic OCR fallback for scanned documents.

## Installation

```bash
npm install
```

## Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

| Variable | Default | Description |
|----------|---------|-------------|
| PORT     | 3000    | Server port |

## Running Locally

```bash
npm start
```

App runs at `http://localhost:3000`.

## Usage

1. Open the app in a browser.
2. Click **Select PDF** and choose a bank statement PDF (max 20MB).
3. Click **Convert**.
4. The app will:
   - Upload the PDF
   - Extract text (pdf-parse, falling back to OCR if text < 100 chars)
   - Clean the statement (remove headers, disclaimers, page numbers)
   - Detect and parse transactions
   - Generate a CSV
5. Once "Ready for Download" appears, click **Download CSV**.

## Workflow

```
Upload PDF → Extract Text → OCR (if needed) → Clean Statement
→ Detect Transactions → Parse Transactions → Generate CSV → Download CSV
```

## CSV Output Columns

| Date | Particulars | Deposit | Withdrawal | Balance |
|------|-------------|---------|------------|---------|

Note: Cheque numbers are appended to the end of Particulars, not stored separately.

## Manual Testing Checklist

- [ ] Upload a valid text-based PDF → pdf-parse extraction succeeds
- [ ] Upload a scanned/image PDF → OCR fallback triggers automatically
- [ ] Upload a non-PDF file → rejected with "Only PDF files are allowed"
- [ ] Upload an empty (0 byte) file → rejected with "Uploaded file is empty"
- [ ] Upload a corrupted PDF → handled gracefully, OCR attempted, error if both fail
- [ ] Upload a multi-page PDF → all pages processed in order
- [ ] Statement with 1000+ transactions → all processed, preview shows first 50
- [ ] Statement with no detectable transactions → "No transactions found" message
- [ ] CSV download → file downloads with correct columns and UTF-8 encoding
- [ ] Buttons disabled during processing, re-enabled after completion
- [ ] Temporary OCR image files removed after processing

## Sample API Test Cases

**Health check**
```bash
curl http://localhost:3000/health
# {"status":"ok"}
```

**Upload**
```bash
curl -F "pdf=@statement.pdf" http://localhost:3000/upload
# {"success":true,"filename":"1718000000-statement.pdf"}
```

**Extract text**
```bash
curl -X POST http://localhost:3000/extract-text \
  -H "Content-Type: application/json" \
  -d '{"filename":"1718000000-statement.pdf"}'
```

**Generate CSV**
```bash
curl -X POST http://localhost:3000/generate-csv \
  -H "Content-Type: application/json" \
  -d '{"transactions":[{"date":"07-06-2026","particulars":"UPI/DR/123","deposit":"","withdrawal":"120.00","balance":"569.71"}]}'
```

**Download**
```bash
curl -O http://localhost:3000/download/statement_converted.csv
```

## Troubleshooting

**"Only PDF files are allowed"**
The uploaded file's MIME type is not `application/pdf`. Ensure the file extension and content are correct.

**"Unable to extract PDF text"**
Both pdf-parse and OCR failed. The PDF may be corrupted or contain unsupported image formats.

**OCR is slow**
OCR runs page-by-page using Tesseract.js and can take several seconds per page on large multi-page scans.

**"No transactions found"**
The cleaned statement text didn't match the expected date-line pattern (`DD-MM-YYYY` or `DD/MM/YYYY`). Statement format may differ from supported layouts.

**Download fails / 404**
Ensure `/generate-csv` completed successfully first; the CSV is generated fresh each time and stored in `exports/`.

**Canvas/pdfjs-dist install errors**
The `canvas` package requires native build tools. On Linux, install `build-essential`, `libcairo2-dev`, `libpango1.0-dev`, `libjpeg-dev`, `libgif-dev`, `librsvg2-dev`.
