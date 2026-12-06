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
  { id: 'asha-triage', title: 'ASHA Triage', icon: Activity },
  { id: 'full-chart', title: 'Full Chart', icon: Search },
  { id: 'approvals', title: 'Approvals', icon: CheckCircle2 },
  { id: 'copilot', title: 'Co-Pilot AI', icon: Bot },
  { id: 'referral', title: '108 Referral', icon: PhoneCall }
];

const DOCTOR_EXTRA = [
  { id: 'icu-monitor', title: 'ICU Monitor', icon: Heart },
  { id: 'packets', title: 'Packet Check', icon: Package },
  { id: 'broadcast', title: 'PHC Alert', icon: Megaphone },
  { id: 'portfolio', title: 'Portfolio & Help', icon: Award }
];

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
      <div className="bento-card" style={{ padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <div>
          <span className="aarogya-pill">
            <ShieldCheck size={13} /> {myDept} · Doctor
          </span>
          <h2 style={{ fontSize: '1.15rem', marginTop: '0.35rem' }}>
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
            <h3 style={{ marginBottom: '0.65rem', fontSize: '1rem' }}>Core Features</h3>
            <div className="icon-tile-grid">{DOCTOR_CORE.map(renderIconTile)}</div>
          </div>

          <div>
            <h3 style={{ marginBottom: '0.65rem', fontSize: '1rem' }}>More Tools</h3>
            <div className="icon-tile-grid">{DOCTOR_EXTRA.map(renderIconTile)}</div>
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