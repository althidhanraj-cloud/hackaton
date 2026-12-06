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
  { id: 'emergency', title: '108 Emergency', icon: PhoneCall },
  { id: 'ai-helper', title: 'AI Helper', icon: Bot },
  { id: 'health-table', title: 'Health Table', icon: Activity },
  { id: 'scanner', title: 'Scan Cut / Lab', icon: ScanLine },
  { id: 'doctor-consult', title: 'Doctor Consult', icon: Stethoscope },
  { id: 'reminders', title: 'Reminders', icon: Bell },
  { id: 'reports', title: 'Medical Reports', icon: FileText },
  { id: 'my-family', title: 'My Family', icon: Users }
];

const EXTRA_TILES = [
  { id: 'special-care', title: 'ICU Care', icon: Heart },
  { id: 'medi-mart', title: 'Medi Mart', icon: ShoppingBag },
  { id: 'student-support', title: 'Student Support', icon: GraduationCap },
  { id: 'need-support', title: 'Need Support', icon: HelpCircle },
  { id: 'give-support', title: 'Give Support', icon: PlusCircle },
  { id: 'addiction-support', title: 'Addiction Care', icon: Lock },
  { id: 'language-change', title: '22 Languages', icon: Languages },
  { id: 'feedback', title: 'Feedback', icon: MessageSquare }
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

  const renderIconTile = (tile) => {
    const Icon = tile.icon;
    return (
      <button
        key={tile.id}
        type="button"
        className="icon-tile"
        onClick={() => {
          setActiveModule(tile.id);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        <span className="icon-tile-badge">
          <Icon size={24} />
        </span>
        <strong style={{ fontSize: '0.9rem' }}>{tile.title}</strong>
      </button>
    );
  };

  return (
    <div className="main-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div className="bento-card" style={{ padding: '1rem 1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <span className="aarogya-pill">
              <ShieldCheck size={13} /> {snapshot.healthId}
            </span>
            <h2 style={{ fontSize: '1.15rem', marginTop: '0.35rem' }}>
              {snapshot.name}
            </h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {snapshot.contextBadge}
            </p>
          </div>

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

      {!activeModule ? (
        <>
          <div>
            <h3 style={{ marginBottom: '0.65rem', fontSize: '1rem' }}>Core Features</h3>
            <div className="icon-tile-grid">{CORE_TILES.map(renderIconTile)}</div>
          </div>

          <div>
            <h3 style={{ marginBottom: '0.65rem', fontSize: '1rem' }}>More Features</h3>
            <div className="icon-tile-grid">{EXTRA_TILES.map(renderIconTile)}</div>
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

          <Suspense fallback={<div className="bento-card">Loading module...</div>}>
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