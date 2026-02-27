import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Explore = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/explore');
        setNotes(response.data);
      } catch (err) {
        setError('Failed to fetch notes.');
      } finally {
        setLoading(false);
      }
    };
    fetchNotes();
  }, []);

  const groupNotesBySubject = (notes) => {
    const grouped = {};
    notes.forEach(note => {
      const subject = note.subject || 'Uncategorized';
      if (!grouped[subject]) {
        grouped[subject] = [];
      }
      grouped[subject].push(note);
    });
    return grouped;
  };

  const getFileIcon = (filename) => {
    if (!filename) return { icon: '📄', type: 'txt' };
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf': return { icon: '📕', type: 'pdf' };
      case 'docx': return { icon: '📘', type: 'doc' };
      case 'txt': return { icon: '📝', type: 'txt' };
      case 'png': case 'jpg': case 'jpeg': return { icon: '🖼️', type: 'img' };
      default: return { icon: '📄', type: 'txt' };
    }
  };

  const getSubjectIcon = (subject) => {
    const subjectLower = subject.toLowerCase();
    if (subjectLower.includes('math')) return '🔢';
    if (subjectLower.includes('chem')) return '🧪';
    if (subjectLower.includes('phys')) return '⚛️';
    if (subjectLower.includes('bio')) return '🧬';
    if (subjectLower.includes('hist')) return '📜';
    if (subjectLower.includes('eng') || subjectLower.includes('lit')) return '📖';
    if (subjectLower.includes('comp') || subjectLower.includes('code') || subjectLower.includes('prog')) return '💻';
    return '📚';
  };

  const groupedNotes = groupNotesBySubject(notes);
  const totalNotes = notes.length;
  const totalSubjects = Object.keys(groupedNotes).length;

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p className="loading-text">Loading your notes...</p>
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

  if (totalNotes === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state-icon">📂</span>
        <h3 className="empty-state-title">No notes yet</h3>
        <p className="empty-state-text">
          Upload your first note to get started!
        </p>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '1.5rem', display: 'inline-flex' }}>
          ⬆ Upload a Note
        </Link>
      </div>
    );
  }

  return (
    <div className="explore-container">
      <div className="explore-header animate-in">
        <h1 className="page-title">
          <span className="page-title-gradient">Explore Your Notes</span>
        </h1>
        <p className="page-subtitle">Browse, search, and AI-analyze all your uploaded documents</p>
        <div className="explore-stats">
          <div className="stat-item">
            <span className="stat-value">{totalNotes}</span>
            <span>{totalNotes === 1 ? 'Note' : 'Notes'}</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{totalSubjects}</span>
            <span>{totalSubjects === 1 ? 'Subject' : 'Subjects'}</span>
          </div>
        </div>
      </div>

      {Object.entries(groupedNotes).map(([subject, subjectNotes]) => (
        <div key={subject} className="subject-section animate-in">
          <div className="subject-header">
            <div className="subject-icon">{getSubjectIcon(subject)}</div>
            <h2 className="subject-name">{subject}</h2>
            <span className="subject-count">{subjectNotes.length} {subjectNotes.length === 1 ? 'note' : 'notes'}</span>
          </div>
          <div className="notes-grid">
            {subjectNotes.map((note, index) => {
              const { icon, type } = getFileIcon(note.filename);
              return (
                <Link
                  key={note._id}
                  to={`/notes/${note._id}`}
                  className="note-card animate-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className={`note-card-icon ${type}`}>{icon}</div>
                  <div className="note-card-title">{note.filename}</div>
                  <div className="note-card-meta">
                    🕐 {new Date(note.uploadedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </div>
                  <span className="note-card-arrow">→</span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Explore;
