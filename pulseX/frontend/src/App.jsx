import React, { useState, useEffect } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import Home from './pages/Home';

function getCircadianTheme() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 16) return 'afternoon';
  if (hour >= 16 && hour < 19) return 'sunset';
  return 'night';
}

export default function App() {
  const [theme, setTheme] = useState(getCircadianTheme);
  const [activePage, setActivePage] = useState('home');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);

  useEffect(() => {
    document.title = 'AAROGYA AI — Heal. Learn. Care.';
  }, []);

  return (
    <div className={`app-shell theme-${theme} ${reducedMotion ? 'reduced-motion' : ''}`}>
      {/* Ambient Living Background Orbs */}
      <div className="ambient-orb" style={{ width: 320, height: 320, top: '12%', left: '6%' }} />
      <div className="ambient-orb" style={{ width: 380, height: 380, bottom: '10%', right: '8%' }} />

      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
        theme={theme}
        setTheme={setTheme}
        reducedMotion={reducedMotion}
        setReducedMotion={setReducedMotion}
        onTriggerSOS={() => setSosOpen(true)}
      />

      {/* Screen Router (We will build Dashboard, Assistant & Doctor pages next!) */}
      {activePage === 'home' && <Home setActivePage={setActivePage} theme={theme} />}

      {activePage !== 'home' && (
        <div className="container">
          <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
            <span className="badge" style={{ marginBottom: '0.8rem' }}>
              Phase 3 Module Ready to Build
            </span>
            <h2>
              {activePage === 'dashboard' && 'Patient & Elderly 24/7 Care Dashboard'}
              {activePage === 'assistant' && 'Multilingual Voice & AI Clinical Tools'}
              {activePage === 'doctor' && 'Doctor Approval & Medical Student Portal'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', margin: '0.8rem auto 1.5rem', maxWidth: 540 }}>
              Phase 1 & 2 (Theme Engine + Living Homepage) are live! Tell me when you have this
              running, and I will give you the exact code for this screen next.
            </p>
            <button className="btn-primary" onClick={() => setActivePage('home')}>
              Back to Homepage
            </button>
          </div>
        </div>
      )}

      {/* Emergency 108 & Family SOS Modal */}
      {sosOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '1rem'
          }}
        >
          <div className="glass-card" style={{ maxWidth: 440, width: '100%', borderColor: '#ef4444' }}>
            <h3 style={{ color: '#ef4444', marginBottom: '0.6rem' }}>
              Emergency SOS & 108 Ambulance
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1.2rem' }}>
              Immediate emergency assistance will alert registered family contacts, the nearest
              Primary Health Centre (PHC), and dial 108 Ambulance.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <a
                href="tel:108"
                style={{
                  flex: 1,
                  background: '#dc2626',
                  color: '#fff',
                  textDecoration: 'none',
                  textAlign: 'center',
                  padding: '0.75rem',
                  borderRadius: '12px',
                  fontWeight: 700
                }}
              >
                Call 108 Now
              </a>
              <button className="btn-outline" onClick={() => setSosOpen(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}