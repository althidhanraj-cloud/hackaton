import React, { useState } from 'react';
import IdBarcode from './IdBarcode';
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
  { id: 'cases', title: 'Injury Cases', desc: 'Analyze real citizen minor injuries & submit notes.', icon: ClipboardList },
  { id: 'inspector', title: 'ID Inspector', desc: 'Read-only Citizen Health ID record viewer.', icon: Search },
  { id: 'doubt-ai', title: 'pulseX Study AI', desc: 'Clinical reasoning, viva questions & explanations.', icon: Bot },
  { id: 'logbook', title: 'Case Logbook', desc: 'Track doctor approvals & clinical feedback.', icon: Award },
  { id: 'triage-drill', title: 'Triage Drill', desc: 'Practice Red / Yellow / Green rural triage.', icon: AlertTriangle }
];

const STUDENT_EXTRA = [
  { id: 'phrases', title: 'Phrase Helper', desc: 'Local village symptom phrases & translations.', icon: Languages },
  { id: 'lab-guide', title: 'Lab Guide', desc: 'Normal lab ranges & rural caution flags.', icon: BookOpen },
  { id: 'desk', title: 'Student Desk', desc: 'Answer citizen health awareness questions.', icon: GraduationCap },
  { id: 'news-feedback', title: 'News & Feedback', desc: 'Live medical alerts & pulseX support.', icon: Newspaper }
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
  const studentIdValue =
    user?.studentId ||
    user?.healthId ||
    `PLX-STU-${(user?.name || 'MBBS').replace(/[^A-Za-z0-9]/g, '').slice(0, 5).toUpperCase()}-2026`;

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
      <div
        className="bento-card"
        style={{
          padding: '1rem 1.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.9rem',
          alignItems: 'center'
        }}
      >
        <div>
          <span className="aarogya-pill">
            <ShieldCheck size={13} /> pulseX · {myDept} · Student
          </span>
          <h2 style={{ fontSize: '1.18rem', marginTop: '0.35rem' }}>
            {user?.name} — {user?.profile?.college || 'pulseX Medical Student Hub'}
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            {user?.profile?.courseYear || 'Medical Trainee'} · ID: {studentIdValue}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
          <IdBarcode value={studentIdValue} label="pulseX Student ID" />

          <button type="button" className="btn-pill-ghost" onClick={onOpenClassicWorld}>
            Open Classic Student World
          </button>
        </div>
      </div>

      {!activeModule ? (
        <>
          <div>
            <h3 style={{ marginBottom: '0.7rem', fontSize: '1rem' }}>Core Features</h3>
            <div style={gridStyle}>{STUDENT_CORE.map(renderCard)}</div>
          </div>

          <div>
            <h3 style={{ marginBottom: '0.7rem', fontSize: '1rem' }}>More Tools</h3>
            <div style={gridStyle}>{STUDENT_EXTRA.map(renderCard)}</div>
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
            <ArrowLeft size={16} /> Back to Student Hub
          </button>

          {activeModule === 'cases' && (
            <StudentCaseQueueModule user={user} onDataChanged={onRefreshNotifCount} />
          )}
          {activeModule === 'inspector' && <StudentHealthIdInspectorModule />}
          {activeModule === 'doubt-ai' && (
            <StudentDoubtAiModule user={user} languageObj={languageObj} />
          )}
          {activeModule === 'logbook' && <StudentLogbookModule user={user} cases={cases} />}
          {activeModule === 'triage-drill' && <StudentTriageDrillModule />}
          {activeModule === 'phrases' && <StudentPhraseHelperModule />}
          {activeModule === 'lab-guide' && <StudentLabCautionModule />}
          {activeModule === 'desk' && (
            <StudentDeskReplyModule user={user} onDataChanged={onRefreshNotifCount} />
          )}
          {activeModule === 'news-feedback' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div
                className="bento-card"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.6rem'
                }}
              >
                <div>
                  <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Newspaper size={18} color="var(--accent)" /> Live Medical & Accident News
                  </h4>
                </div>
                <button type="button" className="btn-pill-primary" onClick={onOpenNews}>
                  Open Live News
                </button>
              </div>
              <FeedbackSupportModule user={user} onDataChanged={onRefreshNotifCount} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}