import React from 'react';
import { Link } from 'react-router-dom';

export default function Header() {
  return (
    <div className="va-header">
      <div className="va-header-inner">
        <Link to="/" className="va-brand">VISION AI</Link>
        <nav className="va-nav">
          <Link to="/features" className="va-nav-link">Features</Link>
          <a href="#faq" className="va-nav-link">FAQ</a>
          <a href="#pricing" className="va-nav-link">Pricing</a>
        </nav>
      </div>
    </div>
  );
}


