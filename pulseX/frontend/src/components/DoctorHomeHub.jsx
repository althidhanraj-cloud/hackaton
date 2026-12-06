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
  { id: 'asha-triage', title: 'Traffic-Light Triage & ASHA Sync', desc: 'Auto-sorts village vitals into Red (urgent), Yellow (PHC) & Green.', icon: Activity },
  { id: 'full-chart', title: 'Citizen Health ID Full Chart', desc: 'Read separated Conditions, Vitals, Reports & post Clinical Remarks.', icon: Search },
  { id: 'approvals', title: 'Student & Injury Approval Queue', desc: '1-click Approve or Request Revision on student cases & consults.', icon: CheckCircle2 },
  { id: 'copilot', title: 'Clinical Co-Pilot AI', desc: 'Summarize long histories & draft Telugu/Hindi patient counseling notes.', icon: Bot },
  { id: 'referral', title: '108 / Higher-Centre Referral Card', desc: 'Generate structured referral handoff summary for CHC/District hospitals.', icon: PhoneCall }
];

const DOCTOR_EXTRA = [
  { id: 'icu-monitor', title: 'Special Care (Post-ICU) Monitor', desc: 'Inspect home-care SpO₂ & fever logs submitted by elder caregivers.', icon: Heart },
  { id: 'packets', title: 'Village Packet & OTC Checker', desc: 'Quick sodium/sugar/NSAID safety lookup for common rural packets.', icon: Package },
  { id: 'broadcast', title: 'PHC Camp & Alert Broadcaster', desc: 'Push verified health camps & dengue advisories to Citizen News.', icon: Megaphone },
  { id: 'portfolio', title: 'Doctor Portfolio & Feedback', desc: 'Track department approvals & submit platform feedback.', icon: Award }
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

  return (
    <div className="main-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="bento-card" style={{ padding: '1.1rem 1.35rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <div>
          <span className="aarogya-pill">
            <ShieldCheck size={13} /> Doctor Portal · {myDept} · Demo Verified
          </span>
          <h2 style={{ fontSize: '1.2rem', marginTop: '0.45rem' }}>
            {user?.name} — {user?.profile?.hospital || 'Primary Health Centre'}
          </h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Designed for fast rural triage, student oversight & zero documentation clutter.
          </p>
        </div>

        <button type="button" className="btn-pill-ghost" onClick={onOpenClassicWorld}>
          Open Classic Doctor World
        </button>
      </div>

      {!activeModule ? (
        <>
          <div>
            <h3 style={{ marginBottom: '0.75rem', fontSize: '1.08rem' }}>Core Clinical & Triage Features (5)</h3>
            <div className="bento-3-col">
              {DOCTOR_CORE.map((tile) => {
                const Icon = tile.icon;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    className="bento-card"
                    onClick={() => setActiveModule(tile.id)}
                    style={{ textAlign: 'left', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '0.45rem', color: 'inherit' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Icon size={20} color="var(--accent)" />
                      <strong style={{ fontSize: '0.96rem' }}>{tile.title}</strong>
                    </div>
                    <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>{tile.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h3 style={{ marginBottom: '0.75rem', fontSize: '1.08rem' }}>Extra PHC & Community Tools (4)</h3>
            <div className="bento-2-col">
              {DOCTOR_EXTRA.map((tile) => {
                const Icon = tile.icon;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    className="bento-card"
                    onClick={() => setActiveModule(tile.id)}
                    style={{ textAlign: 'left', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '0.45rem', color: 'inherit' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Icon size={19} color="var(--accent-2)" />
                      <strong style={{ fontSize: '0.95rem' }}>{tile.title}</strong>
                    </div>
                    <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>{tile.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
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