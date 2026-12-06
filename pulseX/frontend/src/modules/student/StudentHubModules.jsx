import React, { useState } from 'react';
import {
  ClipboardList,
  Search,
  Bot,
  Send,
  Award,
  AlertTriangle,
  Languages,
  BookOpen,
  GraduationCap,
  CheckCircle2,
  Filter,
  Sparkles
} from 'lucide-react';
import {
  getInjuryCases,
  addStudentInjuryAnalysis,
  findCitizenByHealthId,
  getSavedUsers,
  pushNotification
} from '../../data/aarogyaStore';
import {
  BUCKETS,
  getBucketRecords,
  updateBucketRecords,
  getLinkedPatientSnapshot,
  askHybridHealthAi
} from '../../data/linkedHealthChain';

/* ========================================================= */
/* 1. REAL RURAL & INJURY CASE QUEUE (DEPARTMENT-FILTERED)   */
/* ========================================================= */
export function StudentCaseQueueModule({ user, onDataChanged }) {
  const myDept = user?.profile?.specialty || 'General Medicine';
  const [filterMode, setFilterMode] = useState('mine');
  const [injuries, setInjuries] = useState(() => getInjuryCases());
  const [drafts, setDrafts] = useState({});
  const [banner, setBanner] = useState('');

  const visibleCases =
    filterMode === 'mine'
      ? injuries.filter(
          (i) => i.department === myDept || myDept === 'Emergency & Trauma' || myDept === 'General Medicine'
        )
      : injuries;

  const handleSubmit = (item) => {
    const text = (drafts[item.id] || '').trim();
    if (!text) return;
    const updated = addStudentInjuryAnalysis(item.id, {
      studentName: `${user.name} (${user.profile?.courseYear || 'Student'})`,
      studentDept: myDept,
      observation: text
    });
    setInjuries(updated);
    setDrafts((p) => ({ ...p, [item.id]: '' }));
    pushNotification({
      targetRole: 'doctor',
      title: `🎓 Student Case Analysis (${item.id})`,
      message: `${user.name} (${myDept}) submitted a non-prescriptive observation for review.`
    });
    setBanner(`Submitted observation on ${item.id} to supervising Doctor queue.`);
    onDataChanged?.();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="bento-card" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
        <div>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <ClipboardList size={20} color="var(--accent)" /> Real Rural & Minor Injury Cases
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Educational practice only — write clinical reasoning & red flags (never prescribe).
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button
            type="button"
            className={`aarogya-chip ${filterMode === 'mine' ? 'selected' : ''}`}
            onClick={() => setFilterMode('mine')}
          >
            <Filter size={12} /> My Dept ({myDept})
          </button>
          <button
            type="button"
            className={`aarogya-chip ${filterMode === 'all' ? 'selected' : ''}`}
            onClick={() => setFilterMode('all')}
          >
            All Departments ({injuries.length})
          </button>
        </div>
      </div>

      {banner && (
        <div className="aarogya-info-box">
          <CheckCircle2 size={16} color="#10b981" />
          <span>{banner}</span>
        </div>
      )}

      {visibleCases.length === 0 ? (
        <div className="bento-card">No cases in {myDept} yet. Switch to All Departments to practice.</div>
      ) : (
        visibleCases.map((inj) => (
          <div key={inj.id} className="bento-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem' }}>
              <strong>{inj.id} · {inj.injuryType} ({inj.citizenHealthId})</strong>
              <span className="aarogya-pill">{inj.department}</span>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {inj.citizenGender} · Age {inj.citizenAge} · Uploaded {inj.createdAt}
            </div>
            {inj.imageDataUrl && (
              <img src={inj.imageDataUrl} alt={inj.injuryType} style={{ maxHeight: 150, borderRadius: '12px', objectFit: 'cover', alignSelf: 'flex-start' }} />
            )}
            <p style={{ fontSize: '0.9rem' }}>{inj.description}</p>
            <div className="aarogya-info-box" style={{ fontSize: '0.82rem' }}>{inj.aiFirstAid}</div>

            {(inj.studentAnalyses || []).map((sa) => (
              <div key={sa.id} style={{ padding: '0.65rem 0.85rem', borderRadius: '12px', background: 'var(--accent-soft)', fontSize: '0.84rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                  <strong>{sa.studentName}</strong>
                  <span style={{ color: 'var(--accent)', fontWeight: 700 }}>{sa.status}</span>
                </div>
                <p style={{ marginTop: '0.25rem' }}>{sa.observation}</p>
              </div>
            ))}

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                className="aarogya-input"
                value={drafts[inj.id] || ''}
                onChange={(e) => setDrafts((p) => ({ ...p, [inj.id]: e.target.value }))}
                placeholder="Write non-prescriptive observation, red flags & follow-up questions..."
              />
              <button type="button" className="btn-pill-primary" onClick={() => handleSubmit(inj)}>
                Submit
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

/* ========================================================= */
/* 2. CITIZEN HEALTH ID INSPECTOR (STRICT READ-ONLY)         */
/* ========================================================= */
export function StudentHealthIdInspectorModule() {
  const [queryId, setQueryId] = useState('AAR-1001');
  const [citizen, setCitizen] = useState(() => findCitizenByHealthId('AAR-1001'));
  const [err, setErr] = useState('');

  const allCitizens = getSavedUsers().filter((u) => u.role === 'citizen');

  const handleLookup = (id) => {
    const code = (id ?? queryId).trim();
    setQueryId(code);
    setErr('');
    const hit = findCitizenByHealthId(code);
    if (!hit) {
      setCitizen(null);
      setErr(`No citizen record found for "${code}".`);
      return;
    }
    setCitizen(hit);
  };

  const snap = citizen ? getLinkedPatientSnapshot(citizen.healthId, citizen) : null;
  const vitals = citizen ? getBucketRecords(BUCKETS.VITALS, citizen.healthId) : [];
  const reports = citizen ? getBucketRecords(BUCKETS.REPORTS, citizen.healthId) : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="bento-card aarogya-form">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Search size={20} color="var(--accent)" /> Citizen Health ID Inspector
          </h3>
          <span className="aarogya-pill">Educational Read-Only · Cannot Prescribe</span>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            className="aarogya-input"
            value={queryId}
            onChange={(e) => setQueryId(e.target.value)}
            placeholder="Enter Health ID (e.g., AAR-1001)"
          />
          <button type="button" className="btn-pill-primary" onClick={() => handleLookup()}>
            Inspect
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Quick IDs:</span>
          {allCitizens.slice(0, 6).map((c) => (
            <button key={c.healthId} type="button" className="aarogya-chip" onClick={() => handleLookup(c.healthId)}>
              {c.healthId} ({c.profile?.assignedDepartment || 'General'})
            </button>
          ))}
        </div>
        {err && <p style={{ color: '#ef4444', fontSize: '0.84rem', fontWeight: 600 }}>{err}</p>}
      </div>

      {snap && (
        <div className="bento-2-col">
          <div className="bento-card">
            <h4>Bucket 1 · Identity & Conditions</h4>
            <p style={{ fontSize: '0.88rem', marginTop: '0.4rem' }}>
              <strong>{snap.healthId}</strong> · {snap.gender}, Age {snap.age} · BMI {snap.bmi}
            </p>
            <p style={{ fontSize: '0.86rem', marginTop: '0.3rem' }}>
              <strong>Conditions:</strong> {snap.conditions.join(', ') || 'None'}
            </p>
            <p style={{ fontSize: '0.86rem', marginTop: '0.3rem' }}>
              <strong>Problems:</strong> {snap.healthProblems.join(', ') || 'None'}
            </p>
            {snap.hasDiabetes && (
              <div className="aarogya-info-box" style={{ marginTop: '0.6rem', borderColor: '#f59e0b' }}>
                ⚠️ Learning Note: Linked Diabetes flag changes wound care & infection urgency.
              </div>
            )}
          </div>

          <div className="bento-card">
            <h4>Bucket 2 & 3 · Vitals ({vitals.length}) & Reports ({reports.length})</h4>
            {vitals.slice(0, 3).map((v) => (
              <div key={v.id} className="aarogya-info-box" style={{ marginTop: '0.45rem', fontSize: '0.82rem' }}>
                {v.createdAt}: BP {v.systolic}/{v.diastolic} · Sugar {v.sugar} · SpO₂ {v.spo2}%
              </div>
            ))}
            {reports.slice(0, 3).map((r) => (
              <div key={r.id} className="aarogya-info-box" style={{ marginTop: '0.45rem', fontSize: '0.82rem' }}>
                📄 {r.title} ({r.reportDate}): {r.values}
              </div>
            ))}
            {vitals.length === 0 && reports.length === 0 && (
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.45rem' }}>
                No extra vitals or lab reports logged under this Health ID yet.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ========================================================= */
/* 3. STUDY & DOUBT AI + CLINICAL QUIZZER                    */
/* ========================================================= */
export function StudentDoubtAiModule({ user, languageObj }) {
  const myDept = user?.profile?.specialty || 'General Medicine';
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: `Study & Doubt AI ready for ${myDept}. Ask why rural cases look different from textbooks, compare diabetic vs normal wound protocols, or request a quick viva quiz.`
    }
  ]);

  const prompts = [
    `Quiz me with a messy rural ${myDept} patient scenario`,
    'Why does a minor foot cut need different care in a diabetic village farmer?',
    'Why do rural anemia patients stop taking iron tablets and how do we counsel them?'
  ];

  const handleSend = async (custom) => {
    const q = (custom ?? input).trim();
    if (!q || busy) return;
    setInput('');
    setMessages((p) => [...p, { sender: 'user', text: q }]);
    setBusy(true);

    const res = await askHybridHealthAi({
      question: `[Medical Student · ${myDept}] ${q}`,
      role: 'student',
      languageObj,
      healthId: 'AAR-1001',
      fallbackUser: user
    });

    setMessages((p) => [...p, { sender: 'ai', text: res.answer, source: res.sourceLabel }]);
    setBusy(false);
  };

  return (
    <div className="bento-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Bot size={21} color="var(--accent)" /> Study & Doubt AI + Clinical Quizzer
      </h3>

      <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
        {prompts.map((p) => (
          <button key={p} type="button" className="aarogya-chip" onClick={() => handleSend(p)}>
            <Sparkles size={12} /> {p}
          </button>
        ))}
      </div>

      <div className="aarogya-chat-log" style={{ maxHeight: 360 }}>
        {messages.map((m, i) => (
          <div key={i} className={`aarogya-msg ${m.sender === 'user' ? 'user' : 'ai'}`}>
            {m.source && (
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent)', marginBottom: '0.25rem' }}>
                {m.source}
              </div>
            )}
            {m.text}
          </div>
        ))}
        {busy && <div className="aarogya-msg ai">Preparing clinical reasoning breakdown...</div>}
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
          placeholder="Ask a clinical reasoning doubt or request a quiz..."
        />
        <button type="submit" className="btn-pill-primary" disabled={busy}>
          <Send size={15} /> Ask
        </button>
      </form>
    </div>
  );
}

/* ========================================================= */
/* 4. DOCTOR FEEDBACK & CASE LOGBOOK                         */
/* ========================================================= */
export function StudentLogbookModule({ user, cases }) {
  const injuries = getInjuryCases();
  const myAnalyses = injuries.flatMap((inj) =>
    (inj.studentAnalyses || []).map((sa) => ({
      ...sa,
      caseId: inj.id,
      caseTitle: `${inj.injuryType} (${inj.department})`,
      doctorReview: inj.doctorReview
    }))
  );

  const approvedTotal =
    myAnalyses.filter((a) => a.status.includes('Approved')).length +
    (cases || []).filter((c) => c.status.includes('Approved')).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="bento-3-col">
        <div className="bento-card">
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>College & Year</div>
          <strong>{user?.profile?.college || 'Medical College'} · {user?.profile?.courseYear || 'MBBS'}</strong>
        </div>
        <div className="bento-card">
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Department Track</div>
          <strong>{user?.profile?.specialty || 'General Medicine'}</strong>
        </div>
        <div className="bento-card">
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Doctor-Approved Cases</div>
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <Award size={17} color="var(--accent)" /> {approvedTotal}
          </strong>
        </div>
      </div>

      <div className="bento-card">
        <h4 style={{ marginBottom: '0.65rem' }}>Supervising Doctor Feedback Log</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {(cases || []).map((c) => (
            <div key={c.id} className="aarogya-info-box" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap' }}>
                <strong>{c.id} · {c.patientAlias}</strong>
                <span className="aarogya-pill">{c.status}</span>
              </div>
              <p style={{ fontSize: '0.84rem' }}>{c.studentNote}</p>
              {c.doctorRemarks && (
                <div style={{ fontSize: '0.82rem', color: '#10b981', fontWeight: 600 }}>
                  🩺 Doctor Remark: {c.doctorRemarks}
                </div>
              )}
            </div>
          ))}

          {myAnalyses.map((a) => (
            <div key={a.id} className="aarogya-info-box" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap' }}>
                <strong>{a.caseId} · {a.caseTitle}</strong>
                <span className="aarogya-pill">{a.status}</span>
              </div>
              <p style={{ fontSize: '0.84rem' }}>{a.observation}</p>
              {a.doctorReview && (
                <div style={{ fontSize: '0.82rem', color: '#10b981', fontWeight: 600 }}>
                  🩺 Doctor Review: {a.doctorReview}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ========================================================= */
/* 5. RED-FLAG TRIAGE DRILL (TRAFFIC-LIGHT PRACTICE)         */
/* ========================================================= */
const TRIAGE_SCENARIOS = [
  {
    id: 't1',
    caseText: '54M farmer with diabetes has a 1cm warm, red foot ulcer with fever (101.8°F) and BP 92/60.',
    correct: 'Red',
    reason: 'Red (Urgent 108 / Higher Centre): Fever + low BP + infected diabetic foot risks sepsis.'
  },
  {
    id: 't2',
    caseText: '62F missed BP tablet for 2 days; BP is 148/92, no chest pain, no headache, alert and walking normally.',
    correct: 'Yellow',
    reason: 'Yellow (PHC Doctor Review): Needs medication counseling & same-day PHC check, not 108.'
  },
  {
    id: 't3',
    caseText: '24M scraped forearm lightly, cleaned with tap water, tetanus booster updated last year, vitals normal.',
    correct: 'Green',
    reason: 'Green (Home Monitor): Clean superficial abrasion with normal vitals; monitor for redness.'
  }
];

export function StudentTriageDrillModule() {
  const [answers, setAnswers] = useState({});

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
      <div className="bento-card">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <AlertTriangle size={20} color="#f59e0b" /> Traffic-Light Red-Flag Triage Drill
        </h3>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
          Decide quickly: <strong>Green</strong> (Home Monitor), <strong>Yellow</strong> (PHC Review), or <strong>Red</strong> (Urgent 108 Referral).
        </p>
      </div>

      {TRIAGE_SCENARIOS.map((sc) => {
        const picked = answers[sc.id];
        const isCorrect = picked === sc.correct;
        return (
          <div key={sc.id} className="bento-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <p style={{ fontWeight: 600, fontSize: '0.94rem' }}>{sc.caseText}</p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {['Green', 'Yellow', 'Red'].map((choice) => (
                <button
                  key={choice}
                  type="button"
                  className={`aarogya-chip ${picked === choice ? 'selected' : ''}`}
                  onClick={() => setAnswers((p) => ({ ...p, [sc.id]: choice }))}
                >
                  {choice === 'Green' ? '🟢 Green' : choice === 'Yellow' ? '🟡 Yellow' : '🔴 Red (108)'}
                </button>
              ))}
            </div>
            {picked && (
              <div
                className="aarogya-info-box"
                style={{ borderColor: isCorrect ? '#10b981' : '#ef4444', fontSize: '0.84rem' }}
              >
                <strong>{isCorrect ? '✓ Correct!' : `Review Needed (Best: ${sc.correct})`}</strong> — {sc.reason}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ========================================================= */
/* 6. 22-LANGUAGE PATIENT PHRASE HELPER                      */
/* ========================================================= */
const RURAL_PHRASES = [
  {
    en: 'Since how many days do you have this pain or fever?',
    te: 'ఈ నొప్పి లేదా జ్వరం ఎన్ని రోజులుగా ఉంది?',
    hi: 'यह दर्द या बुखार कितने दिनों से है?',
    ta: 'இந்த வலி அல்லது காய்ச்சல் எத்தனை நாட்களாக உள்ளது?'
  },
  {
    en: 'Did you take your BP or sugar tablet today?',
    te: 'ఈరోజు మీరు BP లేదా షుగర్ మాత్ర వేసుకున్నారా?',
    hi: 'क्या आपने आज अपनी BP या शुगर की गोली ली?',
    ta: 'இன்று நீங்கள் BP அல்லது சர்க்கரை மாத்திரை போட்டீர்களா?'
  },
  {
    en: 'Do you have any chest pain, dizziness, or breathing trouble?',
    te: 'ఛాతీ నొప్పి, తలతిరగడం లేదా శ్వాస ఇబ్బంది ఉందా?',
    hi: 'क्या सीने में दर्द, चक्कर या सांस लेने में तकलीफ है?',
    ta: 'மார்பு வலி, தலைச்சுற்றல் அல்லது மூச்சுத் திணறல் உள்ளதா?'
  },
  {
    en: 'Please do not apply toothpaste, oil, or herbs on cuts or burns.',
    te: 'గాయాలు లేదా కాలిన చోట టూత్‌పేస్ట్, నూనె లేదా పసర్లు రాయవద్దు.',
    hi: 'चोट या जलने पर टूथपेस्ट, तेल या जड़ी-बूटी न लगाएँ।',
    ta: 'காயம் அல்லது தீக்காயத்தில் பற்பசை, எண்ணெய் தடவ வேண்டாம்.'
  }
];

export function StudentPhraseHelperModule() {
  return (
    <div className="bento-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Languages size={20} color="var(--accent)" /> Rural Bedside Patient Phrase Helper
      </h3>
      <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
        Bridge language gaps during rural PHC postings with clear, respectful symptom questions.
      </p>
      {RURAL_PHRASES.map((p, i) => (
        <div key={i} className="aarogya-info-box" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.25rem' }}>
          <strong>English: {p.en}</strong>
          <span>తెలుగు: {p.te}</span>
          <span>हिन्दी: {p.hi}</span>
          <span>தமிழ்: {p.ta}</span>
        </div>
      ))}
    </div>
  );
}

/* ========================================================= */
/* 7. OFFLINE LAB & CONDITION CAUTION GUIDE                  */
/* ========================================================= */
const LAB_GUIDE = [
  { key: 'Fasting Blood Sugar', range: '70–99 mg/dL (Diabetes ≥126)', ruralTip: 'Ask whether patient fasted properly or drank sweet morning tea.' },
  { key: 'HbA1c', range: 'Normal <5.7% · Diabetes ≥6.5%', ruralTip: 'Shows 3-month average sugar even if patient fasted only on test day.' },
  { key: 'Blood Pressure', range: 'Normal <120/80 · High ≥140/90', ruralTip: 'Re-check after 5 mins rest; ask about pickles, papads & skipped pills.' },
  { key: 'Hemoglobin (Hb)', range: 'Women 12–15 · Men 13–17 g/dL', ruralTip: 'Check tea/coffee right after meals blocking iron absorption.' },
  { key: 'SpO₂ (Oxygen)', range: '95–100% (Red Flag <94%)', ruralTip: 'Cold fingers or nail polish can skew pulse-ox readings; warm hand first.' },
  { key: 'OTC NSAID Caution', range: 'Ibuprofen / Diclofenac packets', ruralTip: 'Hidden cause of rural GI bleeding, kidney strain & uncontrolled BP.' }
];

export function StudentLabCautionModule() {
  const [search, setSearch] = useState('');
  const filtered = LAB_GUIDE.filter(
    (g) =>
      g.key.toLowerCase().includes(search.toLowerCase()) ||
      g.ruralTip.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="bento-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <BookOpen size={20} color="var(--accent)" /> Offline Lab & Condition Caution Guide
      </h3>
      <input
        className="aarogya-input"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search: sugar, hb, bp, spo2, nsaid..."
      />
      <div className="bento-2-col">
        {filtered.map((item) => (
          <div key={item.key} className="aarogya-info-box" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
            <strong>{item.key}</strong>
            <span style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '0.82rem' }}>{item.range}</span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{item.ruralTip}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ========================================================= */
/* 8. STUDENT SUPPORT DESK (REPLY TO CITIZEN DOUBTS)         */
/* ========================================================= */
export function StudentDeskReplyModule({ user, onDataChanged }) {
  const [doubts, setDoubts] = useState(() => getBucketRecords(BUCKETS.SUPPORT, 'STUDENT_DESK'));
  const [replyDrafts, setReplyDrafts] = useState({});

  const handleReply = (item) => {
    const text = (replyDrafts[item.id] || '').trim();
    if (!text) return;
    const next = updateBucketRecords(BUCKETS.SUPPORT, 'STUDENT_DESK', (list) =>
      list.map((q) =>
        q.id === item.id
          ? {
              ...q,
              replies: [
                ...(q.replies || []),
                { by: `${user.name} (${user.profile?.specialty || 'Student'} · Educational)`, text }
              ]
            }
          : q
      )
    );
    setDoubts(next);
    setReplyDrafts((p) => ({ ...p, [item.id]: '' }));
    pushNotification({
      targetRole: 'citizen',
      title: `🎓 Student Educational Reply (${item.department})`,
      message: `${user.name} replied to your Student Support question.`
    });
    onDataChanged?.();
  };

  return (
    <div className="bento-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <GraduationCap size={20} color="var(--accent)" /> Citizen Educational Doubts ({doubts.length})
      </h3>
      {doubts.length === 0 ? (
        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          No citizen questions posted yet. Questions submitted in Citizen → Student Support appear here live.
        </p>
      ) : (
        doubts.map((q) => (
          <div key={q.id} className="aarogya-info-box" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.45rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap' }}>
              <strong>{q.citizenHealthId} ({q.citizenGender}, Age {q.citizenAge})</strong>
              <span className="aarogya-pill">{q.department}</span>
            </div>
            <p style={{ fontSize: '0.88rem' }}>{q.question}</p>
            {(q.replies || []).map((r, idx) => (
              <div key={idx} style={{ fontSize: '0.82rem', color: '#10b981', fontWeight: 600 }}>
                ↳ {r.by}: {r.text}
              </div>
            ))}
            <div style={{ display: 'flex', gap: '0.45rem', width: '100%' }}>
              <input
                className="aarogya-input"
                value={replyDrafts[q.id] || ''}
                onChange={(e) => setReplyDrafts((p) => ({ ...p, [q.id]: e.target.value }))}
                placeholder="Write a simple educational explanation (never prescribe)..."
              />
              <button type="button" className="btn-pill-primary" onClick={() => handleReply(q)}>
                Reply
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}