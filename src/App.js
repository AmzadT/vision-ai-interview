import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import React from 'react';
import Interview from './components/Interview';
import Header from './components/Header';
import Home from './components/Home';
import Features from './components/Features';


// Interview component is now moved into components/Interview.jsx

export default function App() {
  const [showNameModal, setShowNameModal] = React.useState(false);
  const [candidateName, setCandidateName] = React.useState('');
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<Home onStart={() => setShowNameModal(true)} />} />
        <Route path="/features" element={<Features />} />
        <Route path="/interview" element={<Interview name={candidateName} />} />
      </Routes>
      {showNameModal && (
        <div className="va-modal" role="dialog" aria-modal="true">
          <div className="va-modal-card">
            <h3 className="va-modal-title">Let’s get started</h3>
            <p className="va-modal-sub">Enter your name to begin the interview.</p>
            <input  style={{width: '90%'}} className="va-input" placeholder="Your name" value={candidateName} onChange={(e)=>setCandidateName(e.target.value)} />
              <div className="va-modal-actions">
              <button className="va-cta va-circle" disabled={!candidateName.trim()} onClick={()=>{ if(!candidateName.trim()) return; setShowNameModal(false); window.history.pushState({}, '', '/interview'); window.dispatchEvent(new PopStateEvent('popstate')); }}>Start</button>
              <button className="va-ctrl danger" onClick={()=>{ setShowNameModal(false); if (window.location.pathname !== '/') { window.history.pushState({}, '', '/'); window.dispatchEvent(new PopStateEvent('popstate')); } }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </BrowserRouter>
  );
}
