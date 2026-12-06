import React, { useState } from 'react';
import {
  ClipboardList,
  Search,
  Bot,
  Award,
  AlertTriangle,
  Languages,
  BookOpen,
  GraduationCap,
  Newspaper,
  MessageSquare,
  ArrowLeft,
  ShieldCheck
} from 'lucide-react';
import { getLanguageByCode } from '../data/indianLanguages';
import {
  StudentCaseQueueModule,
  StudentHealthIdInspectorModule,
  StudentDoubtAiModule,
  StudentLogbookModule,
  StudentTriageDrillModule,
  StudentPhraseHelperModule,
  StudentLabCautionModule,
  StudentDeskReplyModule
} from '../modules/student/StudentHubModules';
import FeedbackSupportModule from '../modules/citizen/FeedbackSupportModule';

const STUDENT_CORE = [
  { id: 'cases', title: 'Real Rural & Injury Case Queue', desc: 'Analyze anonymized citizen cuts & health issues matched to your department.', icon: ClipboardList },
  { id: 'inspector', title: 'Citizen Health ID Inspector', desc: 'Read-only study of linked Conditions, Vitals & Reports (zero prescribing).', icon: Search },
  { id: 'doubt-ai', title: 'Study & Doubt AI + Quizzer', desc: 'Compare messy rural reality vs textbooks and practice viva reasoning.', icon: Bot },
  { id: 'logbook', title: 'Doctor Feedback & Case Logbook', desc: 'Track submitted observations, solved-case count & supervising revisions.', icon: Award },
  { id: 'triage-drill', title: 'Red-Flag Triage Drill', desc: 'Practice Green / Yellow / Red (108) rural escalation decisions.', icon: AlertTriangle }
];

const STUDENT_EXTRA = [
  { id: 'phrases', title: 'Patient Phrase Helper', desc: 'Ask respectful symptom questions in Telugu, Hindi, Tamil & English.', icon: Languages },
  { id: 'lab-guide', title: 'Offline Lab & Caution Guide', desc: 'Quick normal ranges & rural contraindications (NSAIDs, tea + iron).', icon: BookOpen },
  { id: 'desk', title: 'Student Support Desk', desc: 'Answer Citizen educational doubts under doctor visibility.', icon: GraduationCap },
  { id: 'news-feedback', title: 'Medical News & Feedback', desc: 'Open live filtered medical/accident news or submit app feedback.', icon: Newspaper }
];

export default function StudentHomeHub({
  user,
  language,
  cases,
  onOpenNews,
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
            <ShieldCheck size={13} /> Student Workspace · {myDept} · Non-Prescriptive Mode
          </span>
          <h2 style={{ fontSize: '1.2rem', marginTop: '0.45rem' }}>
            {user?.name} — {user?.profile?.college || 'Medical Student Hub'}
          </h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Built for real rural posting challenges — consumer clutter removed.
          </p>
        </div>

        <button type="button" className="btn-pill-ghost" onClick={onOpenClassicWorld}>
          Open Classic Student World
        </button>
      </div>

      {!activeModule ? (
        <>
          <div>
            <h3 style={{ marginBottom: '0.75rem', fontSize: '1.08rem' }}>Core Clinical Learning Features (5)</h3>
            <div className="bento-3-col">
              {STUDENT_CORE.map((tile) => {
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
            <h3 style={{ marginBottom: '0.75rem', fontSize: '1.08rem' }}>Extra Field & Study Tools (4)</h3>
            <div className="bento-2-col">
              {STUDENT_EXTRA.map((tile) => {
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
            <ArrowLeft size={16} /> Back to Student Hub
          </button>

          {activeModule === 'cases' && <StudentCaseQueueModule user={user} onDataChanged={onRefreshNotifCount} />}
          {activeModule === 'inspector' && <StudentHealthIdInspectorModule />}
          {activeModule === 'doubt-ai' && <StudentDoubtAiModule user={user} languageObj={languageObj} />}
          {activeModule === 'logbook' && <StudentLogbookModule user={user} cases={cases} />}
          {activeModule === 'triage-drill' && <StudentTriageDrillModule />}
          {activeModule === 'phrases' && <StudentPhraseHelperModule />}
          {activeModule === 'lab-guide' && <StudentLabCautionModule />}
          {activeModule === 'desk' && <StudentDeskReplyModule user={user} onDataChanged={onRefreshNotifCount} />}
          {activeModule === 'news-feedback' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="bento-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
                <div>
                  <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Newspaper size={18} color="var(--accent)" /> Live Medical & Nearby Accident News
                  </h4>
                  <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>Check real-time filtered health bulletins & community accident alerts.</p>
                </div>
                <button type="button" className="btn-pill-primary" onClick={onOpenNews}>Open Live News</button>
              </div>
              <FeedbackSupportModule user={user} onDataChanged={onRefreshNotifCount} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}