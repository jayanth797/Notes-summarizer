// backend/controllers/uploadController.js
const Note = require('../models/Note');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { extractTextFromFile } = require('../utils/fileUtils');

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '..', 'uploads');
    // Ensure the directory exists
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const uniqueFilename = `${uuidv4()}${ext}`; // Generate a unique filename
    cb(null, uniqueFilename);
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 1024 * 1024 * 16, // 16 MB file size limit
  },
  fileFilter: (req, file, cb) => {
    // Basic security: check file types
    const allowedExtensions = ['.pdf', '.docx', '.txt', '.png', '.jpg', '.jpeg'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type'), false);
    }
  },
}).single('file'); // 'file' is the field name from the frontend form

// The controller function
exports.uploadFile = (req, res) => {
  upload(req, res, async (err) => {
    if (err instanceof multer.MulterError) {
      // Multer errors (e.g., file too large)
      return res.status(400).json({ error: err.message });
    } else if (err) {
      // Other errors (e.g., unsupported file type)
      return res.status(400).json({ error: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file was uploaded.' });
    }

    try {
      // Extract text content from the uploaded file
      const fileExt = path.extname(req.file.originalname).toLowerCase();
      let extractedContent = '';
      try {
        extractedContent = await extractTextFromFile(req.file.path, fileExt);
        console.log(`Text extracted successfully from ${req.file.originalname} (${extractedContent.length} chars)`);
      } catch (extractError) {
        console.error(`Text extraction failed for ${req.file.originalname}:`, extractError.message);
        // Continue with empty content — text can be extracted later on demand
      }

      const newNote = new Note({
        filename: req.file.originalname,
        filepath: req.file.path,
        content: extractedContent,
        subject: req.body.subject || 'Uncategorized',
      });

      await newNote.save();
      res.status(201).json({
        message: 'File uploaded successfully',
        noteId: newNote._id,
        contentExtracted: extractedContent.length > 0,
      });
    } catch (dbError) {
      // If there's a database error, clean up the uploaded file
      fs.unlinkSync(req.file.path);
      res.status(500).json({ error: 'Failed to save note to the database.' });
    }
  });
};
