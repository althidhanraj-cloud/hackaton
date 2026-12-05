import React, { useState } from 'react';
import { Languages, Search } from 'lucide-react';
import { INDIAN_LANGUAGES } from '../data/indianLanguages';

export default function IndianLanguagePicker({ selectedCode, onChange }) {
  const [query, setQuery] = useState('');

  const filtered = INDIAN_LANGUAGES.filter((lang) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      lang.name.toLowerCase().includes(q) ||
      lang.native.toLowerCase().includes(q) ||
      lang.code.toLowerCase().includes(q)
    );
  });

  return (
    <div
      style={{
        background: 'var(--accent-soft)',
        border: '1px solid var(--card-border)',
        borderRadius: '18px',
        padding: '0.9rem'
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.5rem',
          marginBottom: '0.65rem'
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontWeight: 800,
            fontSize: '0.86rem'
          }}
        >
          <Languages size={16} color="var(--accent)" />
          All Indian Languages ({INDIAN_LANGUAGES.length - 1} Scheduled + English)
        </span>

        <div style={{ position: 'relative', minWidth: 190 }}>
          <Search
            size={14}
            style={{
              position: 'absolute',
              left: 10,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)'
            }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search language..."
            style={{
              width: '100%',
              padding: '0.38rem 0.7rem 0.38rem 1.9rem',
              borderRadius: '999px',
              border: '1px solid var(--card-border)',
              background: 'var(--card-solid)',
              color: 'var(--text-main)',
              fontSize: '0.78rem'
            }}
          />
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          gap: '0.38rem',
          flexWrap: 'wrap',
          maxHeight: 132,
          overflowY: 'auto',
          paddingRight: '0.2rem'
        }}
      >
        {filtered.map((lang) => {
          const active = lang.code === selectedCode;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => onChange(lang.code)}
              className={active ? 'btn-pill-primary' : 'btn-pill-ghost'}
              style={{ padding: '0.34rem 0.72rem', fontSize: '0.76rem' }}
            >
              <span>{lang.name}</span>
              <span style={{ opacity: 0.85 }}>· {lang.native}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}