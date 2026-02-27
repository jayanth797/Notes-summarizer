// backend/controllers/notesController.js
const Note = require('../models/Note');
const path = require('path');
const { extractTextFromFile } = require('../utils/fileUtils');

// Controller function to get all notes, optionally filtered by subject
exports.getNotes = async (req, res) => {
  try {
    const { subject } = req.query;
    let query = {};
    if (subject) {
      query.subject = subject;
    }

    const notes = await Note.find(query);
    res.status(200).json(notes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve notes.' });
  }
};

// Controller function to get a single note by ID
exports.getNoteById = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ error: 'Note not found.' });
    }
    res.status(200).json(note);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve note.' });
  }
};

// Controller function to extract text content from a note's file
exports.extractNoteContent = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ error: 'Note not found.' });
    }

    // If content already exists, return it
    if (note.content && note.content.trim().length > 0) {
      return res.status(200).json({
        content: note.content,
        alreadyExtracted: true,
      });
    }

    // Extract text from the file
    const fileExt = path.extname(note.filepath).toLowerCase();
    const extractedContent = await extractTextFromFile(note.filepath, fileExt);

    // Update the note with extracted content
    note.content = extractedContent;
    await note.save();

    res.status(200).json({
      content: extractedContent,
      alreadyExtracted: false,
    });
  } catch (error) {
    console.error('Text extraction error:', error);
    res.status(500).json({ error: 'Failed to extract text from file.' });
  }
};
