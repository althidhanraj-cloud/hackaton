import React from 'react';
import {
  ShieldCheck,
  Users,
  Stethoscope,
  GraduationCap,
  Mic,
  FileText,
  WifiOff,
  MapPin,
  ArrowRight,
  BookOpen
} from 'lucide-react';

export default function Home({ setActivePage, theme }) {
  const greetingMap = {
    morning: 'Good Morning! Wishing your village a healthy start today.',
    afternoon: 'Good Afternoon! Stay hydrated and check your daily vitals.',
    sunset: 'Good Evening! Time for gentle walking and evening medication.',
    night: 'Good Night! 24/7 emergency SOS and care monitoring remain active.'
  };

  return (
    <div className="container">
      {/* Hero Section */}
      <section style={{ textAlign: 'center', padding: '2.5rem 1rem 3.5rem' }}>
        <span className="badge" style={{ marginBottom: '1rem' }}>
          ● {greetingMap[theme]}
        </span>
        <h1
          style={{
            fontSize: 'clamp(2.2rem, 5vw, 3.6rem)',
            fontWeight: 800,
            lineHeight: 1.12,
            marginBottom: '1rem',
            letterSpacing: '-0.03em'
          }}
        >
          Your Health. <span style={{ color: 'var(--accent)' }}>Our Intelligence.</span>
        </h1>
        <p
          style={{
            maxWidth: '720px',
            margin: '0 auto 2rem',
            fontSize: '1.1rem',
            lineHeight: 1.6,
            color: 'var(--text-secondary)'
          }}
        >
          AAROGYA AI is a multilingual, voice-first 24/7 healthcare and medical-learning ecosystem
          connecting rural families, elderly citizens, ASHA workers, medical students, and
          qualified doctors—online or offline.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <button className="btn-primary" onClick={() => setActivePage('dashboard')}>
            Open Patient & Elderly Care <ArrowRight size={18} />
          </button>
          <button className="btn-outline" onClick={() => setActivePage('assistant')}>
            Explore AI Clinical Tools
          </button>
        </div>
      </section>

      {/* Three Audience Entry Points */}
      <section style={{ marginBottom: '3.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1.2rem' }}>
          Three Audience Experiences
        </h2>
        <div className="grid-3">
          <div className="glass-card" onClick={() => setActivePage('dashboard')} style={{ cursor: 'pointer' }}>
            <div className="badge" style={{ marginBottom: '0.8rem' }}>
              <Users size={15} /> General Public & Elderly
            </div>
            <h3 style={{ marginBottom: '0.5rem' }}>24/7 Daily Wellness & Voice Care</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem', lineHeight: 1.55 }}>
              Daily check-ins in Telugu, Hindi & English, tablet reminders, village diet plans,
              and one-tap 108 emergency family alerts.
            </p>
          </div>

          <div className="glass-card" onClick={() => setActivePage('doctor')} style={{ cursor: 'pointer' }}>
            <div className="badge" style={{ marginBottom: '0.8rem' }}>
              <Stethoscope size={15} /> Qualified Doctors & ASHA
            </div>
            <h3 style={{ marginBottom: '0.5rem' }}>Offline Vitals & Tele-Approval</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem', lineHeight: 1.55 }}>
              Sync offline village BP/Sugar/SpO₂ logs, review pre-summarized patient trends, and
              approve medical student case notes.
            </p>
          </div>

          <div className="glass-card" onClick={() => setActivePage('doctor')} style={{ cursor: 'pointer' }}>
            <div className="badge" style={{ marginBottom: '0.8rem' }}>
              <GraduationCap size={15} /> Supervised Medical Students
            </div>
            <h3 style={{ marginBottom: '0.5rem' }}>Guided Clinical Case Learning</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem', lineHeight: 1.55 }}>
              Analyze anonymized rural cases and draft educational observations under strict
              MBBS/PHC doctor verification.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Capabilities */}
      <section style={{ marginBottom: '3.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1.2rem' }}>
          Core Rural Healthcare Innovations
        </h2>
        <div className="grid-3">
          <div className="glass-card">
            <Mic color="var(--accent)" size={26} style={{ marginBottom: '0.6rem' }} />
            <h4>Multilingual Voice Assistant</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.4rem' }}>
              Speak naturally in Telugu, Hindi, or English for symptom guidance and red-flag triage.
            </p>
          </div>
          <div className="glass-card">
            <FileText color="var(--accent)" size={26} style={{ marginBottom: '0.6rem' }} />
            <h4>Report & X-Ray Simplifier</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.4rem' }}>
              Translates complex lab jargon into simple audio explanations with doctor questions.
            </p>
          </div>
          <div className="glass-card">
            <WifiOff color="var(--accent)" size={26} style={{ marginBottom: '0.6rem' }} />
            <h4>Offline-First ASHA Sync</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.4rem' }}>
              Records vitals without internet in remote villages and auto-syncs when signal returns.
            </p>
          </div>
          <div className="glass-card">
            <MapPin color="var(--accent)" size={26} style={{ marginBottom: '0.6rem' }} />
            <h4>Village Health & PHC Map</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.4rem' }}>
              Locate nearest Primary Health Centres, Jan Aushadhi pharmacies, and ambulance routes.
            </p>
          </div>
          <div className="glass-card">
            <BookOpen color="var(--accent)" size={26} style={{ marginBottom: '0.6rem' }} />
            <h4>Evidence Knowledge Library</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.4rem' }}>
              Preventive care guides, maternal health checklists, and local Ragi/Moringa nutrition.
            </p>
          </div>
          <div className="glass-card">
            <ShieldCheck color="var(--accent)" size={26} style={{ marginBottom: '0.6rem' }} />
            <h4>Ethical & Safety Guardrails</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.4rem' }}>
              Strictly educational AI; zero autonomous prescriptions; doctor-verified clinical flow.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          borderTop: '1px solid var(--surface-border)',
          paddingTop: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          color: 'var(--text-secondary)',
          fontSize: '0.85rem'
        }}
      >
        <div>
          <strong>AAROGYA AI</strong> — Care Today, Healthier Tomorrow.
        </div>
        <div>Primary Language: English · Multilingual Support: Telugu & Hindi</div>
      </footer>
    </div>
  );
}