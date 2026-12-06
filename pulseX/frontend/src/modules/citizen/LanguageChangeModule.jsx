import React from 'react';
import { Languages, CheckCircle2 } from 'lucide-react';
import IndianLanguagePicker from '../../components/IndianLanguagePicker';
import { getLanguageByCode } from '../../data/indianLanguages';

export default function LanguageChangeModule({
  language,
  onChangeLanguage,
  onToggleLanguagePicker
}) {
  const activeLang = getLanguageByCode(language);

  const handleSelect = (code) => {
    if (onChangeLanguage) {
      onChangeLanguage(code);
    } else {
      onToggleLanguagePicker?.();
    }
  };

  return (
    <div className="bento-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
        <Languages size={22} color="var(--accent)" />
        <div>
          <h3>Language Change — All 22 Scheduled Indian Languages + English</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Changing your language updates greetings, menus & AI replies immediately without touching any medical records.
          </p>
        </div>
      </div>

      <div className="aarogya-info-box">
        <CheckCircle2 size={17} color="#10b981" />
        <span>
          Active Language: <strong>{activeLang.name} ({activeLang.native})</strong> — {activeLang.greeting}
        </span>
      </div>

      <IndianLanguagePicker selectedCode={language} onChange={handleSelect} />
    </div>
  );
}