import React, { useState, useRef, useEffect } from 'react';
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
  Volume2,
  Mic,
  MicOff,
  HeartPulse,
  CheckCircle2,
  Circle,
  AlertTriangle,
  Plus,
  Trash2,
  Edit3,
  Check,
  UserCheck
} from 'lucide-react';
import {
  RoboticReveal,
  MagneticTiltCard,
  ReadinessGauge
} from '../components/MotionPrimitives';
import { askHybridHealthAi } from '../data/linkedHealthChain';
import { getLanguageByCode } from '../data/indianLanguages';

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
  { id: 'water', label: 'Drink 8 glasses of clean water', done: true },
  { id: 'walk', label: '25-minute morning or evening walk', done: true },
  { id: 'meds', label: 'Take prescribed morning & evening tablets', done: false },
  { id: 'meal', label: 'Eat balanced local meal (Ragi / Dal / Greens)', done: false }
];

const HABIT_STORAGE_KEY = 'pulsex_editable_checklist_v1';

export default function CareVitalsPage({ reducedMotion, onOpenSOS }) {
  const [habits, setHabits] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(HABIT_STORAGE_KEY) || 'null');
      return Array.isArray(saved) && saved.length ? saved : INITIAL_HABITS;
    } catch {
      return INITIAL_HABITS;
    }
  });
  const [newTaskText, setNewTaskText] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');

  const [metricView, setMetricView] = useState('bpSys');
  const [lang, setLang] = useState('en');
  const [elderMode, setElderMode] = useState(true);
  const [question, setQuestion] = useState('');
  const [assistantReply, setAssistantReply] = useState(
    'Namaste! Tap the big mic button to speak or type a question. I can read answers aloud clearly.'
  );
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const langObj = getLanguageByCode(lang);

  useEffect(() => {
    try {
      localStorage.setItem(HABIT_STORAGE_KEY, JSON.stringify(habits));
    } catch {
      // ignore
    }
  }, [habits]);

  const doneCount = habits.filter((h) => h.done).length;
  const completionPct = habits.length > 0 ? Math.round((doneCount / habits.length) * 100) : 0;

  const toggleHabit = (id) => {
    setHabits((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const handleAddHabit = (e) => {
    e.preventDefault();
    const clean = newTaskText.trim();
    if (!clean) return;
    setHabits((prev) => [
      ...prev,
      { id: `task-${Date.now()}`, label: clean, done: false }
    ]);
    setNewTaskText('');
  };

  const startEditingHabit = (item) => {
    setEditingId(item.id);
    setEditingText(item.label);
  };

  const saveEditedHabit = (id) => {
    const clean = editingText.trim();
    if (clean) {
      setHabits((prev) =>
        prev.map((item) => (item.id === id ? { ...item, label: clean } : item))
      );
    }
    setEditingId(null);
    setEditingText('');
  };

  const deleteHabit = (id) => {
    setHabits((prev) => prev.filter((item) => item.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const speakText = (textToSpeak) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(textToSpeak);
    utter.lang = langObj.locale || 'en-IN';
    utter.rate = elderMode ? 0.85 : 1.0;
    window.speechSynthesis.speak(utter);
  };

  const handleAskText = async (text) => {
    const clean = String(text || '').trim();
    if (!clean) return;
    setAssistantReply('Checking guidance...');
    const res = await askHybridHealthAi({
      question: elderMode
        ? `Answer simply and calmly for an older adult: ${clean}`
        : clean,
      role: 'citizen',
      languageObj: langObj
    });
    setAssistantReply(res.answer);
    if (elderMode) {
      speakText(res.answer);
    }
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    const q = question.trim();
    setQuestion('');
    await handleAskText(q);
  };

  const handleToggleMic = () => {
    const SpeechRec =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRec) {
      setAssistantReply(
        'Microphone speech recognition is not supported on this browser/device. Please type your question or try Chrome on Android/Desktop.'
      );
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = langObj.locale || 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setListening(true);
      recognition.onend = () => setListening(false);
      recognition.onerror = (event) => {
        setListening(false);
        setAssistantReply(
          `Could not capture voice (${event?.error || 'mic unavailable'}). Please allow microphone permission or type your question.`
        );
      };
      recognition.onresult = async (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript || '';
        setQuestion(spoken);
        await handleAskText(spoken);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setListening(false);
      setAssistantReply('Microphone could not start. Please type your question instead.');
    }
  };

  return (
    <div className="main-wrapper">
      <section className="bento-hero-grid" style={{ marginBottom: '1.5rem' }}>
        <MagneticTiltCard
          reducedMotion={reducedMotion}
          style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}
        >
          <ReadinessGauge score={completionPct} label="Checklist %" />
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
              Editable Daily Checklist · {completionPct}% Complete
            </span>
            <h1 style={{ fontSize: '1.55rem', fontWeight: 800, marginTop: '0.6rem' }}>
              Daily Care & Vitals Check-In
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.55, marginTop: '0.35rem' }}>
              Add, edit, or check off your own daily tasks. Your completion percentage updates automatically and saves offline.
            </p>
          </div>
        </MagneticTiltCard>

        <MagneticTiltCard reducedMotion={reducedMotion}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Today&apos;s Editable Checklist</h2>
            <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--accent)' }}>
              {doneCount}/{habits.length} ({completionPct}%)
            </span>
          </div>

          <form onSubmit={handleAddHabit} style={{ display: 'flex', gap: '0.45rem', marginBottom: '0.7rem' }}>
            <input
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder="Add a custom daily task..."
              style={{
                flex: 1,
                padding: '0.52rem 0.8rem',
                borderRadius: '12px',
                border: '1px solid var(--card-border)',
                background: 'var(--card-solid)',
                color: 'var(--text-main)',
                fontSize: '0.84rem'
              }}
            />
            <button type="submit" className="btn-pill-primary" style={{ padding: '0.52rem 0.85rem', fontSize: '0.78rem' }}>
              <Plus size={15} /> Add
            </button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {habits.map((h) => (
              <div
                key={h.id}
                style={{
                  background: h.done ? 'var(--accent-soft)' : 'var(--card-solid)',
                  border: '1px solid var(--card-border)',
                  borderRadius: '14px',
                  padding: '0.62rem 0.8rem',
                  color: 'var(--text-main)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                  fontSize: elderMode ? '0.94rem' : '0.86rem'
                }}
              >
                {editingId === h.id ? (
                  <div style={{ display: 'flex', gap: '0.4rem', flex: 1 }}>
                    <input
                      type="text"
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      style={{
                        flex: 1,
                        padding: '0.35rem 0.6rem',
                        borderRadius: '8px',
                        border: '1px solid var(--accent)',
                        background: 'var(--card-solid)',
                        color: 'var(--text-main)',
                        fontSize: '0.84rem'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => saveEditedHabit(h.id)}
                      className="btn-pill-primary"
                      style={{ padding: '0.32rem 0.65rem', fontSize: '0.75rem' }}
                    >
                      <Check size={14} /> Save
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => toggleHabit(h.id)}
                      style={{
                        flex: 1,
                        textAlign: 'left',
                        background: 'none',
                        border: 'none',
                        color: 'inherit',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontWeight: 600,
                        fontSize: 'inherit'
                      }}
                    >
                      {h.done ? (
                        <CheckCircle2 size={18} color="var(--accent)" />
                      ) : (
                        <Circle size={18} color="var(--text-muted)" />
                      )}
                      <span style={{ textDecoration: h.done ? 'line-through' : 'none', opacity: h.done ? 0.8 : 1 }}>
                        {h.label}
                      </span>
                    </button>

                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      <button
                        type="button"
                        onClick={() => startEditingHabit(h)}
                        title="Edit task"
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--text-muted)',
                          cursor: 'pointer',
                          padding: '0.25rem'
                        }}
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteHabit(h.id)}
                        title="Delete task"
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          cursor: 'pointer',
                          padding: '0.25rem'
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </MagneticTiltCard>
      </section>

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

      <RoboticReveal reducedMotion={reducedMotion} delay={0.08}>
        <div className="bento-2-col">
          <MagneticTiltCard reducedMotion={reducedMotion}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h3 style={{ fontSize: elderMode ? '1.22rem' : '1.1rem', fontWeight: 800 }}>
                Elder-Friendly AI Voice Assistant
              </h3>
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setElderMode((e) => !e)}
                  className={elderMode ? 'btn-pill-primary' : 'btn-pill-ghost'}
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                >
                  <UserCheck size={14} /> {elderMode ? 'Elder Mode: ON' : 'Elder Mode: OFF'}
                </button>
                {[
                  { id: 'en', label: 'English' },
                  { id: 'te', label: 'తెలుగు' },
                  { id: 'hi', label: 'हिन्दी' }
                ].map((l) => (
                  <button
                    key={l.id}
                    onClick={() => setLang(l.id)}
                    className={lang === l.id ? 'btn-pill-primary' : 'btn-pill-ghost'}
                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            <p style={{ fontSize: elderMode ? '1rem' : '0.88rem', fontWeight: 600, marginTop: '0.85rem' }}>
              {langObj.greeting}
            </p>

            <div
              style={{
                background: 'var(--accent-soft)',
                borderRadius: '14px',
                padding: '0.9rem',
                marginTop: '0.7rem',
                fontSize: elderMode ? '1rem' : '0.86rem',
                lineHeight: 1.6,
                whiteSpace: 'pre-line'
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
                  padding: elderMode ? '0.75rem 1rem' : '0.6rem 0.9rem',
                  borderRadius: '999px',
                  border: '1px solid var(--card-border)',
                  background: 'var(--card-solid)',
                  color: 'var(--text-main)',
                  fontSize: elderMode ? '0.98rem' : '0.86rem'
                }}
              />
              <button
                type="button"
                onClick={handleToggleMic}
                className={listening ? 'btn-pill-primary' : 'btn-pill-ghost'}
                title={listening ? 'Stop Listening' : 'Tap to Speak'}
                style={{ padding: elderMode ? '0.75rem 1.1rem' : '0.6rem 0.85rem' }}
              >
                {listening ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
              <button type="submit" className="btn-pill-primary" style={{ padding: elderMode ? '0.75rem 1.2rem' : '0.6rem 1rem', fontSize: '0.86rem' }}>
                Ask
              </button>
              <button
                type="button"
                onClick={() => speakText(assistantReply)}
                className="btn-pill-ghost"
                title="Read Aloud Slowly"
                style={{ padding: elderMode ? '0.75rem 1.1rem' : '0.6rem 0.85rem' }}
              >
                <Volume2 size={18} />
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
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>Checklist Progress</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>{completionPct}% Done</div>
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