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
  ShieldCheck,
  Grid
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

const CORE_TILES = [
  { id: 'asha-triage', label: 'ASHA Triage', sub: 'Red / Yellow', icon: Activity, bg: '#fee2e2', fg: '#dc2626', urgent: true },
  { id: 'full-chart', label: 'Patient Chart', sub: 'Health ID', icon: Search, bg: '#dcfce7', fg: '#047857' },
  { id: 'approvals', label: 'Approvals', sub: 'Student Cases', icon: CheckCircle2, bg: '#dbeafe', fg: '#1d4ed8' },
  { id: 'copilot', label: 'Co-Pilot AI', sub: 'Notes & Care', icon: Bot, bg: '#d1fae5', fg: '#059669' },
  { id: 'referral', label: '108 Referral', sub: 'CHC / Ward', icon: PhoneCall, bg: '#fef3c7', fg: '#b45309' }
];

const EXTRA_TILES = [
  { id: 'icu-monitor', label: 'ICU Home Care', sub: 'Elder Logs', icon: Heart, bg: '#ffe4e6', fg: '#be123c' },
  { id: 'packets', label: 'Packet Check', sub: 'OTC & Diet', icon: Package, bg: '#ede9fe', fg: '#6d28d9' },
  { id: 'broadcast', label: 'PHC Alert', sub: 'Camp Notice', icon: Megaphone, bg: '#e0f2fe', fg: '#0284c7' },
  { id: 'portfolio', label: 'Stats & Help', sub: 'Summary', icon: Award, bg: '#ffedd5', fg: '#c2410c' }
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
  const [showMore, setShowMore] = useState(false);
  const languageObj = getLanguageByCode(language);
  const myDept = user?.profile?.specialty || 'General Medicine';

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
      <div className="bento-card" style={{ padding: '0.9rem 1.1rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
        <div>
          <span className="aarogya-pill">
            <ShieldCheck size={13} /> {myDept} · Doctor
          </span>
          <h2 style={{ fontSize: '1.15rem', marginTop: '0.35rem' }}>
            {user?.name}
          </h2>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {user?.profile?.hospital || 'Primary Health Centre'}
          </p>
        </div>

        <button type="button" className="btn-pill-ghost" onClick={onOpenClassicWorld}>
          Classic View
        </button>
      </div>

      {!activeModule ? (
        <>
          <div className="rural-icon-grid">
            {CORE_TILES.map(renderTile)}
          </div>

          <button
            type="button"
            className="btn-pill-ghost"
            style={{ width: '100%', minHeight: 50 }}
            onClick={() => setShowMore((prev) => !prev)}
          >
            <Grid size={18} color="var(--accent)" />
            {showMore ? 'Hide More Tools (4)' : 'More PHC Tools (4)'}
          </button>

          {showMore && (
            <div className="rural-icon-grid">
              {EXTRA_TILES.map(renderTile)}
            </div>
          )}
        </>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <button type="button" className="btn-pill-ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setActiveModule(null)}>
            <ArrowLeft size={16} /> Hub Icons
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