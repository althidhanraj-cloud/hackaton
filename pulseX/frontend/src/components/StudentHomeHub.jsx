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
  { id: 'cases', title: 'Injury Cases', icon: ClipboardList },
  { id: 'inspector', title: 'ID Inspector', icon: Search },
  { id: 'doubt-ai', title: 'Study AI', icon: Bot },
  { id: 'logbook', title: 'Case Logbook', icon: Award },
  { id: 'triage-drill', title: 'Triage Drill', icon: AlertTriangle }
];

const STUDENT_EXTRA = [
  { id: 'phrases', title: 'Phrase Helper', icon: Languages },
  { id: 'lab-guide', title: 'Lab Guide', icon: BookOpen },
  { id: 'desk', title: 'Student Desk', icon: GraduationCap },
  { id: 'news-feedback', title: 'News & Feedback', icon: Newspaper }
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
            <ShieldCheck size={13} /> {myDept} · Student
          </span>
          <h2 style={{ fontSize: '1.15rem', marginTop: '0.35rem' }}>
            {user?.name} — {user?.profile?.college || 'Medical Student Hub'}
          </h2>
        </div>

        <button type="button" className="btn-pill-ghost" onClick={onOpenClassicWorld}>
          Open Classic Student World
        </button>
      </div>

      {!activeModule ? (
        <>
          <div>
            <h3 style={{ marginBottom: '0.65rem', fontSize: '1rem' }}>Core Features</h3>
            <div className="icon-tile-grid">{STUDENT_CORE.map(renderIconTile)}</div>
          </div>

          <div>
            <h3 style={{ marginBottom: '0.65rem', fontSize: '1rem' }}>More Tools</h3>
            <div className="icon-tile-grid">{STUDENT_EXTRA.map(renderIconTile)}</div>
          </div>
        </>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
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
                    <Newspaper size={18} color="var(--accent)" /> Live Medical & Accident News
                  </h4>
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