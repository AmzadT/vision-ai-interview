import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Home({ onStart }) {
  const navigate = useNavigate();
  return (
    <main className="va-main">
      <section className="va-hero">
        <h1 className="va-title">AI-powered Voice Mock Interview Platform</h1>
        <p className="va-subtitle">Train your interview skills with realistic, AI-driven mock interviews</p>
        <button className="va-cta" onClick={() => onStart?.() || navigate('/interview')}>Start Interview</button>
      </section>
    </main>
  );
}


