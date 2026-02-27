// backend/controllers/llmController.js
const Note = require('../models/Note');
const { summarizeTextLLM, generateQuestionsLLM } = require('../services/llmService');
const { extractTextFromFile } = require('../utils/fileUtils');
const path = require('path');

// Controller to summarize a note
exports.summarizeNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ error: 'Note not found.' });
    }

    let textContent = note.content;
    if (!textContent) {
      const fileExt = path.extname(note.filepath).toLowerCase();
      textContent = await extractTextFromFile(note.filepath, fileExt);
      
      // Update the note with extracted content for future use
      note.content = textContent;
      await note.save();
    }
    
    const summary = await summarizeTextLLM(textContent);
    res.status(200).json({ summary });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate summary.' });
  }
};

// Controller to generate questions for a note
exports.generateQuestions = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ error: 'Note not found.' });
    }

    let textContent = note.content;
    if (!textContent) {
      const fileExt = path.extname(note.filepath).toLowerCase();
      textContent = await extractTextFromFile(note.filepath, fileExt);
      note.content = textContent;
      await note.save();
    }

    const questions = await generateQuestionsLLM(textContent);
    res.status(200).json({ questions });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate questions.' });
  }
};
