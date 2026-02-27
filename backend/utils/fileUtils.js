// backend/utils/fileUtils.js
const fs = require('fs').promises;
const mammoth = require('mammoth');
const Tesseract = require('tesseract.js');
const pdf = require('pdf-parse');

async function extractTextFromPDF(filePath) {
  const dataBuffer = await fs.readFile(filePath);
  const data = await pdf(dataBuffer);
  return data.text;
}

async function extractTextFromDOCX(filePath) {
  const result = await mammoth.extractRawText({ path: filePath });
  return result.value;
}

async function extractTextFromImage(filePath) {
  const { data: { text } } = await Tesseract.recognize(
    filePath,
    'eng', // Language code for English
    { logger: m => console.log(m) } // Optional: log progress
  );
  return text;
}

async function extractTextFromTXT(filePath) {
  return fs.readFile(filePath, 'utf-8');
}

exports.extractTextFromFile = async (filePath, fileExt) => {
  switch (fileExt) {
    case '.pdf':
      return extractTextFromPDF(filePath);
    case '.docx':
      return extractTextFromDOCX(filePath);
    case '.png':
    case '.jpg':
    case '.jpeg':
      return extractTextFromImage(filePath);
    case '.txt':
      return extractTextFromTXT(filePath);
    default:
      return '';
  }
};
