import React, { useState, useEffect, useCallback } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  Bot,
  Dumbbell,
  Languages,
  ChevronDown,
  LogOut,
  ShieldCheck,
  Newspaper,
  Bell,
  UserCircle,
  ArrowLeft
} from 'lucide-react';
import './index.css';
import TopNav from './components/TopNav';
import AuthOnboardingFlow from './components/AuthOnboardingFlow';
import RoleAiAssistant from './components/RoleAiAssistant';
import IndianLanguagePicker from './components/IndianLanguagePicker';
import HubDrawers from './components/HubDrawers';
import CitizenHomeHub from './components/CitizenHomeHub';
import StudentHomeHub from './components/StudentHomeHub';
import DoctorHomeHub from './components/DoctorHomeHub';
import { StudentCaseQueueModule, StudentDoubtAiModule } from './modules/student/StudentHubModules';
import { getLanguageByCode } from './data/indianLanguages';
import { getUiStrings, applyPageLanguage } from './data/translations';
import {
  STORE_KEYS,
  getSavedUsers,
  getNotificationsForUser,
  pushNotification
} from './data/aarogyaStore';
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

function loadSavedSessionUser() {
  try {
    const email = localStorage.getItem(STORE_KEYS.SESSION);
    if (!email) return null;
    return getSavedUsers().find((u) => u.email === email) || null;
  } catch {
    return null;
  }
}

export default function App() {
  const [theme, setTheme] = useState('morning');
  const [language, setLanguage] = useState(() => {
    const savedUser = loadSavedSessionUser();
    return localStorage.getItem(STORE_KEYS.LANG) || savedUser?.profile?.language || 'en';
  });
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => loadSavedSessionUser());
  const [activeTab, setActiveTab] = useState('home');
  const [showClassicWorld, setShowClassicWorld] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [assistantMode, setAssistantMode] = useState(null);
  const [hubPanel, setHubPanel] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [cases, setCases] = useState(INITIAL_CASES);

  const role = currentUser?.role || 'citizen';
  const ui = getUiStrings(language);
  const activeLangObj = getLanguageByCode(language);
  const hubLabel =
    role === 'student' ? ui.studentHub : role === 'doctor' ? ui.doctorHub : ui.overview;

  const handleSelectNavTab = (tab) => {
    setShowClassicWorld(false);
    setActiveTab(tab);
  };

  const returnToHub = () => {
    setShowClassicWorld(false);
    setActiveTab('home');
  };

  const refreshNotifCount = useCallback(() => {
    if (!currentUser) {
      setUnreadCount(0);
      return;
    }
    const mine = getNotificationsForUser(currentUser);
    setUnreadCount(mine.filter((n) => !n.read).length);
  }, [currentUser]);

  useEffect(() => {
    document.title = 'pulseX — Heal. Learn. Care.';
  }, []);

  useEffect(() => {
    localStorage.setItem(STORE_KEYS.LANG, language);
    document.documentElement.lang = language;
    const timer = setTimeout(() => {
      applyPageLanguage(language);
    }, 50);
    return () => clearTimeout(timer);
  }, [language, activeTab, currentUser, hubPanel, assistantMode, showClassicWorld]);

  useEffect(() => {
    refreshNotifCount();
  }, [refreshNotifCount]);

  useEffect(() => {
    let activeCard = null;
    let rafId = null;
    let lastEvent = null;

    const resetCard = (card) => {
      if (!card) return;
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
      card.style.setProperty('--lift', '0px');
    };

    const processPointer = () => {
      rafId = null;
      const e = lastEvent;
      if (!e || reducedMotion) return;

      document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
      document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);

      const card = e.target?.closest?.('.bento-card');
      if (activeCard && activeCard !== card) resetCard(activeCard);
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

    const handlePointerMove = (e) => {
      if (reducedMotion || e.pointerType === 'touch') return;
      lastEvent = e;
      if (!rafId) rafId = window.requestAnimationFrame(processPointer);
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
      if (rafId) window.cancelAnimationFrame(rafId);
      resetCard(activeCard);
    };
  }, [reducedMotion]);

  const handleCompleteAuth = (user, openExercisesImmediately) => {
    localStorage.setItem(STORE_KEYS.SESSION, user.email);
    setCurrentUser(user);
    setShowLangPicker(false);
    setHubPanel(null);
    setShowClassicWorld(false);
    setActiveTab('home');
    if (user.profile?.language) setLanguage(user.profile.language);

    if (openExercisesImmediately && user.role === 'citizen') {
      setAssistantMode('wellness');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(STORE_KEYS.SESSION);
    setCurrentUser(null);
    setAssistantMode(null);
    setHubPanel(null);
    setShowLangPicker(false);
    setShowClassicWorld(false);
    setActiveTab('home');
  };

  const handleAddStudentCase = (newCase) => {
    setCases((prev) => [newCase, ...prev]);
    pushNotification({
      targetRole: 'doctor',
      title: `New Student Case Submitted (${newCase.id})`,
      message: `${newCase.patientAlias} — ready for clinical review.`
    });
    refreshNotifCount();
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
    pushNotification({
      targetRole: 'student',
      title: `Case ${caseId} Approved`,
      message: 'Supervising doctor approved your educational case note.'
    });
    refreshNotifCount();
  };

  const handleRequestRevision = (caseId) => {
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              status: 'Revision Requested by Doctor',
              doctorRemarks: 'Please add red-flag checks and household medication history.'
            }
          : c
      )
    );
    pushNotification({
      targetRole: 'student',
      title: `Revision Requested (${caseId})`,
      message: 'Supervising doctor requested additional red-flag details.'
    });
    refreshNotifCount();
  };

  const isAuthenticatedAndReady = Boolean(currentUser && currentUser.onboarded);
  const isSecondaryTab = ['care', 'ai-suite', 'cases'].includes(activeTab);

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
          <>
            <TopNav
              role={role}
              language={language}
              activeTab={isSecondaryTab ? activeTab : 'home'}
              setActiveTab={handleSelectNavTab}
              theme={theme}
              setTheme={setTheme}
              reducedMotion={reducedMotion}
              setReducedMotion={setReducedMotion}
              onOpenSOS={() => setSosModalOpen(true)}
            />

            <div style={{ padding: '0 1.25rem' }}>
              <div className="aarogya-session-bar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <span className="aarogya-pill">
                    <ShieldCheck size={14} /> {currentUser.name} · {role.toUpperCase()}
                  </span>
                  {role === 'citizen' && (
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      ID: <strong>{currentUser.healthId}</strong> · BMI{' '}
                      <strong>{currentUser.profile?.bmi || '--'}</strong> · Dept:{' '}
                      <strong>{currentUser.profile?.assignedDepartment || 'General Medicine'}</strong>
                    </span>
                  )}
                  {(role === 'student' || role === 'doctor') && (
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      Dept: <strong>{currentUser.profile?.specialty || 'General Medicine'}</strong> · pulseX Verified
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <button type="button" className="btn-pill-ghost" onClick={() => setHubPanel('profile')}>
                    <UserCircle size={16} color="var(--accent)" /> {ui.profileCases}
                  </button>
                  <button type="button" className="btn-pill-ghost" onClick={() => setHubPanel('news')}>
                    <Newspaper size={15} color="var(--accent)" /> {ui.news}
                  </button>
                  <button type="button" className="btn-pill-ghost" onClick={() => setHubPanel('notifications')}>
                    <Bell size={15} color="var(--accent)" /> {ui.notifications}
                    {unreadCount > 0 && (
                      <span
                        style={{
                          background: '#ef4444',
                          color: '#ffffff',
                          borderRadius: '999px',
                          padding: '0.08rem 0.45rem',
                          fontSize: '0.7rem',
                          fontWeight: 800
                        }}
                      >
                        {unreadCount}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn-pill-ghost"
                    onClick={() => setShowLangPicker((prev) => !prev)}
                  >
                    <Languages size={15} color="var(--accent)" />
                    {activeLangObj.native}
                    <ChevronDown size={13} />
                  </button>
                  {role === 'citizen' && (
                    <button type="button" className="btn-pill-ghost" onClick={() => setAssistantMode('wellness')}>
                      <Dumbbell size={15} /> {ui.exercisesDiet}
                    </button>
                  )}
                  <button type="button" className="btn-pill-primary" onClick={() => setAssistantMode('ai')}>
                    <Bot size={15} />{' '}
                    {role === 'citizen' ? ui.askAi : role === 'student' ? ui.studyAi : ui.copilotAi}
                  </button>
                  <button type="button" className="btn-pill-ghost" onClick={handleLogout}>
                    <LogOut size={15} /> {ui.logOut}
                  </button>
                </div>
              </div>
            </div>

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

            {/* ROLE-SPECIFIC SECONDARY TOP TABS */}
            {activeTab === 'care' && role === 'citizen' && (
              <CareVitalsPage
                reducedMotion={reducedMotion}
                onOpenSOS={() => setSosModalOpen(true)}
                language={language}
              />
            )}

            {activeTab === 'care' && role === 'doctor' && (
              <div>
                <div className="main-wrapper" style={{ paddingBottom: 0 }}>
                  <button type="button" className="btn-pill-ghost" onClick={returnToHub}>
                    <ArrowLeft size={15} /> {ui.backToHub} · {hubLabel}
                  </button>
                </div>
                <DoctorWorldPage reducedMotion={reducedMotion} cases={cases} onApproveCase={handleApproveCase} />
              </div>
            )}

            {activeTab === 'cases' && role === 'student' && (
              <div className="main-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <button type="button" className="btn-pill-ghost" style={{ alignSelf: 'flex-start' }} onClick={returnToHub}>
                  <ArrowLeft size={15} /> {ui.backToHub} · {hubLabel}
                </button>
                <StudentCaseQueueModule user={currentUser} onDataChanged={refreshNotifCount} />
              </div>
            )}

            {activeTab === 'ai-suite' && role === 'citizen' && (
              <AiVillagePage
                reducedMotion={reducedMotion}
                onOpenSOS={() => setSosModalOpen(true)}
                language={language}
              />
            )}

            {activeTab === 'ai-suite' && role === 'student' && (
              <div className="main-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <button type="button" className="btn-pill-ghost" style={{ alignSelf: 'flex-start' }} onClick={returnToHub}>
                  <ArrowLeft size={15} /> {ui.backToHub} · {hubLabel}
                </button>
                <StudentDoubtAiModule user={currentUser} languageObj={activeLangObj} />
              </div>
            )}

            {activeTab === 'ai-suite' && role === 'doctor' && (
              <div className="main-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <button type="button" className="btn-pill-ghost" style={{ alignSelf: 'flex-start' }} onClick={returnToHub}>
                  <ArrowLeft size={15} /> {ui.backToHub} · {hubLabel}
                </button>
                <div className="bento-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div>
                    <h3>pulseX Clinical Co-Pilot & Health ID Lookup</h3>
                    <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      Launch your Clinical Co-Pilot assistant or open any Citizen Health ID record.
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button type="button" className="btn-pill-primary" onClick={() => setAssistantMode('ai')}>
                      <Bot size={15} /> {ui.copilotAi}
                    </button>
                    <button type="button" className="btn-pill-ghost" onClick={() => setHubPanel('profile')}>
                      Lookup Citizen Health ID
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ROLE-SPECIFIC HOME HUBS */}
            {!isSecondaryTab && role === 'citizen' && (
              <CitizenHomeHub
                user={currentUser}
                language={language}
                setLanguage={setLanguage}
                onOpenSOS={() => setSosModalOpen(true)}
                onToggleLanguagePicker={() => setShowLangPicker((prev) => !prev)}
                onRefreshNotifCount={refreshNotifCount}
              />
            )}

            {!isSecondaryTab && role === 'student' && !showClassicWorld && (
              <StudentHomeHub
                user={currentUser}
                language={language}
                cases={cases}
                onOpenNews={() => setHubPanel('news')}
                onOpenClassicWorld={() => setShowClassicWorld(true)}
                onRefreshNotifCount={refreshNotifCount}
              />
            )}
            {!isSecondaryTab && role === 'student' && showClassicWorld && (
              <div>
                <div className="main-wrapper" style={{ paddingBottom: 0 }}>
                  <button type="button" className="btn-pill-ghost" onClick={() => setShowClassicWorld(false)}>
                    <ArrowLeft size={15} /> {ui.backToHub}
                  </button>
                </div>
                <StudentWorldPage reducedMotion={reducedMotion} onSubmitCaseForDoctor={handleAddStudentCase} />
              </div>
            )}

            {!isSecondaryTab && role === 'doctor' && !showClassicWorld && (
              <DoctorHomeHub
                user={currentUser}
                language={language}
                cases={cases}
                onApproveCase={handleApproveCase}
                onRequestRevision={handleRequestRevision}
                onOpenClassicWorld={() => setShowClassicWorld(true)}
                onRefreshNotifCount={refreshNotifCount}
              />
            )}
            {!isSecondaryTab && role === 'doctor' && showClassicWorld && (
              <div>
                <div className="main-wrapper" style={{ paddingBottom: 0 }}>
                  <button type="button" className="btn-pill-ghost" onClick={() => setShowClassicWorld(false)}>
                    <ArrowLeft size={15} /> {ui.backToHub}
                  </button>
                </div>
                <DoctorWorldPage reducedMotion={reducedMotion} cases={cases} onApproveCase={handleApproveCase} />
              </div>
            )}

            <button
              type="button"
              className="btn-pill-primary aarogya-fab"
              onClick={() => setAssistantMode('ai')}
            >
              <Bot size={18} />
              {role === 'citizen'
                ? ui.askAi
                : role === 'student'
                ? ui.studyAi
                : ui.copilotAi}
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

            <HubDrawers
              activePanel={hubPanel}
              onClose={() => setHubPanel(null)}
              user={currentUser}
              role={role}
              cases={cases}
              onUserUpdated={(updated) => setCurrentUser(updated)}
              onRefreshNotifCount={refreshNotifCount}
              onOpenSOS={() => setSosModalOpen(true)}
            />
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
              <h3 style={{ color: '#ef4444', fontSize: '1.2rem' }}>
                pulseX SOS & 108 Ambulance Alert
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.55, margin: '0.65rem 0 1.25rem' }}>
                Triggers urgent family & PHC alert workflow and provides direct 108 emergency dial access.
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
                  Call 108 Emergency
                </a>
                <button type="button" className="btn-pill-ghost" onClick={() => setSosModalOpen(false)}>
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