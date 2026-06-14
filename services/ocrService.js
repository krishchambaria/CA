const Tesseract = require('tesseract.js');

async function runOcrOnImage(imagePath) {
  const result = await Tesseract.recognize(imagePath, 'eng');
  return result.data.text;
}

async function runOcrOnImages(imagePaths) {
  let combinedText = '';

  for (const imagePath of imagePaths) {
    try {
      const text = await runOcrOnImage(imagePath);
      combinedText += text + '\n';
    } catch (err) {
      combinedText += '';
    }
  }

  return combinedText.trim();
}

module.exports = { runOcrOnImages };
