import React from 'react';
import { Heart, Sun, Sunset, Moon, Sparkles, EyeOff, PhoneCall } from 'lucide-react';

export default function Navbar({
  activePage,
  setActivePage,
  theme,
  setTheme,
  reducedMotion,
  setReducedMotion,
  onTriggerSOS
}) {
  const themes = [
    { id: 'morning', label: 'Morning', icon: Sun },
    { id: 'afternoon', label: 'Afternoon', icon: Sparkles },
    { id: 'sunset', label: 'Sunset', icon: Sunset },
    { id: 'night', label: 'Night', icon: Moon }
  ];

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'dashboard', label: 'Patient & Elderly' },
    { id: 'assistant', label: 'AI Tools & Voice' },
    { id: 'doctor', label: 'Doctor & Student' }
  ];

  return (
    <nav className="navbar">
      {/* Heartbeat Brand */}
      <div
        onClick={() => setActivePage('home')}
        style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', cursor: 'pointer' }}
      >
        <div
          style={{
            background: 'var(--accent-soft)',
            padding: '0.55rem',
            borderRadius: '14px',
            display: 'flex',
            color: 'var(--accent)'
          }}
        >
          <Heart className="heartbeat-icon" size={24} fill="currentColor" />
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: '1.15rem', letterSpacing: '-0.02em' }}>
            AAROGYA AI
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
            Heal. Learn. Care.
          </div>
        </div>
      </div>

      {/* Screen Navigation */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActivePage(item.id)}
            className={activePage === item.id ? 'btn-primary' : 'btn-outline'}
            style={{ padding: '0.5rem 1rem', fontSize: '0.88rem' }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Theme Engine Controls + 108 SOS */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
        <div
          style={{
            display: 'flex',
            background: 'var(--accent-soft)',
            padding: '0.25rem',
            borderRadius: '12px',
            gap: '0.2rem'
          }}
        >
          {themes.map((t) => {
            const Icon = t.icon;
            const isSelected = theme === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                title={`${t.label} Theme`}
                style={{
                  border: 'none',
                  background: isSelected ? 'var(--accent)' : 'transparent',
                  color: isSelected ? '#fff' : 'var(--text-primary)',
                  padding: '0.35rem 0.6rem',
                  borderRadius: '9px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  fontSize: '0.78rem',
                  fontWeight: 600
                }}
              >
                <Icon size={14} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setReducedMotion(!reducedMotion)}
          className="btn-outline"
          title="Toggle Reduced Motion"
          style={{ padding: '0.45rem 0.7rem', fontSize: '0.78rem' }}
        >
          <EyeOff size={15} />
          {reducedMotion ? 'Motion Off' : 'Motion On'}
        </button>

        <button
          onClick={onTriggerSOS}
          style={{
            background: '#dc2626',
            color: '#fff',
            border: 'none',
            padding: '0.5rem 0.9rem',
            borderRadius: '12px',
            fontWeight: 700,
            fontSize: '0.82rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem'
          }}
        >
          <PhoneCall size={15} />
          SOS / 108
        </button>
      </div>
    </nav>
  );
}