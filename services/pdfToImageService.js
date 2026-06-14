const fs = require('fs');
const path = require('path');
const poppler = require('pdf-poppler');

async function convertPdfToImages(filePath, outputDir) {
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const options = {
    format: 'png',
    out_dir: outputDir,
    out_prefix: 'page',
    page: null
  };

  await poppler.convert(filePath, options);

  const files = fs
    .readdirSync(outputDir)
    .filter((f) => f.startsWith('page') && f.toLowerCase().endsWith('.png'))
    .sort((a, b) => {
      const numA = parseInt((a.match(/(\d+)/) || ['0'])[0], 10);
      const numB = parseInt((b.match(/(\d+)/) || ['0'])[0], 10);
      return numA - numB;
    });

  return files.map((f) => path.join(outputDir, f));
}

module.exports = { convertPdfToImages };
