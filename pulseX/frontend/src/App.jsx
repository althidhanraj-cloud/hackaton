import React, { useState, useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import './index.css';
import TopNav from './components/TopNav';
import HomePage from './pages/HomePage';
import CareVitalsPage from './pages/CareVitalsPage';

function detectCircadianTheme() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 16) return 'afternoon';
  if (hour >= 16 && hour < 19) return 'sunset';
  return 'night';
}

export default function App() {
  const [theme, setTheme] = useState(detectCircadianTheme);
  const [activeTab, setActiveTab] = useState('home');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [sosModalOpen, setSosModalOpen] = useState(false);

  useEffect(() => {
    document.title = 'AAROGYA AI — Heal. Learn. Care.';
  }, []);

  useEffect(() => {
    const handlePointerMove = (e) => {
      if (reducedMotion) return;
      document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
      document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);
    };

    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      document.documentElement.style.setProperty('--scroll-progress', `${pct}%`);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [reducedMotion]);

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'user' : 'never'}>
      <div className={`aarogya-root theme-${theme}`}>
        {!reducedMotion && (
          <>
            <div className="scroll-telemetry-track">
              <div className="scroll-telemetry-fill" />
            </div>
            <div className="cursor-spotlight" />
          </>
        )}

        <TopNav
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          theme={theme}
          setTheme={setTheme}
          reducedMotion={reducedMotion}
          setReducedMotion={setReducedMotion}
          onOpenSOS={() => setSosModalOpen(true)}
        />

        {activeTab === 'home' && (
          <HomePage
            setActiveTab={setActiveTab}
            theme={theme}
            reducedMotion={reducedMotion}
          />
        )}

        {activeTab === 'care' && (
          <CareVitalsPage
            reducedMotion={reducedMotion}
            onOpenSOS={() => setSosModalOpen(true)}
          />
        )}

        {activeTab !== 'home' && activeTab !== 'care' && (
          <div className="main-wrapper">
            <div className="bento-card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
              <span
                style={{
                  background: 'var(--accent-soft)',
                  color: 'var(--accent)',
                  padding: '0.35rem 0.85rem',
                  borderRadius: '999px',
                  fontSize: '0.78rem',
                  fontWeight: 700
                }}
              >
                Next Module Ready
              </span>
              <h2 style={{ marginTop: '0.9rem', fontSize: '1.6rem' }}>
                {activeTab === 'ai-suite' && 'AI & Village Tools (Reports, Injury, Diet & PHC Map)'}
                {activeTab === 'clinical' && 'Doctor Approval, Supervised Students & Offline ASHA Sync'}
              </h2>
              <p style={{ color: 'var(--text-muted)', maxWidth: 540, margin: '0.75rem auto 1.5rem', lineHeight: 1.6 }}>
                Care & Vitals is ready next! Tell me once you have this screen running and we will build this screen next.
              </p>
              <button className="btn-pill-primary" onClick={() => setActiveTab('care')}>
                Go to Care & Vitals
              </button>
            </div>
          </div>
        )}

        {sosModalOpen && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.65)',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 100,
              padding: '1rem'
            }}
          >
            <div className="bento-card" style={{ maxWidth: 430, width: '100%', borderColor: '#ef4444' }}>
              <h3 style={{ color: '#ef4444', fontSize: '1.2rem' }}>
                Elderly SOS & 108 Ambulance Alert
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.55, margin: '0.65rem 0 1.25rem' }}>
                Triggers urgent family & PHC alert workflow and provides direct 108 emergency dial access.
              </p>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <a
                  href="tel:108"
                  style={{
                    flex: 1,
                    textAlign: 'center',
                    textDecoration: 'none',
                    background: '#dc2626',
                    color: '#fff',
                    padding: '0.75rem 1rem',
                    borderRadius: '999px',
                    fontWeight: 700
                  }}
                >
                  Call 108 Emergency
                </a>
                <button className="btn-pill-ghost" onClick={() => setSosModalOpen(false)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}