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
  ShieldCheck,
  Grid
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

const CORE_TILES = [
  { id: 'cases', label: 'Injury Cases', sub: 'Case Queue', icon: ClipboardList, bg: '#dbeafe', fg: '#1d4ed8' },
  { id: 'inspector', label: 'ID Lookup', sub: 'Read-Only', icon: Search, bg: '#dcfce7', fg: '#047857' },
  { id: 'doubt-ai', label: 'Study AI', sub: 'Doubts & Quiz', icon: Bot, bg: '#d1fae5', fg: '#059669' },
  { id: 'logbook', label: 'Case Log', sub: 'Doctor Notes', icon: Award, bg: '#fef3c7', fg: '#b45309' },
  { id: 'triage-drill', label: 'Triage Drill', sub: 'Red / Yellow', icon: AlertTriangle, bg: '#fee2e2', fg: '#dc2626' }
];

const EXTRA_TILES = [
  { id: 'phrases', label: 'Phrases', sub: 'Local Words', icon: Languages, bg: '#ccfbf1', fg: '#0f766e' },
  { id: 'lab-guide', label: 'Lab Guide', sub: 'Ranges & Tips', icon: BookOpen, bg: '#ede9fe', fg: '#6d28d9' },
  { id: 'desk', label: 'Student Desk', sub: 'Citizen Q&A', icon: GraduationCap, bg: '#e0f2fe', fg: '#0284c7' },
  { id: 'news-feedback', label: 'News & Help', sub: 'Alerts & App', icon: Newspaper, bg: '#ffedd5', fg: '#c2410c' }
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
  const [showMore, setShowMore] = useState(false);
  const languageObj = getLanguageByCode(language);
  const myDept = user?.profile?.specialty || 'General Medicine';

  const renderTile = (tile) => {
    const Icon = tile.icon;
    return (
      <button
        key={tile.id}
        type="button"
        className="rural-tile"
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
            <ShieldCheck size={13} /> {myDept} · Student
          </span>
          <h2 style={{ fontSize: '1.15rem', marginTop: '0.35rem' }}>
            {user?.name}
          </h2>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {user?.profile?.college || 'Medical College'} · Practice Only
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
            {showMore ? 'Hide More Tools (4)' : 'More Field Tools (4)'}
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
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Real-time filtered health & emergency alerts.</p>
                </div>
                <button type="button" className="btn-pill-primary" onClick={onOpenNews}>Open News</button>
              </div>
              <FeedbackSupportModule user={user} onDataChanged={onRefreshNotifCount} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}