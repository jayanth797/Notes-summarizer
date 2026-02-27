import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import Modal from 'react-modal';

Modal.setAppElement('#root');

const NoteView = () => {
  const { noteId } = useParams();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [extracting, setExtracting] = useState(false);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalContent, setModalContent] = useState('');
  const [llmLoading, setLlmLoading] = useState(false);
  const [llmProgress, setLlmProgress] = useState('');

  useEffect(() => {
    const fetchNote = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/notes/${noteId}`);
        const fetchedNote = response.data;
        setNote(fetchedNote);

        // Auto-extract text if content is empty
        if (!fetchedNote.content || fetchedNote.content.trim() === '') {
          setExtracting(true);
          try {
            const extractRes = await axios.post(`http://localhost:5000/api/notes/${noteId}/extract`);
            setNote(prev => ({ ...prev, content: extractRes.data.content }));
          } catch (extractErr) {
            console.error('Text extraction failed:', extractErr);
          } finally {
            setExtracting(false);
          }
        }
      } catch (err) {
        setError('Failed to fetch note.');
      } finally {
        setLoading(false);
      }
    };
    fetchNote();
  }, [noteId]);

  const handleSummarize = async () => {
    setLlmLoading(true);
    setModalIsOpen(true);
    setModalTitle('✨ AI Summary');
    setModalContent('');
    setLlmProgress('Sending note to AI...');

    const progressMessages = [
      'Analyzing the document...',
      'AI is reading your notes...',
      'Generating a concise summary...',
      'Almost there...',
    ];
    let msgIndex = 0;
    const progressInterval = setInterval(() => {
      msgIndex = (msgIndex + 1) % progressMessages.length;
      setLlmProgress(progressMessages[msgIndex]);
    }, 8000);

    try {
      const response = await axios.post(
        `http://localhost:5000/api/notes/${noteId}/summarize`,
        {},
        { timeout: 300000 } // 5 minute timeout for LLM
      );
      setModalContent(response.data.summary);
    } catch (err) {
      if (err.code === 'ECONNABORTED') {
        setModalContent('The AI took too long to respond. Please try again.');
      } else {
        setModalContent(`Error: ${err.response?.data?.error || err.message}`);
      }
    } finally {
      clearInterval(progressInterval);
      setLlmLoading(false);
    }
  };

  const handleQuestions = async () => {
    setLlmLoading(true);
    setModalIsOpen(true);
    setModalTitle('🧠 Generated Questions');
    setModalContent('');
    setLlmProgress('Sending note to AI...');

    const progressMessages = [
      'AI is reading the content...',
      'Crafting thoughtful questions...',
      'Generating answers & explanations...',
      'Formatting the results...',
    ];
    let msgIndex = 0;
    const progressInterval = setInterval(() => {
      msgIndex = (msgIndex + 1) % progressMessages.length;
      setLlmProgress(progressMessages[msgIndex]);
    }, 10000);

    try {
      const response = await axios.post(
        `http://localhost:5000/api/notes/${noteId}/questions`,
        {},
        { timeout: 300000 } // 5 minute timeout for LLM
      );
      const questions = response.data.questions;
      if (questions.error) {
        setModalContent(questions.error);
      } else {
        const formattedQuestions = (
          <div>
            {questions.map((q, index) => (
              <div key={index} className="question-card">
                <div className="question-number">Question {index + 1}</div>
                <div className="question-text">{q.question}</div>
                <div className="question-answer">
                  <strong>Answer: </strong>{q.answer}
                </div>
                {q.explanation && (
                  <div className="question-explanation">{q.explanation}</div>
                )}
              </div>
            ))}
          </div>
        );
        setModalContent(formattedQuestions);
      }
    } catch (err) {
      if (err.code === 'ECONNABORTED') {
        setModalContent('The AI took too long to respond. Please try again.');
      } else {
        setModalContent(`Error: ${err.response?.data?.error || err.message}`);
      }
    } finally {
      clearInterval(progressInterval);
      setLlmLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p className="loading-text">Loading note...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <p className="error-text">⚠️ {error}</p>
      </div>
    );
  }

  if (!note) {
    return (
      <div className="empty-state">
        <span className="empty-state-icon">🔍</span>
        <h3 className="empty-state-title">Note not found</h3>
        <p className="empty-state-text">This note may have been deleted.</p>
      </div>
    );
  }

  return (
    <div className="note-view-container animate-in">
      <Link to="/explore" className="back-link">
        ← Back to Explore
      </Link>

      <div className="note-view-card">
        <div className="note-view-header">
          <div className="note-view-title-row">
            <h1 className="note-view-title">{note.filename}</h1>
            <div className="note-view-actions">
              <button
                onClick={handleSummarize}
                className="btn btn-primary"
                disabled={llmLoading}
              >
                ✨ Summarize
              </button>
              <button
                onClick={handleQuestions}
                className="btn btn-success"
                disabled={llmLoading}
              >
                🧠 Questions
              </button>
            </div>
          </div>
          <p className="note-view-subject">
            Subject: <span>{note.subject || 'Uncategorized'}</span>
          </p>
        </div>

        <div className="note-view-body">
          {extracting ? (
            <div className="loading-container" style={{ padding: '2rem' }}>
              <div className="loading-spinner"></div>
              <p className="loading-text">Extracting text from file...</p>
            </div>
          ) : note.content && note.content.trim() ? (
            <div className="note-content-area">{note.content}</div>
          ) : (
            <div className="note-content-placeholder">
              📄 Could not extract text from this file. You can still try the AI features — they will attempt extraction.
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={modalIsOpen}
        onRequestClose={() => !llmLoading && setModalIsOpen(false)}
        contentLabel="LLM Output"
        className="modal-content"
        overlayClassName="modal-overlay"
        shouldCloseOnOverlayClick={!llmLoading}
      >
        <div className="modal-header">
          <h2 className="modal-title">{modalTitle}</h2>
          {!llmLoading && (
            <button
              onClick={() => setModalIsOpen(false)}
              className="modal-close"
              aria-label="Close modal"
            >
              ✕
            </button>
          )}
        </div>
        <div className="modal-body">
          {llmLoading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p className="loading-text">{llmProgress}</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
                This may take 1-3 minutes depending on the document size
              </p>
            </div>
          ) : (
            <div>{modalContent}</div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default NoteView;
