import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import UploadForm from './components/UploadForm';
import Explore from './pages/Explore';
import NoteView from './pages/NoteView';
import './index.css';

function App() {
  const getNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link ${isActive ? 'active' : ''}`;

  return (
    <Router>
      <div className="app-container">
        <header className="app-header">
          <div className="header-inner">
            <NavLink to="/" className="app-logo" style={{ textDecoration: 'none' }}>
              <div className="app-logo-icon">📝</div>
              <span className="app-logo-text">Note Explorer</span>
            </NavLink>
            <nav className="nav-links">
              <NavLink to="/" end className={getNavLinkClass}>
                Upload
              </NavLink>
              <NavLink to="/explore" className={getNavLinkClass}>
                Explore
              </NavLink>
            </nav>
          </div>
        </header>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<UploadForm />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/notes/:noteId" element={<NoteView />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
