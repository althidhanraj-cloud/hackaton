import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Send,
  X,
  Dumbbell,
  Apple,
  Sparkles,
  PhoneCall,
  CheckCircle2,
  Languages,
  Volume2
} from 'lucide-react';
import IndianLanguagePicker from './IndianLanguagePicker';
import { getLanguageByCode } from '../data/indianLanguages';
import { askHybridHealthAi } from '../data/linkedHealthChain';

function renderFormattedText(text) {
  return String(text || '')
    .split('\n')
    .map((line, i) => {
      const cleanedLine = line.replace(/^\s*\*\s+/, '• ');
      const parts = cleanedLine.split(/(\*\*[^*]+\*\*)/g);
      return (
        <div key={i} style={{ marginBottom: i < text.split('\n').length - 1 ? '0.3rem' : 0 }}>
          {parts.map((part, idx) =>
            part.startsWith('**') && part.endsWith('**') ? (
              <strong key={idx}>{part.slice(2, -2)}</strong>
            ) : (
              <span key={idx}>{part}</span>
            )
          )}
        </div>
      );
    });
}

export default function RoleAiAssistant({
  user,
  role,
  language,
  setLanguage,
  cases,
  initialMode,
  onClose,
  onOpenSOS
}) {
  const [panelTab, setPanelTab] = useState(initialMode || 'ai');
  const [showLangBox, setShowLangBox] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([]);
  const chatEndRef = useRef(null);

  const langObj = getLanguageByCode(language);

  useEffect(() => {
    if (initialMode) setPanelTab(initialMode);
  }, [initialMode]);

  useEffect(() => {
    const p = user?.profile || {};
    let greeting = '';
    if (role === 'citizen') {
      greeting = `${langObj.greeting}\n\n[${langObj.name} · ${langObj.native}] Hi ${user?.name || ''}! Your BMI is ${p.bmi || '--'}. Ask about safe BMI tips, age-based exercises, local Indian diet, BP/sugar watch-outs, or basic first aid.`;
    } else if (role === 'student') {
      greeting = `Welcome to Study & Doubt AI! Ask why real rural patients differ from textbooks, check priority red flags, or ask me to quiz you.`;
    } else {
      const pendingCount = (cases || []).filter((c) =>
        c.status.toLowerCase().includes('pending')
      ).length;
      greeting = `Clinical Co-Pilot online. ${pendingCount} student case(s) pending review. Ask me to summarize pending cases, check village packet labels (ORS, pickles, biscuits), or draft patient notes in ${langObj.name}.`;
    }
    setMessages([{ sender: 'ai', text: greeting, source: 'pulseX Ready' }]);
  }, [role, language, user, cases, langObj.greeting, langObj.name, langObj.native]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, busy, panelTab]);

  const quickPrompts =
    role === 'citizen'
      ? [
          'How do I lower my BMI safely?',
          'Best rural diet for Sugar & BP',
          'First aid for minor cut or burn'
        ]
      : role === 'student'
      ? [
          'Why do rural cases differ from textbooks?',
          'Key red flags for high BP & dizziness',
          'Quiz me on rural diabetes & fasting'
        ]
      : [
          'Summarize pending student cases',
          'Draft simple Telugu BP reminder',
          'Check packet: ORS vs sugary drinks & pickles'
        ];

  const handleSpeak = (text) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const cleanSpeech = String(text || '').replace(/\*\*/g, '').replace(/^\s*\*\s+/gm, '');
    const utter = new SpeechSynthesisUtterance(cleanSpeech);
    utter.lang = langObj.locale || 'en-IN';
    utter.rate = 0.9;
    window.speechSynthesis.speak(utter);
  };

  const handleSend = async (textToSend) => {
    const finalText = (textToSend ?? input).trim();
    if (!finalText || busy) return;
    setInput('');
    setMessages((prev) => [...prev, { sender: 'user', text: finalText }]);
    setBusy(true);

    const pendingCount = (cases || []).filter((c) =>
      c.status.toLowerCase().includes('pending')
    ).length;
    const enrichedQuestion =
      role === 'doctor'
        ? `[Doctor Co-Pilot · Pending Cases: ${pendingCount}] ${finalText}`
        : finalText;

    const res = await askHybridHealthAi({
      question: enrichedQuestion,
      role,
      languageObj: langObj,
      healthId: user?.healthId || 'PLX-1001',
      fallbackUser: user
    });

    setMessages((prev) => [
      ...prev,
      {
        sender: 'ai',
        text: res.answer,
        source: res.sourceLabel
      }
    ]);
    setBusy(false);
  };

  const age = Number(user?.profile?.age) || 32;
  const ageExercises =
    age >= 60
      ? [
          'Seated Ankle & Shoulder Rolls — 5 mins (gentle joint mobility)',
          'Slow Flat Walk — 15–20 mins morning or evening',
          'Chair Sit-to-Stand — 2 sets of 8 reps (leg strength & balance)',
          'Slow Belly Breathing — 5 mins (supports calm blood pressure)'
        ]
      : age < 18
      ? [
          'Outdoor Active Play / Brisk Skipping — 30 mins daily',
          'Wall Posture Stretch — 5 mins (fixes screen/study slouch)',
          'Bodyweight Squats & Jumping Jacks — 10 mins'
        ]
      : [
          'Brisk Walking — 25–30 mins daily (ideal for BMI & sugar balance)',
          'Bodyweight Squats & Wall Push-ups — 2 sets of 12 reps',
          '10-Min Light Walk After Dinner (reduces post-meal sugar spikes)',
          'Back, Neck & Hamstring Stretch — 5 mins'
        ];

  const ruralDiet = [
    'Breakfast: Ragi Malt / Idli with Sambar or Moong Dal Dosa',
    'Lunch: Smaller rice portion + plenty of Dal, Palakura/Greens & Curd',
    'Evening Snack: Roasted Groundnuts or Sprouts instead of packaged biscuits',
    'Watch-Out: Limit salty pickles, sugary tea refills, and late heavy dinners'
  ];

  const lastAiMessage = [...messages].reverse().find((m) => m.sender === 'ai')?.text || '';

  return (
    <div className="aarogya-drawer-backdrop" onClick={onClose}>
      <div
        className="bento-card aarogya-drawer"
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '92vh',
          maxHeight: '92vh',
          overflow: 'hidden'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '0.65rem',
            flexShrink: 0
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Bot size={22} color="var(--accent)" />
            <div>
              <h3 style={{ fontSize: '1.02rem' }}>
                {role === 'citizen'
                  ? 'Citizen Wellness AI & Guide'
                  : role === 'student'
                  ? 'Study & Doubt AI Assistant'
                  : 'Doctor Clinical Co-Pilot AI'}
              </h3>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {langObj.name} · {langObj.native}
              </div>
            </div>
          </div>

          <button className="btn-pill-ghost" onClick={onClose} style={{ padding: '0.45rem 0.7rem' }}>
            <X size={16} />
          </button>
        </div>

        {/* Mode Tabs for Citizen */}
        {role === 'citizen' && (
          <div className="aarogya-tabs" style={{ marginBottom: '0.6rem', flexShrink: 0 }}>
            <button
              className={`aarogya-tab ${panelTab === 'ai' ? 'active' : ''}`}
              onClick={() => setPanelTab('ai')}
            >
              <Sparkles size={14} /> Citizen AI Chat
            </button>
            <button
              className={`aarogya-tab ${panelTab === 'wellness' ? 'active' : ''}`}
              onClick={() => setPanelTab('wellness')}
            >
              <Dumbbell size={14} /> Age Exercises & Diet
            </button>
          </div>
        )}

        {panelTab === 'ai' && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.55rem',
              flex: 1,
              minHeight: 0
            }}
          >
            {/* Controls & Quick Prompts */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', flexShrink: 0 }}>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-pill-ghost"
                  style={{ padding: '0.36rem 0.75rem', fontSize: '0.78rem' }}
                  onClick={() => setShowLangBox((prev) => !prev)}
                >
                  <Languages size={14} color="var(--accent)" /> {langObj.native}
                </button>
                {lastAiMessage && (
                  <button
                    type="button"
                    className="btn-pill-ghost"
                    style={{ padding: '0.36rem 0.75rem', fontSize: '0.78rem' }}
                    onClick={() => handleSpeak(lastAiMessage)}
                  >
                    <Volume2 size={14} /> Listen
                  </button>
                )}
              </div>

              {role === 'citizen' && (
                <button
                  className="btn-pill-ghost"
                  style={{ borderColor: '#ef4444', color: '#ef4444', padding: '0.36rem 0.75rem', fontSize: '0.78rem' }}
                  onClick={onOpenSOS}
                >
                  <PhoneCall size={14} /> 108 SOS
                </button>
              )}
            </div>

            {showLangBox && (
              <div style={{ flexShrink: 0 }}>
                <IndianLanguagePicker
                  selectedCode={language}
                  onChange={(code) => {
                    setLanguage(code);
                    setShowLangBox(false);
                  }}
                />
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', flexShrink: 0 }}>
              {quickPrompts.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  className="aarogya-chip"
                  style={{ fontSize: '0.76rem', padding: '0.32rem 0.65rem' }}
                  onClick={() => handleSend(qp)}
                >
                  {qp}
                </button>
              ))}
            </div>

            {/* Scrollable Messages Area */}
            <div
              className="aarogya-chat-log"
              style={{
                flex: 1,
                minHeight: 0,
                overflowY: 'auto',
                paddingRight: '0.25rem'
              }}
            >
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`aarogya-msg ${m.sender === 'user' ? 'user' : 'ai'}`}
                >
                  {m.source && m.sender === 'ai' && (
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--accent)', marginBottom: '0.25rem' }}>
                      {m.source}
                    </div>
                  )}
                  {m.sender === 'ai' ? renderFormattedText(m.text) : m.text}
                </div>
              ))}
              {busy && <div className="aarogya-msg ai">Thinking...</div>}
              <div ref={chatEndRef} />
            </div>

            {/* Pinned Bottom Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              style={{
                display: 'flex',
                gap: '0.5rem',
                paddingTop: '0.45rem',
                borderTop: '1px solid var(--card-border)',
                flexShrink: 0
              }}
            >
              <input
                className="aarogya-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your question here..."
                style={{ flex: 1 }}
              />
              <button
                type="submit"
                className="btn-pill-primary"
                disabled={busy || !input.trim()}
                style={{ padding: '0.65rem 1rem', flexShrink: 0 }}
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        )}

        {panelTab === 'wellness' && role === 'citizen' && (
          <div style={{ overflowY: 'auto', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="aarogya-info-box">
              <CheckCircle2 size={18} color="var(--accent)" />
              <span>
                Matched to <strong>Age {age}</strong> · BMI{' '}
                <strong>{user?.profile?.bmi || '--'}</strong> ({user?.profile?.bmiLabel || 'Tracked'})
              </span>
            </div>

            <div>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.5rem' }}>
                <Dumbbell size={18} color="var(--accent)" /> Daily Age-Based Exercises
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {ageExercises.map((ex, i) => (
                  <div key={i} className="aarogya-info-box" style={{ margin: 0 }}>
                    ✅ {ex}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.5rem' }}>
                <Apple size={18} color="var(--accent-2)" /> Local Indian Rural Diet Plan
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {ruralDiet.map((item, i) => (
                  <div key={i} className="aarogya-info-box" style={{ margin: 0 }}>
                    🌾 {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}