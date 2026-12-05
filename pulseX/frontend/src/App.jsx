import React, { useState, useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { Bot, Dumbbell, Languages, ChevronDown, LogOut, ShieldCheck } from 'lucide-react';
import './index.css';
import TopNav from './components/TopNav';
import RoleGate from './components/RoleGate';
import AuthOnboardingFlow from './components/AuthOnboardingFlow';
import RoleAiAssistant from './components/RoleAiAssistant';
import IndianLanguagePicker from './components/IndianLanguagePicker';
import { getLanguageByCode } from './data/indianLanguages';
import HomePage from './pages/HomePage';
import CareVitalsPage from './pages/CareVitalsPage';
import AiVillagePage from './pages/AiVillagePage';
import StudentWorldPage from './pages/StudentWorldPage';
import DoctorWorldPage from './pages/DoctorWorldPage';

const SESSION_KEY = 'aarogya_react_session_v1';
const USERS_KEY = 'aarogya_react_users_v1';
const LANG_KEY = 'aarogya_react_lang_v1';

const APP_TEXT = {
  en: {
    exercisesDiet: 'Age Exercises & Diet',
    citizenAi: 'Citizen AI',
    studentAi: 'Study & Doubt AI',
    doctorAi: 'Clinical Co-Pilot AI',
    askCitizenAi: 'Ask Citizen AI',
    logout: 'Log Out',
    sosTitle: 'Elderly SOS & 108 Ambulance Alert',
    sosDesc: 'Triggers urgent family & PHC alert workflow and provides direct 108 emergency dial access.',
    call108: 'Call 108 Emergency',
    close: 'Close'
  },
  te: {
    exercisesDiet: 'వయసు ఆధారిత వ్యాయామం & ఆహారం',
    citizenAi: 'సిటిజన్ AI',
    studentAi: 'స్టడీ & డౌట్ AI',
    doctorAi: 'డాక్టర్ కో-పైలట్ AI',
    askCitizenAi: 'సిటిజన్ AI ని అడగండి',
    logout: 'లాగ్ అవుట్',
    sosTitle: 'అత్యవసర SOS & 108 అంబులెన్స్ అలర్ట్',
    sosDesc: 'కుటుంబ సభ్యులు & PHC కు తక్షణ హెచ్చరిక పంపుతుంది మరియు 108 అత్యవసర కాల్ అందిస్తుంది.',
    call108: '108 అత్యవసర కాల్ చేయండి',
    close: 'మూసివేయి'
  },
  hi: {
    exercisesDiet: 'उम्र आधारित व्यायाम व आहार',
    citizenAi: 'सिटीज़न AI',
    studentAi: 'स्टडी और डाउट AI',
    doctorAi: 'डॉक्टर को-पायलट AI',
    askCitizenAi: 'सिटीज़न AI से पूछें',
    logout: 'लॉग आउट',
    sosTitle: 'आपातकालीन SOS और 108 एम्बुलेंस अलर्ट',
    sosDesc: 'परिवार और PHC को तुरंत अलर्ट भेजता है और सीधे 108 पर कॉल करने की सुविधा देता है।',
    call108: '108 आपातकालीन कॉल करें',
    close: 'बंद करें'
  }
};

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

function loadSavedSessionUser() {
  try {
    const email = localStorage.getItem(SESSION_KEY);
    if (!email) return null;
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    return users.find((u) => u.email === email) || null;
  } catch {
    return null;
  }
}

export default function App() {
  const [theme, setTheme] = useState('morning');
  const [language, setLanguage] = useState(() => {
    const savedUser = loadSavedSessionUser();
    return localStorage.getItem(LANG_KEY) || savedUser?.profile?.language || 'en';
  });
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => loadSavedSessionUser());
  const [role, setRole] = useState(() => loadSavedSessionUser()?.role || 'citizen');
  const [activeTab, setActiveTab] = useState(() => {
    const saved = loadSavedSessionUser();
    if (saved?.role === 'student') return 'student-world';
    if (saved?.role === 'doctor') return 'doctor-world';
    return 'home';
  });
  const [reducedMotion, setReducedMotion] = useState(false);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [assistantMode, setAssistantMode] = useState(null);
  const [cases, setCases] = useState(INITIAL_CASES);

  const t = APP_TEXT[language] || APP_TEXT.en;
  const activeLangObj = getLanguageByCode(language);

  useEffect(() => {
    document.title = 'AAROGYA AI — Heal. Learn. Care.';
  }, []);

  useEffect(() => {
    localStorage.setItem(LANG_KEY, language);
  }, [language]);

  useEffect(() => {
    let activeCard = null;

    const resetCard = (card) => {
      if (!card) return;
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
      card.style.setProperty('--lift', '0px');
    };

    const handlePointerMove = (e) => {
      if (reducedMotion) return;
      document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
      document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);

      const card = e.target?.closest?.('.bento-card');
      if (activeCard && activeCard !== card) {
        resetCard(activeCard);
      }
      activeCard = card || null;

      if (card && !card.classList.contains('aarogya-drawer')) {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--card-x', `${x}px`);
        card.style.setProperty('--card-y', `${y}px`);

        const tiltY = (x / rect.width - 0.5) * 4.5;
        const tiltX = (0.5 - y / rect.height) * 4.5;
        card.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`);
        card.style.setProperty('--lift', '-3px');
      }
    };

    const handlePointerLeave = () => {
      resetCard(activeCard);
      activeCard = null;
    };

    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      document.documentElement.style.setProperty('--scroll-progress', `${pct}%`);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('scroll', handleScroll);
      resetCard(activeCard);
    };
  }, [reducedMotion]);

  const handleCompleteAuth = (user, openExercisesImmediately) => {
    localStorage.setItem(SESSION_KEY, user.email);
    setCurrentUser(user);
    setRole(user.role);
    setShowLangPicker(false);
    if (user.profile?.language) {
      setLanguage(user.profile.language);
    }
    if (user.role === 'student') setActiveTab('student-world');
    else if (user.role === 'doctor') setActiveTab('doctor-world');
    else setActiveTab('home');

    if (openExercisesImmediately && user.role === 'citizen') {
      setAssistantMode('wellness');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(SESSION_KEY);
    setCurrentUser(null);
    setAssistantMode(null);
    setShowLangPicker(false);
    setActiveTab('home');
  };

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

  const isAuthenticatedAndReady = Boolean(currentUser && currentUser.onboarded);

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

        {/* STAGES 1–3: PUBLIC LANDING -> SIGN UP / LOG IN -> ROLE ONBOARDING */}
        {!isAuthenticatedAndReady ? (
          <AuthOnboardingFlow
            theme={theme}
            setTheme={setTheme}
            language={language}
            setLanguage={setLanguage}
            pendingUser={currentUser}
            onCompleteAuth={handleCompleteAuth}
          />
        ) : (
          /* STAGE 4: DEDICATED ROLE WORLDS + 22-LANGUAGE PICKER + ROLE AI */
          <>
            <TopNav
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              theme={theme}
              setTheme={setTheme}
              reducedMotion={reducedMotion}
              setReducedMotion={setReducedMotion}
              onOpenSOS={() => setSosModalOpen(true)}
            />

            {/* LOGGED-IN PROFILE, 22-LANGUAGE CHANGER & BUILT-IN TOOL BAR */}
            <div style={{ padding: '0 1.25rem' }}>
              <div className="aarogya-session-bar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <span className="aarogya-pill">
                    <ShieldCheck size={14} /> {currentUser.name} · {role.toUpperCase()}
                  </span>
                  {role === 'citizen' && currentUser.profile?.bmi && (
                    <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      Age {currentUser.profile.age} · BMI <strong>{currentUser.profile.bmi}</strong> (
                      {currentUser.profile.bmiLabel})
                    </span>
                  )}
                  {role === 'student' && currentUser.profile?.college && (
                    <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      {currentUser.profile.college} · {currentUser.profile.courseYear} · Demo Verified
                    </span>
                  )}
                  {role === 'doctor' && currentUser.profile?.hospital && (
                    <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      {currentUser.profile.hospital} · {currentUser.profile.regId} · Demo Verified
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {/* 22-LANGUAGE CHANGER BUTTON */}
                  <button
                    type="button"
                    className="btn-pill-ghost"
                    onClick={() => setShowLangPicker((prev) => !prev)}
                  >
                    <Languages size={15} color="var(--accent)" />
                    {activeLangObj.name} · {activeLangObj.native}
                    <ChevronDown size={14} />
                  </button>

                  {role === 'citizen' && (
                    <button
                      className="btn-pill-ghost"
                      onClick={() => setAssistantMode('wellness')}
                    >
                      <Dumbbell size={15} /> {t.exercisesDiet}
                    </button>
                  )}

                  <button
                    className="btn-pill-primary"
                    onClick={() => setAssistantMode('ai')}
                  >
                    <Bot size={15} />{' '}
                    {role === 'citizen'
                      ? t.citizenAi
                      : role === 'student'
                      ? t.studentAi
                      : t.doctorAi}
                  </button>

                  <button className="btn-pill-ghost" onClick={handleLogout}>
                    <LogOut size={15} /> {t.logout}
                  </button>
                </div>
              </div>
            </div>

            {/* EXPANDABLE 22-LANGUAGE PICKER PANEL */}
            {showLangPicker && (
              <div className="aarogya-lang-panel">
                <IndianLanguagePicker
                  selectedCode={language}
                  onChange={(code) => {
                    setLanguage(code);
                    setShowLangPicker(false);
                  }}
                />
              </div>
            )}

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

            <button
              className="btn-pill-primary aarogya-fab"
              onClick={() => setAssistantMode('ai')}
            >
              <Bot size={18} />
              {role === 'citizen'
                ? t.askCitizenAi
                : role === 'student'
                ? t.studentAi
                : t.doctorAi}
            </button>

            {assistantMode && (
              <RoleAiAssistant
                user={currentUser}
                role={role}
                language={language}
                setLanguage={setLanguage}
                cases={cases}
                initialMode={assistantMode}
                onClose={() => setAssistantMode(null)}
                onOpenSOS={() => setSosModalOpen(true)}
              />
            )}
          </>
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
              <h3 style={{ color: '#ef4444', fontSize: '1.2rem' }}>{t.sosTitle}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.55, margin: '0.65rem 0 1.25rem' }}>
                {t.sosDesc}
                {currentUser?.profile?.sosPhone && (
                  <>
                    <br />
                    <strong>Saved Family Contact:</strong> {currentUser.profile.sosName} ({currentUser.profile.sosPhone})
                  </>
                )}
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
                  {t.call108}
                </a>
                <button className="btn-pill-ghost" onClick={() => setSosModalOpen(false)}>
                  {t.close}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}