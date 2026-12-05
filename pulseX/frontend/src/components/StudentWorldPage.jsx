import React, { useState } from 'react';
import {
  GraduationCap,
  HelpCircle,
  Send,
  ClipboardList,
  Sparkles,
  ScanBarcode,
  FileText,
  AlertTriangle
} from 'lucide-react';
import { RoboticReveal, MagneticTiltCard } from '../components/MotionPrimitives';

const PENDING_REAL_CASES = [
  {
    id: 'REAL-201',
    title: '67F · Dizzy Spells After Morning BP Pill & Skipping Breakfast',
    setting: 'Rural Ward 3 · Family says she fasted for blood test & took usual dose',
    vitals: 'BP 96/60 mmHg · Sugar 78 mg/dL · SpO₂ 98%',
    realWorldTwist:
      'Textbook hypertension focuses on high BP, but in real life elderly patients often get postural lightheadedness/hypoglycemia when fasting + taking antihypertensives.',
    status: 'Awaiting Student Observation'
  },
  {
    id: 'REAL-202',
    title: '9M · Itchy Red Rash + Scratching After Pond Bath',
    setting: 'Mandal Hamlet · Shared towel & unboiled water exposure',
    vitals: 'Temp 99.1°F · SpO₂ 99% · No breathing distress',
    realWorldTwist:
      'In real rural practice, check living conditions, hygiene habits, and secondary bacterial signs (oozing/warmth) rather than guessing from one rash photo.',
    status: 'Awaiting Student Observation'
  }
];

const DOUBT_PRESETS = {
  whyNotTextbook:
    'In textbooks, diseases present cleanly. In real village care, patients mix up tablet timings, skip meals due to work or cost, or describe symptoms in local words. Always separate urgent red flags first, gather context (food, sleep, adherence), and write an educational note for your supervising doctor—never prescribe independently.',
  howToStructure:
    'Use a crisp 4-part clinical thinking note: (1) Key vitals & red-flag check, (2) Real-life context/triggers (missed meals, heat, hygiene), (3) Differential possibilities to discuss with the doctor, (4) Safe non-prescriptive questions to ask the patient.'
};

export default function StudentWorldPage({ reducedMotion, onSubmitCaseForDoctor }) {
  const [selectedCaseId, setSelectedCaseId] = useState(PENDING_REAL_CASES[0].id);
  const [observation, setObservation] = useState('');
  const [submittedMessage, setSubmittedMessage] = useState('');

  // Study & Doubt AI state
  const [doubtInput, setDoubtInput] = useState('');
  const [doubtAnswer, setDoubtAnswer] = useState(DOUBT_PRESETS.whyNotTextbook);

  // Practical tool tab for students: 'lab' or 'food'
  const [helperTab, setHelperTab] = useState('lab');
  const [foodCheck, setFoodCheck] = useState('sachet-tonic');

  const activeCase =
    PENDING_REAL_CASES.find((c) => c.id === selectedCaseId) || PENDING_REAL_CASES[0];

  const handleCaseSubmit = (e) => {
    e.preventDefault();
    if (!observation.trim()) return;
    if (onSubmitCaseForDoctor) {
      onSubmitCaseForDoctor({
        id: `STU-${Date.now().toString().slice(-4)}`,
        patientAlias: activeCase.title,
        vitals: activeCase.vitals,
        studentNote: observation.trim(),
        submittedBy: 'Medical Student Workspace (Educational — Zero Prescription Rights)',
        status: 'Pending Doctor Review',
        doctorRemarks: ''
      });
    }
    setSubmittedMessage(
      `Sent "${activeCase.id}" observation to the Doctor Approval queue for clinical verification.`
    );
    setObservation('');
  };

  const handleDoubtAsk = (e) => {
    e.preventDefault();
    if (!doubtInput.trim()) return;
    const q = doubtInput.trim();
    if (q.toLowerCase().includes('structure') || q.toLowerCase().includes('write')) {
      setDoubtAnswer(DOUBT_PRESETS.howToStructure);
    } else {
      setDoubtAnswer(
        `Study & Doubt AI on "${q}": Connect the physiological mechanism from your textbook with the patient's daily routine (hydration, meals, adherence, exposure). Flag any danger signs clearly and route your draft to a qualified doctor for review.`
      );
    }
    setDoubtInput('');
  };

  const foodNotes = {
    'sachet-tonic':
      'Energy/Malt Sachets: Check added sugar vs. actual protein/micronutrients. Helps students counsel families on affordable whole foods like ragi, dal & eggs.',
    'packaged-snack':
      'Packaged Savories: High sodium & refined oil can worsen fluid retention or BP trends—useful context when reviewing a patient’s weekly BP log.'
  };

  return (
    <div className="main-wrapper">
      {/* Banner */}
      <MagneticTiltCard
        reducedMotion={reducedMotion}
        style={{ background: 'var(--hero-surface)', marginBottom: '1.5rem' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <span
              style={{
                background: 'rgba(255,255,255,0.78)',
                color: '#0f172a',
                padding: '0.3rem 0.8rem',
                borderRadius: '999px',
                fontSize: '0.75rem',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem'
              }}
            >
              <GraduationCap size={14} /> Medical Student World · Real-Life Cases & Study AI
            </span>
            <h1 style={{ fontSize: '1.7rem', fontWeight: 800, color: '#0f172a', marginTop: '0.55rem' }}>
              Beyond Textbook Cases: Real Patient Context & Clinical Reasoning
            </h1>
            <p style={{ color: '#1e293b', fontSize: '0.9rem', marginTop: '0.3rem', maxWidth: '66ch' }}>
              Work through real-world rural scenarios, ask Study & Doubt AI, and submit structured
              observations for doctor sign-off. Students never prescribe or diagnose independently.
            </p>
          </div>
        </div>
      </MagneticTiltCard>

      {/* Main Grid: Pending Real Cases + Study & Doubt AI */}
      <section className="bento-hero-grid" style={{ marginBottom: '1.5rem' }}>
        <MagneticTiltCard reducedMotion={reducedMotion}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.75rem' }}>
            <ClipboardList size={19} color="var(--accent)" />
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Pending Real-World Problems</h2>
          </div>

          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
            {PENDING_REAL_CASES.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  setSelectedCaseId(c.id);
                  setSubmittedMessage('');
                }}
                className={selectedCaseId === c.id ? 'btn-pill-primary' : 'btn-pill-ghost'}
                style={{ padding: '0.42rem 0.85rem', fontSize: '0.78rem' }}
              >
                {c.id}
              </button>
            ))}
          </div>

          <div
            style={{
              background: 'var(--accent-soft)',
              borderRadius: '16px',
              padding: '0.9rem',
              marginBottom: '0.85rem'
            }}
          >
            <div style={{ fontWeight: 800, fontSize: '1rem' }}>{activeCase.title}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              {activeCase.setting}
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--accent)', marginTop: '0.4rem' }}>
              Vitals: {activeCase.vitals}
            </div>
            <p style={{ fontSize: '0.85rem', lineHeight: 1.55, marginTop: '0.5rem' }}>
              <strong>Why Real Life Differs from Books:</strong> {activeCase.realWorldTwist}
            </p>
          </div>

          <form onSubmit={handleCaseSubmit}>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.4rem' }}>
              Your Clinical Reasoning Note (Educational — For Doctor Review)
            </label>
            <textarea
              rows={3}
              value={observation}
              onChange={(e) => setObservation(e.target.value)}
              placeholder="Write red flags checked, real-life factors to ask about, and differential thoughts..."
              style={{
                width: '100%',
                padding: '0.7rem 0.85rem',
                borderRadius: '14px',
                border: '1px solid var(--card-border)',
                background: 'var(--card-solid)',
                color: 'var(--text-main)',
                fontSize: '0.85rem',
                fontFamily: 'inherit',
                resize: 'vertical'
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.65rem', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                Zero autonomous prescription authority
              </span>
              <button type="submit" className="btn-pill-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.82rem' }}>
                <Send size={14} /> Send to Doctor Queue
              </button>
            </div>
          </form>

          {submittedMessage && (
            <div
              style={{
                marginTop: '0.75rem',
                padding: '0.65rem 0.85rem',
                borderRadius: '12px',
                background: 'rgba(5, 150, 105, 0.14)',
                color: '#10b981',
                fontSize: '0.82rem',
                fontWeight: 700
              }}
            >
              {submittedMessage}
            </div>
          )}
        </MagneticTiltCard>

        {/* Study & Doubt AI */}
        <MagneticTiltCard reducedMotion={reducedMotion}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <HelpCircle size={19} color="var(--accent)" />
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Study & Doubt AI</h2>
            </div>
            <span
              style={{
                background: 'var(--accent-soft)',
                color: 'var(--accent)',
                padding: '0.25rem 0.65rem',
                borderRadius: '999px',
                fontSize: '0.72rem',
                fontWeight: 700
              }}
            >
              <Sparkles size={12} style={{ display: 'inline', marginRight: 3 }} /> Mentor Mode
            </span>
          </div>

          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
            <button
              type="button"
              onClick={() => setDoubtAnswer(DOUBT_PRESETS.whyNotTextbook)}
              className="btn-pill-ghost"
              style={{ padding: '0.38rem 0.75rem', fontSize: '0.76rem' }}
            >
              Real Life vs Textbook
            </button>
            <button
              type="button"
              onClick={() => setDoubtAnswer(DOUBT_PRESETS.howToStructure)}
              className="btn-pill-ghost"
              style={{ padding: '0.38rem 0.75rem', fontSize: '0.76rem' }}
            >
              How to Structure Notes
            </button>
          </div>

          <div
            style={{
              background: 'var(--card-solid)',
              border: '1px solid var(--card-border)',
              borderRadius: '14px',
              padding: '0.85rem',
              fontSize: '0.85rem',
              lineHeight: 1.58,
              minHeight: 145
            }}
          >
            {doubtAnswer}
          </div>

          <form onSubmit={handleDoubtAsk} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.85rem' }}>
            <input
              type="text"
              value={doubtInput}
              onChange={(e) => setDoubtInput(e.target.value)}
              placeholder="Ask a study doubt or real-case question..."
              style={{
                flex: 1,
                padding: '0.58rem 0.85rem',
                borderRadius: '999px',
                border: '1px solid var(--card-border)',
                background: 'var(--card-solid)',
                color: 'var(--text-main)',
                fontSize: '0.84rem'
              }}
            />
            <button type="submit" className="btn-pill-primary" style={{ padding: '0.58rem 1rem', fontSize: '0.82rem' }}>
              Ask AI
            </button>
          </form>
        </MagneticTiltCard>
      </section>

      {/* Practical Tools That Help Students */}
      <RoboticReveal reducedMotion={reducedMotion}>
        <MagneticTiltCard reducedMotion={reducedMotion}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.85rem' }}>
            <h3 style={{ fontSize: '1.12rem', fontWeight: 800 }}>
              Practical Clinical & Nutrition Helpers for Students
            </h3>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <button
                onClick={() => setHelperTab('lab')}
                className={helperTab === 'lab' ? 'btn-pill-primary' : 'btn-pill-ghost'}
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.78rem' }}
              >
                <FileText size={14} /> Lab Context
              </button>
              <button
                onClick={() => setHelperTab('food')}
                className={helperTab === 'food' ? 'btn-pill-primary' : 'btn-pill-ghost'}
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.78rem' }}
              >
                <ScanBarcode size={14} /> Barcode & Diet Context
              </button>
            </div>
          </div>

          {helperTab === 'lab' ? (
            <div style={{ background: 'var(--accent-soft)', borderRadius: '14px', padding: '0.85rem', fontSize: '0.85rem', lineHeight: 1.55 }}>
              <strong>Interpreting Reports with Patient Context:</strong> Always pair lab numbers (like Hb, fasting glucose, or WBC) with symptom duration, hydration, and meal timing—never read a single number in isolation.
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.65rem' }}>
                <button
                  onClick={() => setFoodCheck('sachet-tonic')}
                  className={foodCheck === 'sachet-tonic' ? 'btn-pill-primary' : 'btn-pill-ghost'}
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.76rem' }}
                >
                  Energy / Malt Sachet
                </button>
                <button
                  onClick={() => setFoodCheck('packaged-snack')}
                  className={foodCheck === 'packaged-snack' ? 'btn-pill-primary' : 'btn-pill-ghost'}
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.76rem' }}
                >
                  Packaged Snack Barcode
                </button>
              </div>
              <div style={{ background: 'var(--accent-soft)', borderRadius: '14px', padding: '0.85rem', fontSize: '0.85rem', lineHeight: 1.55 }}>
                <AlertTriangle size={15} style={{ display: 'inline', marginRight: 6, color: 'var(--accent)' }} />
                {foodNotes[foodCheck]}
              </div>
            </div>
          )}
        </MagneticTiltCard>
      </RoboticReveal>
    </div>
  );
}