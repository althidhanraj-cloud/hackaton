import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Mic,
  FileSearch,
  WifiOff,
  MapPin,
  HeartHandshake,
  ShieldCheck,
  Users,
  Stethoscope,
  GraduationCap,
  Activity,
  Sparkles
} from 'lucide-react';
import {
  RoboticReveal,
  MagneticTiltCard,
  ReadinessGauge
} from '../components/MotionPrimitives';

const BODY_SYSTEMS = {
  cardio: {
    title: 'Heart & Circulation Overview',
    metric: 'SpO₂ 97% · 72 BPM',
    status: 'Vitals in optimal baseline range',
    note: 'Daily 25-minute brisk walk and reduced evening salt intake support steady blood pressure.'
  },
  respiratory: {
    title: 'Lung & Oxygen Readiness',
    metric: 'SpO₂ 97% · Steady Rhythm',
    status: 'Clear respiratory pattern',
    note: 'Early check-ins help rural families catch breathlessness or seasonal fever warning signs early.'
  },
  nutrition: {
    title: 'Rural Diet & Hydration',
    metric: 'Ragi · Dal · Greens · 2.4L',
    status: 'Balanced local micronutrient mix',
    note: 'Affordable village staples like ragi malt, moong dal, groundnuts, and leafy greens sustain daily energy.'
  }
};

export default function HomePage({ setActiveTab, theme, reducedMotion }) {
  const [selectedSystem, setSelectedSystem] = useState('cardio');
  const activeSystem = BODY_SYSTEMS[selectedSystem];

  const timeGreeting = {
    morning: 'Morning Care Window · Fresh Vitals & Habit Check',
    afternoon: 'Afternoon Window · Hydration & Rural Clinic Access',
    sunset: 'Sunset Window · Evening Tablets & Family Check-In',
    night: 'Night Window · 24/7 Elderly SOS & Offline Sync Ready'
  };

  return (
    <div className="main-wrapper">
      {/* Top Bento Hero + Live Readiness Panel */}
      <section className="bento-hero-grid" style={{ marginBottom: '1.5rem' }}>
        <MagneticTiltCard
          reducedMotion={reducedMotion}
          style={{
            background: 'var(--hero-surface)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: 370
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.35rem 0.85rem',
                borderRadius: '999px',
                background: 'rgba(255, 255, 255, 0.72)',
                color: '#0f172a',
                fontSize: '0.78rem',
                fontWeight: 700,
                marginBottom: '1rem'
              }}
            >
              <Sparkles size={14} /> {timeGreeting[theme]}
            </span>

            <motion.h1
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              style={{
                fontSize: 'clamp(2rem, 4.2vw, 3.25rem)',
                fontWeight: 800,
                lineHeight: 1.08,
                letterSpacing: '-0.03em',
                color: '#0f172a',
                maxWidth: '18ch'
              }}
            >
              Next-Generation Care for Every Village & Family.
            </motion.h1>

            <p
              style={{
                marginTop: '0.9rem',
                fontSize: '0.98rem',
                lineHeight: 1.6,
                color: '#1e293b',
                maxWidth: '54ch'
              }}
            >
              AAROGYA AI unifies voice guidance in Telugu, Hindi, and English, simplified lab &
              X-ray explanations, offline ASHA vitals logging, Elderly SOS, and doctor-supervised
              medical learning in one cohesive workspace.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1.5rem' }}>
            <button className="btn-pill-primary" onClick={() => setActiveTab('care')}>
              <span>Open Patient & Elderly Care</span>
              <ArrowUpRight size={17} />
            </button>
            <button className="btn-pill-ghost" onClick={() => setActiveTab('ai-suite')}>
              <span>Launch AI & Village Tools</span>
            </button>
          </div>
        </MagneticTiltCard>

        {/* Interactive Condition & Readiness Card */}
        <MagneticTiltCard
          reducedMotion={reducedMotion}
          style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase' }}>
                Interactive Condition Guide
              </div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: '0.15rem' }}>
                {activeSystem.title}
              </h2>
            </div>
            <span
              style={{
                background: 'var(--accent-soft)',
                color: 'var(--accent)',
                padding: '0.35rem 0.75rem',
                borderRadius: '999px',
                fontSize: '0.78rem',
                fontWeight: 800
              }}
            >
              {activeSystem.metric}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
            <ReadinessGauge score={92} label="Wellness Index" />
            <div style={{ flex: 1, minWidth: 180 }}>
              <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: '0.35rem' }}>
                {activeSystem.status}
              </div>
              <p style={{ fontSize: '0.86rem', lineHeight: 1.55, color: 'var(--text-muted)' }}>
                {activeSystem.note}
              </p>
            </div>
          </div>

          {/* System Selector Pills */}
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {[
              { id: 'cardio', label: 'Heart & BP' },
              { id: 'respiratory', label: 'SpO₂ & Lungs' },
              { id: 'nutrition', label: 'Village Diet' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setSelectedSystem(item.id)}
                className={selectedSystem === item.id ? 'btn-pill-primary' : 'btn-pill-ghost'}
                style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
              >
                <Activity size={13} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </MagneticTiltCard>
      </section>

      {/* Scroll-Revealed Audience Portals */}
      <RoboticReveal reducedMotion={reducedMotion} style={{ marginBottom: '1.75rem' }}>
        <div style={{ marginBottom: '0.85rem' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Audience Experiences</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Tailored workflows for rural families & seniors, doctors & ASHA workers, and supervised medical students.
          </p>
        </div>

        <div className="bento-3-col">
          <MagneticTiltCard
            reducedMotion={reducedMotion}
            onClick={() => setActiveTab('care')}
            style={{ cursor: 'pointer' }}
          >
            <Users color="var(--accent)" size={24} />
            <h3 style={{ marginTop: '0.75rem', fontSize: '1.1rem' }}>Families & Elderly Care</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.55, marginTop: '0.35rem' }}>
              Daily companion check-ins, tablet reminders, BP/Sugar/SpO₂ trend charts, local diet
              guidance, and instant SOS alerts.
            </p>
          </MagneticTiltCard>

          <MagneticTiltCard
            reducedMotion={reducedMotion}
            onClick={() => setActiveTab('clinical')}
            style={{ cursor: 'pointer' }}
          >
            <Stethoscope color="var(--accent)" size={24} />
            <h3 style={{ marginTop: '0.75rem', fontSize: '1.1rem' }}>Doctors & ASHA Offline Sync</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.55, marginTop: '0.35rem' }}>
              Record village measurements offline, sync automatically when connected, review trends,
              and approve supervised notes.
            </p>
          </MagneticTiltCard>

          <MagneticTiltCard
            reducedMotion={reducedMotion}
            onClick={() => setActiveTab('clinical')}
            style={{ cursor: 'pointer' }}
          >
            <GraduationCap color="var(--accent)" size={24} />
            <h3 style={{ marginTop: '0.75rem', fontSize: '1.1rem' }}>Supervised Medical Students</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.55, marginTop: '0.35rem' }}>
              Study anonymized rural cases, prepare structured observations, and route every note for
              doctor sign-off with zero independent prescribing.
            </p>
          </MagneticTiltCard>
        </div>
      </RoboticReveal>

      {/* Scroll-Revealed Core Capabilities Bento */}
      <RoboticReveal reducedMotion={reducedMotion} delay={0.08}>
        <div style={{ marginBottom: '0.85rem' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Core Platform Capabilities</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Designed for low-bandwidth reliability, local languages, and safe human-in-the-loop guidance.
          </p>
        </div>

        <div className="bento-3-col">
          {[
            {
              icon: Mic,
              title: 'Voice-First Multilingual AI',
              desc: 'Speaks and listens in Telugu, Hindi, and English with emergency red-flag awareness.'
            },
            {
              icon: FileSearch,
              title: 'Report, X-Ray & Injury Helper',
              desc: 'Breaks down lab terms, packaged food labels, and visible injury warning signs clearly.'
            },
            {
              icon: WifiOff,
              title: 'Offline-First Records & Sync',
              desc: 'Captures patient vitals without internet and syncs reliably once connectivity returns.'
            },
            {
              icon: MapPin,
              title: 'Village Health & PHC Locator',
              desc: 'Maps nearby Primary Health Centres, government hospitals, and medical stores.'
            },
            {
              icon: HeartHandshake,
              title: 'Elderly SOS & Family Alerts',
              desc: 'Fast emergency trigger with family notifications and direct 108 ambulance access.'
            },
            {
              icon: ShieldCheck,
              title: 'Strict Clinical Safety & Privacy',
              desc: 'Educational guidance only—qualified doctors verify clinical notes and records stay consent-gated.'
            }
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <MagneticTiltCard key={feat.title} reducedMotion={reducedMotion}>
                <Icon color="var(--accent)" size={22} />
                <h4 style={{ marginTop: '0.65rem', fontSize: '1rem' }}>{feat.title}</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', lineHeight: 1.5, marginTop: '0.3rem' }}>
                  {feat.desc}
                </p>
              </MagneticTiltCard>
            );
          })}
        </div>
      </RoboticReveal>
    </div>
  );
}