import React, { useState, useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import './index.css';
import TopNav from './components/TopNav';
import RoleGate from './components/RoleGate';
import HomePage from './pages/HomePage';
import CareVitalsPage from './pages/CareVitalsPage';
import AiVillagePage from './pages/AiVillagePage';
import StudentWorldPage from './pages/StudentWorldPage';
import DoctorWorldPage from './pages/DoctorWorldPage';

const INITIAL_CASES = [
  {
    id: 'CASE-104',
    patientAlias: 'Village Elder · 68F (Ward 4)',
    vitals: 'BP 146/92 mmHg · Sugar 158 mg/dL · SpO₂ 96%',
    studentNote:
      'Observed mild ankle swelling and elevated evening blood pressure over 3 days. Recommended low-salt village meal review and doctor tele-consultation.',
    submittedBy: 'Ananya R. (Final-Year MBBS Student — Educational Only)',
    status: 'Pending Doctor Review',
    doctorRemarks: ''
  },
  {
    id: 'CASE-103',
    patientAlias: 'Adult Male · 42M (Farm Worker)',
    vitals: 'BP 118/76 mmHg · Sugar 104 mg/dL · SpO₂ 98%',
    studentNote:
      'Superficial forearm abrasion cleaned with clean water; verified tetanus immunization status.',
    submittedBy: 'Karthik M. (3rd-Year MBBS Student — Educational Only)',
    status: 'Approved by Dr. Rao (PHC)',
    doctorRemarks: 'Verified. Keep wound clean and dry; follow up if redness develops.'
  }
];

export default function App() {
  const [theme, setTheme] = useState('morning');
  const [role, setRole] = useState('citizen');
  const [activeTab, setActiveTab] = useState('home');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [cases, setCases] = useState(INITIAL_CASES);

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

  const handleRoleChange = (nextRole) => {
    setRole(nextRole);
    if (nextRole === 'student') setActiveTab('student-world');
    else if (nextRole === 'doctor') setActiveTab('doctor-world');
    else setActiveTab('home');
  };

  const handleAddStudentCase = (newCase) => {
    setCases((prev) => [newCase, ...prev]);
  };

  const handleApproveCase = (caseId) => {
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              status: 'Approved by Dr. Rao (PHC)',
              doctorRemarks:
                c.doctorRemarks || 'Clinically reviewed & approved for patient follow-up.'
            }
          : c
      )
    );
  };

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

        <RoleGate role={role} setRole={handleRoleChange} />

        {activeTab === 'home' && role === 'citizen' && (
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

        {activeTab === 'ai-suite' && (
          <AiVillagePage
            reducedMotion={reducedMotion}
            onOpenSOS={() => setSosModalOpen(true)}
          />
        )}

        {(activeTab === 'student-world' || (activeTab === 'home' && role === 'student')) && (
          <StudentWorldPage
            reducedMotion={reducedMotion}
            onSubmitCaseForDoctor={handleAddStudentCase}
          />
        )}

        {(activeTab === 'doctor-world' ||
          activeTab === 'clinical' ||
          (activeTab === 'home' && role === 'doctor')) && (
          <DoctorWorldPage
            reducedMotion={reducedMotion}
            cases={cases}
            onApproveCase={handleApproveCase}
          />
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