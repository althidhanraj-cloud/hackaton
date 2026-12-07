import React from 'react';
import { motion } from 'framer-motion';
import {
  HeartPulse,
  Sun,
  Sparkles,
  Sunset,
  Moon,
  Accessibility,
  Siren,
  LayoutGrid,
  Activity,
  Home,
  ClipboardList,
  Bot,
  Stethoscope,
  GraduationCap
} from 'lucide-react';

export default function TopNav({
  role = 'citizen',
  activeTab,
  setActiveTab,
  theme,
  setTheme,
  reducedMotion,
  setReducedMotion,
  onOpenSOS
}) {
  const themes = [
    { id: 'morning', label: 'AM', title: 'Morning (5–11 AM)', icon: Sun },
    { id: 'afternoon', label: 'Mid', title: 'Afternoon (11 AM–4 PM)', icon: Sparkles },
    { id: 'sunset', label: 'PM', title: 'Sunset (4–7 PM)', icon: Sunset },
    { id: 'night', label: 'Night', title: 'Night (7 PM–5 AM)', icon: Moon }
  ];

  const tabsByRole = {
    citizen: [
      { id: 'home', label: 'Overview', icon: Home },
      { id: 'care', label: 'Care & Vitals', icon: Activity },
      { id: 'ai-suite', label: 'AI & Village', icon: LayoutGrid }
    ],
    student: [
      { id: 'home', label: 'Student Hub', icon: GraduationCap },
      { id: 'cases', label: 'Injury Cases', icon: ClipboardList },
      { id: 'ai-suite', label: 'Study AI', icon: Bot }
    ],
    doctor: [
      { id: 'home', label: 'Doctor Hub', icon: Stethoscope },
      { id: 'care', label: 'Clinical Queue', icon: ClipboardList },
      { id: 'ai-suite', label: 'Co-Pilot AI', icon: Bot }
    ]
  };

  const tabs = tabsByRole[role] || tabsByRole.citizen;

  return (
    <header className="pill-nav">
      {/* Brand */}
      <button
        onClick={() => setActiveTab('home')}
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--text-main)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.65rem',
          cursor: 'pointer'
        }}
      >
        <motion.div
          animate={
            reducedMotion
              ? undefined
              : { scale: [1, 1.16, 1, 1.1, 1] }
          }
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <HeartPulse size={20} />
        </motion.div>
        <div style={{ textAlign: 'left' }}>
          <div style={{ fontWeight: 800, fontSize: '1.05rem', letterSpacing: '-0.02em' }}>
            pulseX
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            Heal · Learn · Care
          </div>
        </div>
      </button>

      {/* Role-Specific Top Tabs */}
      <nav style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={active ? 'btn-pill-primary' : 'btn-pill-ghost'}
              style={{ padding: '0.5rem 0.95rem', fontSize: '0.84rem' }}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Circadian Switcher + Motion Toggle + 108 SOS */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
        <div
          style={{
            display: 'flex',
            background: 'var(--accent-soft)',
            padding: '0.22rem',
            borderRadius: '999px',
            gap: '0.15rem'
          }}
        >
          {themes.map((t) => {
            const Icon = t.icon;
            const selected = theme === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                title={t.title}
                style={{
                  border: 'none',
                  borderRadius: '999px',
                  padding: '0.35rem 0.6rem',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  background: selected ? 'var(--accent)' : 'transparent',
                  color: selected ? '#fff' : 'var(--text-main)'
                }}
              >
                <Icon size={13} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setReducedMotion(!reducedMotion)}
          className="btn-pill-ghost"
          title="Accessibility: Toggle Reduced Motion"
          style={{ padding: '0.45rem 0.75rem', fontSize: '0.76rem' }}
        >
          <Accessibility size={15} />
          <span>{reducedMotion ? 'Motion Off' : 'Motion On'}</span>
        </button>

        <button
          onClick={onOpenSOS}
          style={{
            background: '#dc2626',
            color: '#fff',
            border: 'none',
            borderRadius: '999px',
            padding: '0.5rem 0.9rem',
            fontWeight: 800,
            fontSize: '0.78rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
            boxShadow: '0 6px 16px -4px rgba(220, 38, 38, 0.5)'
          }}
        >
          <Siren size={15} />
          <span>108 SOS</span>
        </button>
      </div>
    </header>
  );
}