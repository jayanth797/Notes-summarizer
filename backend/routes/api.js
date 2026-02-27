// backend/routes/api.js
const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/uploadController');
const notesController = require('../controllers/notesController');
const llmController = require('../controllers/llmController');

// Routes to explore and view notes
router.get('/explore', notesController.getNotes);
router.get('/notes/:id', notesController.getNoteById);

// Route to handle file uploads
router.post('/upload', uploadController.uploadFile);

// Route to extract text from a note's file (for notes with empty content)
router.post('/notes/:id/extract', notesController.extractNoteContent);

// LLM-related routes
router.post('/notes/:id/summarize', llmController.summarizeNote);
router.post('/notes/:id/questions', llmController.generateQuestions);

module.exports = router;
