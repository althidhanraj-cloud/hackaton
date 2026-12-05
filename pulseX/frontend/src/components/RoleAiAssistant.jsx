import React, { useState, useEffect } from 'react';
import {
  Bot,
  Send,
  X,
  Dumbbell,
  Apple,
  Sparkles,
  PhoneCall,
  CheckCircle2,
  Languages
} from 'lucide-react';
import IndianLanguagePicker from './IndianLanguagePicker';
import { getLanguageByCode } from '../data/indianLanguages';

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
  const [messages, setMessages] = useState([]);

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
    setMessages([{ sender: 'ai', text: greeting }]);
  }, [role, language, user, cases, langObj.greeting, langObj.name, langObj.native]);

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

  const generateReply = (question) => {
    const q = question.toLowerCase();
    const p = user?.profile || {};

    if (role === 'citizen') {
      let ans = '';
      if (q.includes('bmi') || q.includes('weight') || q.includes('obes')) {
        ans = `With BMI ${p.bmi || 'tracked'}, aim for steady daily habits: walk 25–30 mins, fill half your plate with dal & greens before rice, and replace sugary tea with water or buttermilk.`;
      } else if (q.includes('diet') || q.includes('sugar') || q.includes('bp') || q.includes('food')) {
        ans = `Rural Sugar & BP Plate:\n• Morning: Ragi Malt or Idli with Sambar\n• Lunch: Moderate rice + thick Dal, Greens & Curd\n• Snack: Roasted Groundnuts or Sprouts\n• Watch-Out: Cut salty pickles, cream biscuits, and never skip prescribed tablets.`;
      } else if (q.includes('first aid') || q.includes('cut') || q.includes('burn')) {
        ans = `Basic First Aid:\n• Minor cut: Wash with clean running water and press gently with a clean cloth.\n• Minor burn: Cool under running tap water for 10–15 mins (never apply toothpaste or butter).\n• Visit a PHC doctor if deep, dirty, or swelling increases.`;
      } else {
        ans = `For Age ${p.age || '--'} and BMI ${p.bmi || '--'}, daily movement and regular PHC checkups help most. Tap 108 SOS immediately for chest pain, fainting, or breathing difficulty.`;
      }
      if (language !== 'en') {
        ans = `${langObj.greeting}\n\n${ans}\n\n(${langObj.name} · ${langObj.native} active)`;
      }
      return ans;
    }

    if (role === 'student') {
      if (q.includes('textbook') || q.includes('differ')) {
        return `Textbook vs Rural Reality:\nTextbooks present isolated conditions. Rural patients often combine festival fasting, sun labor, missed BP/sugar pills, and shop painkillers — ask about daily routine before assuming non-compliance.`;
      }
      if (q.includes('red flag')) {
        return `Priority Red Flags to Rule Out First:\n1) Neuro: slurred speech, facial droop, one-sided weakness, sudden confusion.\n2) Cardiac/Resp: chest pressure, sweating, breathlessness at rest.\n3) Escalate immediately to the PHC doctor; keep notes non-prescriptive.`;
      }
      if (q.includes('quiz')) {
        return `Clinical Reasoning Quiz:\nA 58M farmer skips morning BP pills while fasting and feels dizzy (BP 162/96, RBS 74 mg/dL).\nQ1: Which 2 urgent causes must you rule out first?\nQ2: What household habit question helps prevent repeat episodes?`;
      }
      return `Structured Student Reasoning:\n1. Rule out red flags first.\n2. Map rural triggers (meals, heat, missed tablets, local shop packets).\n3. Write a concise, non-prescriptive observation for supervising doctor review.`;
    }

    const pending = (cases || []).filter((c) => c.status.toLowerCase().includes('pending'));
    if (q.includes('summarize') || q.includes('pending') || q.includes('case')) {
      if (!pending.length) return 'All student cases in the queue are already approved.';
      return (
        `Pending Approval Summary (${pending.length}):\n` +
        pending
          .map((c) => `• ${c.id} (${c.patientAlias}): ${c.vitals} — ${c.studentNote}`)
          .join('\n')
      );
    }
    if (q.includes('telugu')) {
      return `Telugu Patient Note:\n"మీ BP మందులు ప్రతిరోజూ సమయానికి వేసుకోండి. ఉపవాసం ఉన్నా డాక్టర్ సలహా లేకుండా మందులు ఆపకండి. ఉప్పు మరియు ఊరగాయలు తగ్గించండి."`;
    }
    if (q.includes('hindi')) {
      return `Hindi Patient Note:\n"कृपया अपनी BP और शुगर की दवा समय पर लें। बिना डॉक्टर की सलाह के दवा बंद न करें, नमक व अचार कम करें और रोज़ 20 मिनट टहलें।"`;
    }
    if (q.includes('ors') || q.includes('packet') || q.includes('pickle') || q.includes('biscuit')) {
      return `Village Packet Reference:\n• WHO ORS: Safe for rehydration; warn patients not to confuse high-sugar fruit drinks with medical ORS.\n• Pickles/Papads: Very high sodium — frequent hidden trigger for high BP.\n• Cream Biscuits: Refined flour + sugar; suggest roasted chana or groundnuts.`;
    }
    return `Clinical Co-Pilot ready: ${pending.length} pending case(s). Ask me to "summarize pending cases", "check ORS/pickles", or "draft Telugu/Hindi note".`;
  };

  const handleSend = (textToSend) => {
    const finalText = (textToSend ?? input).trim();
    if (!finalText) return;
    setInput('');
    const reply = generateReply(finalText);
    setMessages((prev) => [
      ...prev,
      { sender: 'user', text: finalText },
      { sender: 'ai', text: reply }
    ]);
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

  return (
    <div className="aarogya-drawer-backdrop" onClick={onClose}>
      <div className="bento-card aarogya-drawer" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '0.85rem'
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

        {role === 'citizen' && (
          <div className="aarogya-tabs" style={{ marginBottom: '0.75rem' }}>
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-pill-ghost"
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                onClick={() => setShowLangBox((prev) => !prev)}
              >
                <Languages size={14} color="var(--accent)" /> Change Language ({langObj.native})
              </button>

              {role === 'citizen' && (
                <button
                  className="btn-pill-ghost"
                  style={{ borderColor: '#ef4444', color: '#ef4444', padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                  onClick={onOpenSOS}
                >
                  <PhoneCall size={14} /> 108 SOS
                </button>
              )}
            </div>

            {showLangBox && (
              <IndianLanguagePicker
                selectedCode={language}
                onChange={(code) => {
                  setLanguage(code);
                  setShowLangBox(false);
                }}
              />
            )}

            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {quickPrompts.map((qp) => (
                <button key={qp} className="aarogya-chip" onClick={() => handleSend(qp)}>
                  {qp}
                </button>
              ))}
            </div>

            <div className="aarogya-chat-log">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`aarogya-msg ${m.sender === 'user' ? 'user' : 'ai'}`}
                >
                  {m.text}
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              style={{ display: 'flex', gap: '0.5rem' }}
            >
              <input
                className="aarogya-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your question here..."
              />
              <button type="submit" className="btn-pill-primary" style={{ padding: '0.65rem 1rem' }}>
                <Send size={16} />
              </button>
            </form>
          </div>
        )}

        {panelTab === 'wellness' && role === 'citizen' && (
          <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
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