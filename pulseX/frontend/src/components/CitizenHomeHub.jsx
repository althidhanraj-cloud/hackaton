import React, { useState, useMemo, lazy, Suspense } from 'react';
import IdBarcode from './IdBarcode';
import {
  PhoneCall,
  Bot,
  Activity,
  ScanLine,
  ScanBarcode,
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

const EmergencySupportModule = lazy(() => import('../modules/citizen/EmergencySupportModule'));
const AiHelperModule = lazy(() => import('../modules/citizen/AiHelperModule'));
const HealthTableModule = lazy(() => import('../modules/citizen/HealthTableModule'));
const ScannerModule = lazy(() => import('../modules/citizen/ScannerModule'));
const FoodScannerModule = lazy(() => import('../modules/citizen/FoodScannerModule'));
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
  { id: 'emergency', title: '108 Emergency', desc: 'Instant ambulance & family SOS alert.', icon: PhoneCall },
  { id: 'ai-helper', title: 'pulseX AI Helper', desc: 'Ask health questions in your language.', icon: Bot },
  { id: 'health-table', title: 'Health Table', desc: 'Log daily BP, sugar & body vitals.', icon: Activity },
  { id: 'scanner', title: 'Scan Cut / Lab', desc: 'Photo AI check for minor cuts & reports.', icon: ScanLine },
  { id: 'food-scanner', title: 'pulseX Food Scan', desc: 'Scan food barcode or photo for health dangers.', icon: ScanBarcode },
  { id: 'doctor-consult', title: 'Doctor Consult', desc: 'Request PHC doctor tele-review.', icon: Stethoscope },
  { id: 'reminders', title: 'Reminders', desc: 'Daily pill & checkup time alerts.', icon: Bell },
  { id: 'reports', title: 'Medical Reports', desc: 'Store prescriptions & lab records.', icon: FileText },
  { id: 'my-family', title: 'My Family', desc: 'Switch or link family Health IDs.', icon: Users }
];

const EXTRA_TILES = [
  { id: 'special-care', title: 'ICU Care', desc: 'Home oxygen, elder & critical care log.', icon: Heart },
  { id: 'medi-mart', title: 'Medi Mart', desc: 'First-aid kits & safe OTC checker.', icon: ShoppingBag },
  { id: 'student-support', title: 'Student Support', desc: 'Connect with supervised medical students.', icon: GraduationCap },
  { id: 'need-support', title: 'Need Support', desc: 'Request blood, transport or village aid.', icon: HelpCircle },
  { id: 'give-support', title: 'Give Support', desc: 'Volunteer or donate supplies nearby.', icon: PlusCircle },
  { id: 'addiction-support', title: 'Addiction Care', desc: 'Private habit recovery & 14416 helpline.', icon: Lock },
  { id: 'language-change', title: '22 Languages', desc: 'Switch across 22 Indian languages.', icon: Languages },
  { id: 'feedback', title: 'Feedback', desc: 'Report issues or suggest improvements.', icon: MessageSquare }
];

const gridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: '1.15rem'
};

const cardStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  justifyContent: 'flex-start',
  textAlign: 'left',
  gap: '0.55rem',
  padding: '1.25rem',
  borderRadius: '22px',
  background: 'var(--card-bg)',
  border: '1px solid var(--card-border)',
  color: 'var(--text-main)',
  fontFamily: 'inherit',
  cursor: 'pointer',
  backdropFilter: 'blur(16px)',
  boxShadow: '0 10px 24px -10px rgba(15, 23, 42, 0.14)'
};

const badgeStyle = {
  width: '44px',
  height: '44px',
  borderRadius: '14px',
  display: 'grid',
  placeItems: 'center',
  background: 'var(--accent-soft)',
  color: 'var(--accent)',
  flexShrink: 0
};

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
  const [activeHealthId, setActiveHealthId] = useState(user?.healthId || 'PLX-1001');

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

  const renderCard = (tile) => {
    const Icon = tile.icon;
    return (
      <button
        key={tile.id}
        type="button"
        style={cardStyle}
        onClick={() => {
          setActiveModule(tile.id);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        <span style={badgeStyle}>
          <Icon size={22} />
        </span>
        <strong style={{ fontSize: '0.98rem', color: 'var(--text-main)' }}>{tile.title}</strong>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
          {tile.desc}
        </span>
      </button>
    );
  };

  return (
    <div className="main-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      <div className="bento-card" style={{ padding: '1rem 1.25rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.9rem'
          }}
        >
          <div>
            <span className="aarogya-pill">
              <ShieldCheck size={13} /> pulseX · {snapshot.healthId}
            </span>
            <h2 style={{ fontSize: '1.18rem', marginTop: '0.35rem' }}>
              {snapshot.name}
            </h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {snapshot.contextBadge}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
            <IdBarcode
              value={snapshot.healthId}
              patientData={{ ...snapshot, profile: user?.profile }}
              refreshKey={refreshTick}
              label="pulseX Medical History ID"
            />

            <label className="aarogya-label" style={{ minWidth: 220 }}>
              Active Family Member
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
      </div>

      {!activeModule ? (
        <>
          <div>
            <h3 style={{ marginBottom: '0.7rem', fontSize: '1rem' }}>Core Features</h3>
            <div style={gridStyle}>{CORE_TILES.map(renderCard)}</div>
          </div>

          <div>
            <h3 style={{ marginBottom: '0.7rem', fontSize: '1rem' }}>More Features</h3>
            <div style={gridStyle}>{EXTRA_TILES.map(renderCard)}</div>
          </div>
        </>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <button
            type="button"
            className="btn-pill-ghost"
            style={{ alignSelf: 'flex-start' }}
            onClick={() => setActiveModule(null)}
          >
            <ArrowLeft size={16} /> Back to All Features
          </button>

          <Suspense fallback={<div className="bento-card">Loading pulseX module...</div>}>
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
            {activeModule === 'food-scanner' && (
              <FoodScannerModule snapshot={snapshot} languageObj={languageObj} />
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