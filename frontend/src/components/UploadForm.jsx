import React, { useState, useRef } from 'react';
import axios from 'axios';

const UploadForm = () => {
  const [file, setFile] = useState(null);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError('');
    }
  };

  const handleDropZoneClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      setFile(droppedFile);
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file to upload.');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('subject', subject);

    try {
      const res = await axios.post('http://localhost:5000/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMessage(`Upload successful! Note ID: ${res.data.noteId}`);
      setError('');
      setFile(null);
      setSubject('');
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred during upload.');
      setMessage('');
    } finally {
      setUploading(false);
    }
  };

  const getFileIcon = (filename) => {
    if (!filename) return '📄';
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf': return '📕';
      case 'docx': return '📘';
      case 'txt': return '📝';
      case 'png': case 'jpg': case 'jpeg': return '🖼️';
      default: return '📄';
    }
  };

  return (
    <div className="upload-container animate-in">
      <div className="upload-card">
        <div className="upload-header">
          <div className="upload-icon">☁️</div>
          <h2 className="upload-title">Upload a Note</h2>
          <p className="upload-subtitle">
            Upload your documents and let AI help you study
          </p>
        </div>

        <form onSubmit={handleSubmit} className="upload-form">
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            className="file-input-hidden"
            accept=".pdf,.docx,.txt,.png,.jpg,.jpeg"
          />

          <div
            className={`drop-zone ${file ? 'has-file' : ''}`}
            onClick={handleDropZoneClick}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            <span className="drop-zone-icon">
              {file ? getFileIcon(file.name) : '📂'}
            </span>
            {file ? (
              <div className="drop-zone-filename">{file.name}</div>
            ) : (
              <>
                <p className="drop-zone-text">
                  <strong>Click to browse</strong> or drag & drop your file
                </p>
                <p className="drop-zone-formats">
                  PDF, DOCX, TXT, PNG, JPG — up to 16MB
                </p>
              </>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="subject-input" className="form-label">
              Subject
            </label>
            <input
              id="subject-input"
              type="text"
              placeholder="e.g., Chemistry, Physics, Biology..."
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="form-input"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full btn-lg"
            disabled={uploading}
          >
            {uploading ? (
              <>
                <span className="loading-spinner" style={{ width: 18, height: 18, borderWidth: 2 }}></span>
                Uploading...
              </>
            ) : (
              <>⬆ Upload Note</>
            )}
          </button>
        </form>

        {message && (
          <div className="alert alert-success" style={{ marginTop: '1.5rem' }}>
            ✅ {message}
          </div>
        )}
        {error && (
          <div className="alert alert-error" style={{ marginTop: '1.5rem' }}>
            ⚠️ {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadForm;
