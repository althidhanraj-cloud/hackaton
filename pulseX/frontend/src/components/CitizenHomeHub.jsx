import React, { useState, useMemo, lazy, Suspense } from 'react';
import {
  PhoneCall,
  Bot,
  Activity,
  ScanLine,
  Stethoscope,
  Bell,
  FileText,
  Users,
  Heart,
  ShoppingBag,
  GraduationCap,
  HelpCircle,
  PlusCircle,
  Lock,
  Languages,
  MessageSquare,
  ArrowLeft,
  ShieldCheck
} from 'lucide-react';
import { getFamilyProfiles, getLinkedPatientSnapshot } from '../data/linkedHealthChain';
import { getLanguageByCode } from '../data/indianLanguages';

// Lazy-load all 16 separate Citizen module files for fast loading on rural 3G/4G networks
const EmergencySupportModule = lazy(() => import('../modules/citizen/EmergencySupportModule'));
const AiHelperModule = lazy(() => import('../modules/citizen/AiHelperModule'));
const HealthTableModule = lazy(() => import('../modules/citizen/HealthTableModule'));
const ScannerModule = lazy(() => import('../modules/citizen/ScannerModule'));
const DoctorConsultModule = lazy(() => import('../modules/citizen/DoctorConsultModule'));
const SetReminderModule = lazy(() => import('../modules/citizen/SetReminderModule'));
const MedicalReportsModule = lazy(() => import('../modules/citizen/MedicalReportsModule'));
const MyFamilyModule = lazy(() => import('../modules/citizen/MyFamilyModule'));

const SpecialCareIcuModule = lazy(() => import('../modules/citizen/SpecialCareIcuModule'));
const MediMartModule = lazy(() => import('../modules/citizen/MediMartModule'));
const StudentSupportModule = lazy(() => import('../modules/citizen/StudentSupportModule'));
const NeedSupportModule = lazy(() => import('../modules/citizen/NeedSupportModule'));
const GiveSupportModule = lazy(() => import('../modules/citizen/GiveSupportModule'));
const AddictionSupportModule = lazy(() => import('../modules/citizen/AddictionSupportModule'));
const LanguageChangeModule = lazy(() => import('../modules/citizen/LanguageChangeModule'));
const FeedbackSupportModule = lazy(() => import('../modules/citizen/FeedbackSupportModule'));

const CORE_TILES = [
  {
    id: 'emergency',
    title: 'Emergency Support',
    desc: '1-tap 108/112, golden-hour steps & auto-filled Paramedic SOS Card.',
    icon: PhoneCall
  },
  {
    id: 'ai-helper',
    title: 'AI Helper',
    desc: 'Answers health doubts using your linked profile (e.g., Diabetic cut care).',
    icon: Bot
  },
  {
    id: 'health-table',
    title: 'Health Table',
    desc: 'Log daily BP, sugar, SpO₂, weight & water with instant risk flags.',
    icon: Activity
  },
  {
    id: 'scanner',
    title: 'Report / Medicine / Injury Scanner',
    desc: 'Scan cuts, medicine strips, or lab reports with condition safety checks.',
    icon: ScanLine
  },
  {
    id: 'doctor-consult',
    title: 'Doctor Consultancy',
    desc: 'Request department-matched doctors with your Citizen Health ID attached.',
    icon: Stethoscope
  },
  {
    id: 'reminders',
    title: 'Set Reminder',
    desc: 'Track BP/sugar tablets, wound dressings & follow-ups offline.',
    icon: Bell
  },
  {
    id: 'reports',
    title: 'Medical Reports & Records',
    desc: 'Organize lab reports & prescriptions by date and ask AI to simplify.',
    icon: FileText
  },
  {
    id: 'my-family',
    title: 'My Family',
    desc: 'Separate Health ID per family member so conditions never mix.',
    icon: Users
  }
];

const EXTRA_TILES = [
  {
    id: 'special-care',
    title: 'Special Care (ICU Care)',
    desc: 'Post-ICU & bedridden elder SpO₂ logs, turning timer & hygiene tracker.',
    icon: Heart
  },
  {
    id: 'medi-mart',
    title: 'Medi Mart',
    desc: 'Indian OTC essentials with automatic caution alerts for your conditions.',
    icon: ShoppingBag
  },
  {
    id: 'student-support',
    title: 'Student Support',
    desc: 'Educational wellness doubts answered by supervised medical students.',
    icon: GraduationCap
  },
  {
    id: 'need-support',
    title: 'Need a Support',
    desc: 'Post urgent local requests for blood, PHC ride, or oxygen/wheelchair.',
    icon: HelpCircle
  },
  {
    id: 'give-support',
    title: 'Give Our Support',
    desc: 'Volunteer nearby for blood donation, first-aid kits, or hospital rides.',
    icon: PlusCircle
  },
  {
    id: 'addiction-support',
    title: 'Addiction Support',
    desc: 'Private habit/craving tracker with 14416 (Tele-MANAS) & 14446 helplines.',
    icon: Lock
  },
  {
    id: 'language-change',
    title: 'Language Change',
    desc: 'Instant switch across all 22 Scheduled Indian Languages + English.',
    icon: Languages
  },
  {
    id: 'feedback',
    title: 'Feedback & Support',
    desc: 'Report bugs, care issues, or unsafe community alerts cleanly.',
    icon: MessageSquare
  }
];

export default function CitizenHomeHub({
  user,
  language,
  setLanguage,
  onOpenSOS,
  onToggleLanguagePicker,
  onRefreshNotifCount
}) {
  const [activeModule, setActiveModule] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [activeHealthId, setActiveHealthId] = useState(user?.healthId || 'AAR-1001');

  const languageObj = getLanguageByCode(language);

  const familyProfiles = useMemo(() => {
    void refreshTick;
    return getFamilyProfiles(user);
  }, [user, refreshTick]);

  const activeFamilyObj =
    familyProfiles.find((m) => m.healthId === activeHealthId) || familyProfiles[0] || null;

  const snapshot = useMemo(() => {
    void refreshTick;
    return getLinkedPatientSnapshot(activeHealthId, user, activeFamilyObj);
  }, [activeHealthId, user, activeFamilyObj, refreshTick]);

  const bumpRefresh = () => {
    setRefreshTick((t) => t + 1);
    onRefreshNotifCount?.();
  };

  const handleTileClick = (tileId) => {
    setActiveModule(tileId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="main-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* ACTIVE FAMILY PATIENT SWITCHER + LINKED CHAIN BAR */}
      <div className="bento-card" style={{ padding: '1.1rem 1.35rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem'
          }}
        >
          <div>
            <span className="aarogya-pill">
              <ShieldCheck size={13} /> Separate Buckets · Linked Chain Active
            </span>
            <h2 style={{ fontSize: '1.2rem', marginTop: '0.45rem' }}>
              Citizen Health Hub — Acting For: {snapshot.name} ({snapshot.healthId})
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              {snapshot.contextBadge}
            </p>
          </div>

          <label className="aarogya-label" style={{ minWidth: 230 }}>
            Active Family Patient Switcher
            <select
              className="aarogya-input"
              value={activeHealthId}
              onChange={(e) => setActiveHealthId(e.target.value)}
            >
              {familyProfiles.map((m) => (
                <option key={m.healthId} value={m.healthId}>
                  {m.name} ({m.relation}) · {m.healthId}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* HUB OVERVIEW vs OPEN MODULE */}
      {!activeModule ? (
        <>
          <div>
            <h3 style={{ marginBottom: '0.75rem', fontSize: '1.08rem' }}>
              Core Daily Health Features (8)
            </h3>
            <div className="bento-3-col">
              {CORE_TILES.map((tile) => {
                const Icon = tile.icon;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    className="bento-card"
                    onClick={() => handleTileClick(tile.id)}
                    style={{
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.45rem',
                      color: 'inherit'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                      <Icon size={20} color="var(--accent)" />
                      <strong style={{ fontSize: '0.98rem' }}>{tile.title}</strong>
                    </div>
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                      {tile.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h3 style={{ marginBottom: '0.75rem', fontSize: '1.08rem' }}>
              Extra Care, Community & Utility Features (8)
            </h3>
            <div className="bento-3-col">
              {EXTRA_TILES.map((tile) => {
                const Icon = tile.icon;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    className="bento-card"
                    onClick={() => handleTileClick(tile.id)}
                    style={{
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.45rem',
                      color: 'inherit'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Icon size={19} color="var(--accent-2)" />
                      <strong style={{ fontSize: '0.95rem' }}>{tile.title}</strong>
                    </div>
                    <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                      {tile.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <button
            type="button"
            className="btn-pill-ghost"
            style={{ alignSelf: 'flex-start' }}
            onClick={() => setActiveModule(null)}
          >
            <ArrowLeft size={16} /> Back to All 16 Citizen Features
          </button>

          <Suspense fallback={<div className="bento-card">Loading module...</div>}>
            {/* CORE 8 */}
            {activeModule === 'emergency' && (
              <EmergencySupportModule snapshot={snapshot} user={user} onOpenSOS={onOpenSOS} />
            )}
            {activeModule === 'ai-helper' && (
              <AiHelperModule
                snapshot={snapshot}
                user={user}
                activeFamilyObj={activeFamilyObj}
                languageObj={languageObj}
              />
            )}
            {activeModule === 'health-table' && (
              <HealthTableModule snapshot={snapshot} onDataChanged={bumpRefresh} />
            )}
            {activeModule === 'scanner' && (
              <ScannerModule
                snapshot={snapshot}
                user={user}
                activeFamilyObj={activeFamilyObj}
                languageObj={languageObj}
                onDataChanged={bumpRefresh}
              />
            )}
            {activeModule === 'doctor-consult' && (
              <DoctorConsultModule snapshot={snapshot} onDataChanged={bumpRefresh} />
            )}
            {activeModule === 'reminders' && (
              <SetReminderModule snapshot={snapshot} onDataChanged={bumpRefresh} />
            )}
            {activeModule === 'reports' && (
              <MedicalReportsModule
                snapshot={snapshot}
                user={user}
                activeFamilyObj={activeFamilyObj}
                languageObj={languageObj}
                onDataChanged={bumpRefresh}
              />
            )}
            {activeModule === 'my-family' && (
              <MyFamilyModule
                user={user}
                familyProfiles={familyProfiles}
                activeHealthId={activeHealthId}
                onSelectHealthId={(id) => setActiveHealthId(id)}
                onFamilyAdded={bumpRefresh}
              />
            )}

            {/* EXTRA 8 */}
            {activeModule === 'special-care' && (
              <SpecialCareIcuModule
                snapshot={snapshot}
                onOpenSOS={onOpenSOS}
                onDataChanged={bumpRefresh}
              />
            )}
            {activeModule === 'medi-mart' && (
              <MediMartModule
                snapshot={snapshot}
                user={user}
                activeFamilyObj={activeFamilyObj}
                languageObj={languageObj}
              />
            )}
            {activeModule === 'student-support' && (
              <StudentSupportModule snapshot={snapshot} onDataChanged={bumpRefresh} />
            )}
            {activeModule === 'need-support' && (
              <NeedSupportModule snapshot={snapshot} user={user} onDataChanged={bumpRefresh} />
            )}
            {activeModule === 'give-support' && (
              <GiveSupportModule user={user} onDataChanged={bumpRefresh} />
            )}
            {activeModule === 'addiction-support' && (
              <AddictionSupportModule user={user} onDataChanged={bumpRefresh} />
            )}
            {activeModule === 'language-change' && (
              <LanguageChangeModule
                language={language}
                onChangeLanguage={setLanguage}
                onToggleLanguagePicker={onToggleLanguagePicker}
              />
            )}
            {activeModule === 'feedback' && (
              <FeedbackSupportModule user={user} onDataChanged={bumpRefresh} />
            )}
          </Suspense>
        </div>
      )}
    </div>
  );
}