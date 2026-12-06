import React, { useState } from 'react';
import {
  Activity,
  Search,
  CheckCircle2,
  Bot,
  PhoneCall,
  Heart,
  Package,
  Megaphone,
  Award,
  ArrowLeft,
  ShieldCheck
} from 'lucide-react';
import { getLanguageByCode } from '../data/indianLanguages';
import {
  DoctorAshaTriageModule,
  DoctorFullChartModule,
  DoctorApprovalQueueModule,
  DoctorCoPilotModule,
  DoctorReferralCardModule,
  DoctorIcuMonitorModule,
  DoctorPacketCheckerModule,
  DoctorCampBroadcasterModule,
  DoctorPortfolioModule
} from '../modules/doctor/DoctorHubModules';
import FeedbackSupportModule from '../modules/citizen/FeedbackSupportModule';

const DOCTOR_CORE = [
  { id: 'asha-triage', title: 'ASHA Triage', desc: 'Priority Red & Yellow rural cases.', icon: Activity },
  { id: 'full-chart', title: 'Full Chart', desc: 'Open complete patient history by Health ID.', icon: Search },
  { id: 'approvals', title: 'Approvals', desc: 'Review & sign off student observations.', icon: CheckCircle2 },
  { id: 'copilot', title: 'Co-Pilot AI', desc: 'Clinical summary, drug & follow-up draft.', icon: Bot },
  { id: 'referral', title: '108 Referral', desc: 'Generate CHC / District hospital referral slip.', icon: PhoneCall }
];

const DOCTOR_EXTRA = [
  { id: 'icu-monitor', title: 'ICU Monitor', desc: 'Home oxygen & elderly care vitals.', icon: Heart },
  { id: 'packets', title: 'Packet Check', desc: 'Verify OTC medicines & rural diet safety.', icon: Package },
  { id: 'broadcast', title: 'PHC Alert', desc: 'Send village health camp notices.', icon: Megaphone },
  { id: 'portfolio', title: 'Portfolio & Help', desc: 'Reviewed case stats & app feedback.', icon: Award }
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

export default function DoctorHomeHub({
  user,
  language,
  cases,
  onApproveCase,
  onRequestRevision,
  onOpenClassicWorld,
  onRefreshNotifCount
}) {
  const [activeModule, setActiveModule] = useState(null);
  const languageObj = getLanguageByCode(language);
  const myDept = user?.profile?.specialty || 'General Medicine';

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
      <div className="bento-card" style={{ padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <div>
          <span className="aarogya-pill">
            <ShieldCheck size={13} /> {myDept} · Doctor
          </span>
          <h2 style={{ fontSize: '1.18rem', marginTop: '0.35rem' }}>
            {user?.name} — {user?.profile?.hospital || 'Primary Health Centre'}
          </h2>
        </div>

        <button type="button" className="btn-pill-ghost" onClick={onOpenClassicWorld}>
          Open Classic Doctor World
        </button>
      </div>

      {!activeModule ? (
        <>
          <div>
            <h3 style={{ marginBottom: '0.7rem', fontSize: '1rem' }}>Core Features</h3>
            <div style={gridStyle}>{DOCTOR_CORE.map(renderCard)}</div>
          </div>

          <div>
            <h3 style={{ marginBottom: '0.7rem', fontSize: '1rem' }}>More Tools</h3>
            <div style={gridStyle}>{DOCTOR_EXTRA.map(renderCard)}</div>
          </div>
        </>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <button type="button" className="btn-pill-ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setActiveModule(null)}>
            <ArrowLeft size={16} /> Back to Doctor Hub
          </button>

          {activeModule === 'asha-triage' && <DoctorAshaTriageModule onDataChanged={onRefreshNotifCount} />}
          {activeModule === 'full-chart' && <DoctorFullChartModule user={user} onDataChanged={onRefreshNotifCount} />}
          {activeModule === 'approvals' && (
            <DoctorApprovalQueueModule
              user={user}
              cases={cases}
              onApproveCase={onApproveCase}
              onRequestRevision={onRequestRevision}
              onDataChanged={onRefreshNotifCount}
            />
          )}
          {activeModule === 'copilot' && <DoctorCoPilotModule user={user} languageObj={languageObj} cases={cases} />}
          {activeModule === 'referral' && <DoctorReferralCardModule user={user} />}
          {activeModule === 'icu-monitor' && <DoctorIcuMonitorModule />}
          {activeModule === 'packets' && <DoctorPacketCheckerModule />}
          {activeModule === 'broadcast' && <DoctorCampBroadcasterModule user={user} onDataChanged={onRefreshNotifCount} />}
          {activeModule === 'portfolio' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <DoctorPortfolioModule user={user} cases={cases} />
              <FeedbackSupportModule user={user} onDataChanged={onRefreshNotifCount} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}