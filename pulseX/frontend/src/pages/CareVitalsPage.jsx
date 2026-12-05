import React, { useState, useRef } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import {
  Droplets,
  Footprints,
  Pill,
  Volume2,
  Mic,
  MicOff,
  HeartPulse,
  CheckCircle2,
  Circle,
  AlertTriangle
} from 'lucide-react';
import {
  RoboticReveal,
  MagneticTiltCard,
  ReadinessGauge
} from '../components/MotionPrimitives';

const WEEKLY_VITALS = [
  { day: 'Mon', bpSys: 124, sugar: 118, spo2: 98 },
  { day: 'Tue', bpSys: 121, sugar: 114, spo2: 98 },
  { day: 'Wed', bpSys: 126, sugar: 122, spo2: 97 },
  { day: 'Thu', bpSys: 119, sugar: 110, spo2: 99 },
  { day: 'Fri', bpSys: 122, sugar: 115, spo2: 98 },
  { day: 'Sat', bpSys: 118, sugar: 109, spo2: 98 },
  { day: 'Sun', bpSys: 120, sugar: 112, spo2: 98 }
];

const INITIAL_HABITS = [
  { id: 'water', label: 'Drink 8 glasses of clean water', points: 8, done: true },
  { id: 'walk', label: '25-minute morning or evening walk', points: 8, done: true },
  { id: 'meds', label: 'Take prescribed morning & evening tablets', points: 10, done: false },
  { id: 'meal', label: 'Eat balanced local meal (Ragi / Dal / Greens)', points: 8, done: false }
];

const VOICE_SAMPLES = {
  en: {
    greeting: 'Namaste! How is your energy, sleep, or chest comfort feeling today?',
    locale: 'en-IN',
    sampleReply:
      'Educational guidance: Mild fatigue can come from dehydration or missed meals. If you feel chest pain, severe breathlessness, or dizziness, tap 108 SOS immediately.'
  },
  te: {
    greeting: 'నమస్కారం! ఈరోజు మీ శక్తి, నిద్ర లేదా శ్వాస ఎలా ఉన్నాయి?',
    locale: 'te-IN',
    sampleReply:
      'సమాచారం కోసం మాత్రమే: నీరు తక్కువ తాగడం వల్ల నీరసం రావచ్చు. ఛాతీ నొప్పి, తీవ్రమైన శ్వాస ఆడకపోవడం లేదా తలతిరగడం ఉంటే వెంటనే 108 కు కాల్ చేయండి.'
  },
  hi: {
    greeting: 'नमस्ते! आज आपकी ऊर्जा, नींद या सांस लेने में कोई परेशानी तो नहीं है?',
    locale: 'hi-IN',
    sampleReply:
      'केवल जानकारी के लिए: कम पानी पीने से थकान हो सकती है। सीने में दर्द, तेज़ सांस फूलना या चक्कर आने पर तुरंत 108 पर कॉल करें।'
  }
};

export default function CareVitalsPage({ reducedMotion, onOpenSOS }) {
  const [habits, setHabits] = useState(INITIAL_HABITS);
  const [metricView, setMetricView] = useState('bpSys');
  const [lang, setLang] = useState('en');
  const [question, setQuestion] = useState('');
  const [assistantReply, setAssistantReply] = useState(VOICE_SAMPLES.en.sampleReply);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const completedPoints = habits.reduce((sum, h) => (h.done ? sum + h.points : sum), 0);
  const readinessScore = Math.min(100, 66 + completedPoints);

  const toggleHabit = (id) => {
    setHabits((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const handleLanguageChange = (nextLang) => {
    setLang(nextLang);
    setAssistantReply(VOICE_SAMPLES[nextLang].sampleReply);
  };

  const buildReplyForText = (text) => {
    const clean = text.trim();
    if (!clean) return;
    setAssistantReply(
      `${VOICE_SAMPLES[lang].sampleReply} (Heard/Topic: "${clean}" — confirm personal symptoms with a qualified doctor.)`
    );
  };

  const handleAsk = (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    buildReplyForText(question);
    setQuestion('');
  };

  const handleToggleMic = () => {
    const SpeechRec =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRec) {
      setAssistantReply(
        'Voice input is not supported in this browser. Type your question or try Chrome/Edge on mobile or desktop.'
      );
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = VOICE_SAMPLES[lang].locale;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognition.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript || '';
      setQuestion(spoken);
      buildReplyForText(spoken);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleSpeak = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(assistantReply);
      utter.lang = VOICE_SAMPLES[lang].locale;
      window.speechSynthesis.speak(utter);
    }
  };

  return (
    <div className="main-wrapper">
      {/* Top Row: Readiness Score + Daily Habit Check-In */}
      <section className="bento-hero-grid" style={{ marginBottom: '1.5rem' }}>
        <MagneticTiltCard
          reducedMotion={reducedMotion}
          style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}
        >
          <ReadinessGauge score={readinessScore} label="Live Care Readiness" />
          <div style={{ flex: 1, minWidth: 210 }}>
            <span
              style={{
                background: 'var(--accent-soft)',
                color: 'var(--accent)',
                padding: '0.3rem 0.75rem',
                borderRadius: '999px',
                fontSize: '0.75rem',
                fontWeight: 700
              }}
            >
              24/7 Elderly & Family Companion
            </span>
            <h1 style={{ fontSize: '1.55rem', fontWeight: 800, marginTop: '0.6rem' }}>
              Daily Care & Vitals Check-In
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.55, marginTop: '0.35rem' }}>
              Tap daily habits below to see your readiness score update. Designed to support elderly
              routines and prevent missed medications.
            </p>
          </div>
        </MagneticTiltCard>

        <MagneticTiltCard reducedMotion={reducedMotion}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Today&apos;s Care Checklist</h2>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent)' }}>
              {habits.filter((h) => h.done).length}/{habits.length} Done
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {habits.map((h) => (
              <button
                key={h.id}
                onClick={() => toggleHabit(h.id)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  background: h.done ? 'var(--accent-soft)' : 'var(--card-solid)',
                  border: '1px solid var(--card-border)',
                  borderRadius: '14px',
                  padding: '0.7rem 0.9rem',
                  color: 'var(--text-main)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.6rem',
                  fontSize: '0.88rem',
                  fontWeight: 600
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                  {h.done ? (
                    <CheckCircle2 size={18} color="var(--accent)" />
                  ) : (
                    <Circle size={18} color="var(--text-muted)" />
                  )}
                  <span>{h.label}</span>
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 700 }}>
                  +{h.points}
                </span>
              </button>
            ))}
          </div>
        </MagneticTiltCard>
      </section>

      {/* Middle Row: 7-Day Health Trend Chart */}
      <RoboticReveal reducedMotion={reducedMotion} style={{ marginBottom: '1.5rem' }}>
        <MagneticTiltCard reducedMotion={reducedMotion}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginBottom: '1rem'
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                7-Day Health Trend Visualization
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                Track patterns over time instead of looking at isolated single readings.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {[
                { id: 'bpSys', label: 'BP Systolic (mmHg)' },
                { id: 'sugar', label: 'Blood Sugar (mg/dL)' },
                { id: 'spo2', label: 'Oxygen SpO₂ (%)' }
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMetricView(m.id)}
                  className={metricView === m.id ? 'btn-pill-primary' : 'btn-pill-ghost'}
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_VITALS} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="vitalAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="var(--accent)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" />
                <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} domain={['auto', 'auto']} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--card-solid)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '12px',
                    color: 'var(--text-main)'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey={metricView}
                  stroke="var(--accent)"
                  strokeWidth={3}
                  fill="url(#vitalAreaFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </MagneticTiltCard>
      </RoboticReveal>

      {/* Bottom Row: Multilingual Voice Companion + Quick Vitals Summary */}
      <RoboticReveal reducedMotion={reducedMotion} delay={0.08}>
        <div className="bento-2-col">
          <MagneticTiltCard reducedMotion={reducedMotion}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>
                Multilingual Voice Companion
              </h3>
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                {[
                  { id: 'en', label: 'English' },
                  { id: 'te', label: 'తెలుగు' },
                  { id: 'hi', label: 'हिन्दी' }
                ].map((l) => (
                  <button
                    key={l.id}
                    onClick={() => handleLanguageChange(l.id)}
                    className={lang === l.id ? 'btn-pill-primary' : 'btn-pill-ghost'}
                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            <p style={{ fontSize: '0.88rem', fontWeight: 600, marginTop: '0.85rem' }}>
              {VOICE_SAMPLES[lang].greeting}
            </p>

            <div
              style={{
                background: 'var(--accent-soft)',
                borderRadius: '14px',
                padding: '0.85rem',
                marginTop: '0.7rem',
                fontSize: '0.86rem',
                lineHeight: 1.55
              }}
            >
              {assistantReply}
            </div>

            <form onSubmit={handleAsk} style={{ display: 'flex', gap: '0.45rem', marginTop: '0.85rem', flexWrap: 'wrap' }}>
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Speak or type a wellness question..."
                style={{
                  flex: 1,
                  minWidth: 160,
                  padding: '0.6rem 0.9rem',
                  borderRadius: '999px',
                  border: '1px solid var(--card-border)',
                  background: 'var(--card-solid)',
                  color: 'var(--text-main)',
                  fontSize: '0.86rem'
                }}
              />
              <button
                type="button"
                onClick={handleToggleMic}
                className={listening ? 'btn-pill-primary' : 'btn-pill-ghost'}
                title={listening ? 'Stop Listening' : 'Speak into Microphone'}
                style={{ padding: '0.6rem 0.85rem' }}
              >
                {listening ? <MicOff size={16} /> : <Mic size={16} />}
              </button>
              <button type="submit" className="btn-pill-primary" style={{ padding: '0.6rem 1rem', fontSize: '0.82rem' }}>
                Ask
              </button>
              <button
                type="button"
                onClick={handleSpeak}
                className="btn-pill-ghost"
                title="Read Aloud"
                style={{ padding: '0.6rem 0.85rem' }}
              >
                <Volume2 size={16} />
              </button>
            </form>
          </MagneticTiltCard>

          <MagneticTiltCard reducedMotion={reducedMotion}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.8rem' }}>
              Latest Recorded Snapshots
            </h3>
            <div className="bento-2-col" style={{ gap: '0.75rem' }}>
              <div style={{ background: 'var(--accent-soft)', padding: '0.85rem', borderRadius: '16px' }}>
                <HeartPulse size={18} color="var(--accent)" />
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>Blood Pressure</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>120 / 78 mmHg</div>
              </div>
              <div style={{ background: 'var(--accent-soft)', padding: '0.85rem', borderRadius: '16px' }}>
                <Droplets size={18} color="var(--accent)" />
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>Fasting Sugar</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>112 mg/dL</div>
              </div>
              <div style={{ background: 'var(--accent-soft)', padding: '0.85rem', borderRadius: '16px' }}>
                <Footprints size={18} color="var(--accent)" />
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>Daily Movement</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>4,850 Steps</div>
              </div>
              <div style={{ background: 'var(--accent-soft)', padding: '0.85rem', borderRadius: '16px' }}>
                <AlertTriangle size={18} color="#dc2626" />
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>Urgent Help</div>
                <button
                  onClick={onOpenSOS}
                  style={{
                    marginTop: '0.25rem',
                    background: '#dc2626',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '999px',
                    padding: '0.3rem 0.75rem',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Open SOS / 108
                </button>
              </div>
            </div>
          </MagneticTiltCard>
        </div>
      </RoboticReveal>
    </div>
  );
}