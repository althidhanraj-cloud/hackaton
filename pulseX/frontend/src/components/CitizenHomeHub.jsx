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
  ShieldCheck,
  Grid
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

/* Icon-first daily tiles: short labels + vivid icon colors for fast visual memory */
const QUICK_TILES = [
  { id: 'emergency', label: '108 SOS', sub: 'Emergency', icon: PhoneCall, bg: '#fee2e2', fg: '#dc2626', urgent: true },
  { id: 'health-table', label: 'BP & Sugar', sub: 'Vitals Log', icon: Activity, bg: '#dcfce7', fg: '#047857' },
  { id: 'reminders', label: 'Medicines', sub: 'Reminders', icon: Bell, bg: '#fef3c7', fg: '#b45309' },
  { id: 'scanner', label: 'Scan Cut / Lab', sub: 'Photo AI', icon: ScanLine, bg: '#e0f2fe', fg: '#0284c7' },
  { id: 'ai-helper', label: 'Ask AI', sub: 'Health Chat', icon: Bot, bg: '#d1fae5', fg: '#059669' },
  { id: 'doctor-consult', label: 'Doctor', sub: 'PHC Visit', icon: Stethoscope, bg: '#ede9fe', fg: '#6d28d9' },
  { id: 'reports', label: 'Reports', sub: 'Records', icon: FileText, bg: '#ffedd5', fg: '#c2410c' },
  { id: 'my-family', label: 'My Family', sub: 'Health IDs', icon: Users, bg: '#e0e7ff', fg: '#3730a3' }
];

const MORE_TILES = [
  { id: 'special-care', label: 'ICU / Elder Care', sub: 'Oxygen & Bed', icon: Heart, bg: '#ffe4e6', fg: '#be123c' },
  { id: 'medi-mart', label: 'Medi Mart', sub: 'Safe Kits', icon: ShoppingBag, bg: '#fef9c3', fg: '#a16207' },
  { id: 'student-support', label: 'Student Desk', sub: 'Study Doubts', icon: GraduationCap, bg: '#dbeafe', fg: '#1d4ed8' },
  { id: 'need-support', label: 'Need Help', sub: 'Blood / Ride', icon: HelpCircle, bg: '#fce7f3', fg: '#be185d' },
  { id: 'give-support', label: 'Give Help', sub: 'Volunteer', icon: PlusCircle, bg: '#dcfce7', fg: '#15803d' },
  { id: 'addiction-support', label: 'Private Habit', sub: '14416 Help', icon: Lock, bg: '#f1f5f9', fg: '#334155' },
  { id: 'language-change', label: 'Language', sub: '22 Languages', icon: Languages, bg: '#ccfbf1', fg: '#0f766e' },
  { id: 'feedback', label: 'Feedback', sub: 'Support', icon: MessageSquare, bg: '#f3e8ff', fg: '#7e22ce' }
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
  const [showMore, setShowMore] = useState(false);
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

  const renderTile = (tile) => {
    const Icon = tile.icon;
    return (
      <button
        key={tile.id}
        type="button"
        className={`rural-tile ${tile.urgent ? 'urgent' : ''}`}
        onClick={() => {
          setActiveModule(tile.id);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        <span className="rural-icon-badge" style={{ background: tile.bg, color: tile.fg }}>
          <Icon size={26} strokeWidth={2.3} />
        </span>
        <span className="rural-tile-label">{tile.label}</span>
        <span className="rural-tile-sub">{tile.sub}</span>
      </button>
    );
  };

  return (
    <div className="main-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* COMPACT PATIENT & FAMILY SWITCHER */}
      <div className="bento-card" style={{ padding: '0.9rem 1.1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <span className="aarogya-pill">
              <ShieldCheck size={13} /> {snapshot.healthId} · {languageObj.native}
            </span>
            <h2 style={{ fontSize: '1.15rem', marginTop: '0.35rem' }}>
              {snapshot.name}
            </h2>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {snapshot.conditions.join(' · ') || 'General Care'}
            </p>
          </div>

          <label className="aarogya-label" style={{ minWidth: 210 }}>
            Patient Profile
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
          <div className="rural-icon-grid">
            {QUICK_TILES.map(renderTile)}
          </div>

          <button
            type="button"
            className="btn-pill-ghost"
            style={{ width: '100%', minHeight: 50 }}
            onClick={() => setShowMore((prev) => !prev)}
          >
            <Grid size={18} color="var(--accent)" />
            {showMore ? 'Hide More Tools (8)' : 'More Health & Community Tools (8)'}
          </button>

          {showMore && (
            <div className="rural-icon-grid">
              {MORE_TILES.map(renderTile)}
            </div>
          )}
        </>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <button
            type="button"
            className="btn-pill-ghost"
            style={{ alignSelf: 'flex-start' }}
            onClick={() => setActiveModule(null)}
          >
            <ArrowLeft size={16} /> Home Icons
          </button>

          <Suspense fallback={<div className="bento-card">Loading...</div>}>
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