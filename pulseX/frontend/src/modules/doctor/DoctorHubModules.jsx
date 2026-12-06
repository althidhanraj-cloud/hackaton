import React, { useState } from 'react';
import {
  Activity,
  RefreshCw,
  Search,
  CheckCircle2,
  Bot,
  Send,
  PhoneCall,
  Copy,
  Check,
  Heart,
  Package,
  Megaphone,
  Award,
  Sparkles
} from 'lucide-react';
import {
  getSavedUsers,
  findCitizenByHealthId,
  upsertUser,
  getInjuryCases,
  approveInjuryReview,
  addLocalNewsItem,
  pushNotification
} from '../../data/aarogyaStore';
import {
  BUCKETS,
  getBucketRecords,
  getLinkedPatientSnapshot,
  askHybridHealthAi
} from '../../data/linkedHealthChain';

const ASHA_KEY = 'aarogya_doctor_asha_v1';
const DEFAULT_ASHA = [
  { id: 'a1', name: 'Suryanarayana (67M)', village: 'Pachipenta', bp: '170/102', sugar: '252 mg/dL', spo2: 92, level: 'Red', note: 'Missed BP/sugar tablets 4 days + mild breathlessness' },
  { id: 'a2', name: 'Apparao (59M)', village: 'Salur Rural', bp: '150/94', sugar: '185 mg/dL', spo2: 97, level: 'Yellow', note: 'Morning headache; needs PHC dose review' },
  { id: 'a3', name: 'Padma (34F)', village: 'Makkuva', bp: '118/76', sugar: '102 mg/dL', spo2: 99, level: 'Green', note: 'Routine antenatal checkup stable' }
];

/* ========================================================= */
/* 1. TRAFFIC-LIGHT RISK TRIAGE & OFFLINE ASHA SYNC          */
/* ========================================================= */
export function DoctorAshaTriageModule({ onDataChanged }) {
  const [records, setRecords] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(ASHA_KEY) || 'null');
      return Array.isArray(saved) && saved.length ? saved : DEFAULT_ASHA;
    } catch {
      return DEFAULT_ASHA;
    }
  });

  const order = { Red: 0, Yellow: 1, Green: 2 };
  const sorted = [...records].sort((a, b) => (order[a.level] ?? 9) - (order[b.level] ?? 9));

  const simulateAshaSync = () => {
    const incoming = {
      id: `a-${Date.now()}`,
      name: 'Venkamma (71F)',
      village: 'Komarada',
      bp: '176/106',
      sugar: '268 mg/dL',
      spo2: 91,
      level: 'Red',
      note: 'Synced offline by ASHA worker — dizziness & low oxygen reported'
    };
    const next = [incoming, ...records];
    localStorage.setItem(ASHA_KEY, JSON.stringify(next));
    setRecords(next);
    pushNotification({
      targetRole: 'doctor',
      title: '🔴 New Red-Flag ASHA Sync (Komarada)',
      message: `${incoming.name}: BP ${incoming.bp}, SpO₂ ${incoming.spo2}%`
    });
    onDataChanged?.();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="bento-card" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
        <div>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Activity size={20} color="var(--accent)" /> Traffic-Light Triage & Offline ASHA Sync
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Automatically pushes 🔴 Red-Flag rural vitals to the top before 🟡 Yellow and 🟢 Green.
          </p>
        </div>
        <button type="button" className="btn-pill-primary" onClick={simulateAshaSync}>
          <RefreshCw size={15} /> Sync Offline ASHA Batch
        </button>
      </div>

      {sorted.map((r) => (
        <div
          key={r.id}
          className="bento-card"
          style={{
            borderColor: r.level === 'Red' ? '#ef4444' : r.level === 'Yellow' ? '#f59e0b' : '#10b981'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem' }}>
            <strong>{r.name} — {r.village}</strong>
            <span
              className="aarogya-pill"
              style={{
                background: r.level === 'Red' ? '#dc2626' : r.level === 'Yellow' ? '#d97706' : '#15803d'
              }}
            >
              {r.level === 'Red' ? '🔴 RED · URGENT' : r.level === 'Yellow' ? '🟡 YELLOW · PHC' : '🟢 GREEN · STABLE'}
            </span>
          </div>
          <p style={{ fontSize: '0.86rem', marginTop: '0.35rem' }}>
            BP: <strong>{r.bp}</strong> · Sugar: <strong>{r.sugar}</strong> · SpO₂: <strong>{r.spo2}%</strong>
          </p>
          <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{r.note}</p>
        </div>
      ))}
    </div>
  );
}

/* ========================================================= */
/* 2. CITIZEN HEALTH ID FULL LINKED CHART + CLINICAL REMARK  */
/* ========================================================= */
export function DoctorFullChartModule({ user, onDataChanged }) {
  const myDept = user?.profile?.specialty || 'General Medicine';
  const [queryId, setQueryId] = useState('AAR-1001');
  const [citizen, setCitizen] = useState(() => findCitizenByHealthId('AAR-1001'));
  const [remark, setRemark] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const allCitizens = getSavedUsers().filter((u) => u.role === 'citizen');

  const lookup = (id) => {
    const code = (id ?? queryId).trim();
    setQueryId(code);
    setCitizen(findCitizenByHealthId(code) || null);
    setSavedMsg('');
  };

  const handleAddRemark = (e) => {
    e.preventDefault();
    if (!citizen || !remark.trim()) return;
    const entry = {
      by: `${user.name} (${myDept})`,
      note: remark.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    const updated = upsertUser({
      ...citizen,
      profile: {
        ...citizen.profile,
        doctorRemarks: [entry, ...(citizen.profile?.doctorRemarks || [])]
      }
    });
    setCitizen(updated);
    setRemark('');
    pushNotification({
      targetEmail: updated.email,
      targetRole: 'citizen',
      title: `🩺 Doctor Clinical Remark (${updated.healthId})`,
      message: `${user.name}: ${entry.note}`
    });
    setSavedMsg('Clinical remark saved & Citizen notified immediately.');
    onDataChanged?.();
  };

  const snap = citizen ? getLinkedPatientSnapshot(citizen.healthId, citizen) : null;
  const vitals = citizen ? getBucketRecords(BUCKETS.VITALS, citizen.healthId) : [];
  const reports = citizen ? getBucketRecords(BUCKETS.REPORTS, citizen.healthId) : [];
  const reminders = citizen ? getBucketRecords(BUCKETS.REMINDERS, citizen.healthId) : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="bento-card aarogya-form">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Search size={20} color="var(--accent)" /> Citizen Health ID Full Linked Chart
        </h3>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input className="aarogya-input" value={queryId} onChange={(e) => setQueryId(e.target.value)} placeholder="Enter Health ID (e.g., AAR-1001)" />
          <button type="button" className="btn-pill-primary" onClick={() => lookup()}>Open Chart</button>
        </div>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {allCitizens.slice(0, 6).map((c) => (
            <button key={c.healthId} type="button" className="aarogya-chip" onClick={() => lookup(c.healthId)}>
              {c.healthId} · {c.name} ({c.profile?.assignedDepartment || 'General'})
            </button>
          ))}
        </div>
      </div>

      {snap ? (
        <>
          <div className="bento-2-col">
            <div className="bento-card">
              <h4>Identity, Conditions & Problems</h4>
              <p style={{ fontSize: '0.88rem', marginTop: '0.4rem' }}>
                <strong>{snap.name} ({snap.healthId})</strong> · {snap.gender}, Age {snap.age} · BMI {snap.bmi}
              </p>
              <p style={{ fontSize: '0.86rem', marginTop: '0.3rem' }}>
                <strong>Conditions:</strong> {snap.conditions.join(', ') || 'None'}
              </p>
              <p style={{ fontSize: '0.86rem', marginTop: '0.3rem' }}>
                <strong>Active Med Reminders:</strong> {reminders.filter((r) => r.type === 'Medicine').map((r) => r.title).join(', ') || 'None logged'}
              </p>
              {citizen.profile?.writtenProblem && (
                <div className="aarogya-info-box" style={{ marginTop: '0.5rem', fontSize: '0.83rem' }}>
                  Patient Note: {citizen.profile.writtenProblem}
                </div>
              )}
            </div>

            <div className="bento-card">
              <h4>Linked Vitals ({vitals.length}) & Lab Reports ({reports.length})</h4>
              {vitals.slice(0, 3).map((v) => (
                <div key={v.id} className="aarogya-info-box" style={{ marginTop: '0.4rem', fontSize: '0.82rem' }}>
                  {v.createdAt}: BP {v.systolic}/{v.diastolic} · Sugar {v.sugar} · SpO₂ {v.spo2}%
                </div>
              ))}
              {reports.slice(0, 3).map((r) => (
                <div key={r.id} className="aarogya-info-box" style={{ marginTop: '0.4rem', fontSize: '0.82rem' }}>
                  📄 {r.title} ({r.reportDate}): {r.values}
                </div>
              ))}
              {vitals.length === 0 && reports.length === 0 && (
                <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>No extra vitals/reports yet.</p>
              )}
            </div>
          </div>

          <form onSubmit={handleAddRemark} className="bento-card aarogya-form">
            <h4>Add Clinical Remark (Notifies Citizen Directly)</h4>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                className="aarogya-input"
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="Write verified clinical follow-up note..."
              />
              <button type="submit" className="btn-pill-primary">Save Remark</button>
            </div>
            {savedMsg && <span style={{ color: '#10b981', fontWeight: 700, fontSize: '0.83rem' }}>✓ {savedMsg}</span>}
          </form>
        </>
      ) : (
        <div className="bento-card">No Citizen found with ID "{queryId}".</div>
      )}
    </div>
  );
}

/* ========================================================= */
/* 3. STUDENT CASE, INJURY & CONSULT APPROVAL QUEUE          */
/* ========================================================= */
export function DoctorApprovalQueueModule({ user, cases, onApproveCase, onRequestRevision, onDataChanged }) {
  const myDept = user?.profile?.specialty || 'General Medicine';
  const [injuries, setInjuries] = useState(() => getInjuryCases());
  const [docNotes, setDocNotes] = useState({});

  const citizens = getSavedUsers().filter((u) => u.role === 'citizen');
  const consultRequests = citizens.flatMap((c) =>
    getBucketRecords(BUCKETS.CONSULTS, c.healthId).map((req) => ({ ...req, citizenName: c.name }))
  );

  const handleApproveInjury = (inj) => {
    const remark = (docNotes[inj.id] || '').trim() || `Clinically verified by ${user.name} (${myDept}).`;
    const next = approveInjuryReview(inj.id, remark);
    setInjuries(next);
    setDocNotes((p) => ({ ...p, [inj.id]: '' }));
    pushNotification({
      targetRole: 'student',
      title: `✅ Doctor Verified Injury Case (${inj.id})`,
      message: `${user.name}: ${remark}`
    });
    onDataChanged?.();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="bento-card">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.65rem' }}>
          <CheckCircle2 size={20} color="var(--accent)" /> Student Case Approval Queue ({cases.length})
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {cases.map((c) => (
            <div key={c.id} className="aarogya-info-box" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.4rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap' }}>
                <strong>{c.id} · {c.patientAlias}</strong>
                <span className="aarogya-pill">{c.status}</span>
              </div>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{c.vitals} · {c.submittedBy}</span>
              <p style={{ fontSize: '0.86rem' }}>{c.studentNote}</p>
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn-pill-primary" style={{ padding: '0.38rem 0.85rem', fontSize: '0.78rem' }} onClick={() => onApproveCase(c.id)}>
                  Approve
                </button>
                <button type="button" className="btn-pill-ghost" style={{ padding: '0.38rem 0.85rem', fontSize: '0.78rem' }} onClick={() => onRequestRevision?.(c.id)}>
                  Request Revision
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bento-card">
        <h4 style={{ marginBottom: '0.65rem' }}>Real Citizen Minor Injury Reviews ({injuries.length})</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {injuries.map((inj) => (
            <div key={inj.id} className="aarogya-info-box" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.45rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap' }}>
                <strong>{inj.id} · {inj.injuryType} ({inj.citizenHealthId})</strong>
                <span className="aarogya-pill">{inj.department}</span>
              </div>
              <p style={{ fontSize: '0.85rem' }}>{inj.description}</p>
              {(inj.studentAnalyses || []).map((sa) => (
                <div key={sa.id} style={{ fontSize: '0.82rem', color: 'var(--accent)' }}>
                  🎓 {sa.studentName}: {sa.observation} ({sa.status})
                </div>
              ))}
              {inj.doctorReview && (
                <div style={{ fontSize: '0.82rem', color: '#10b981', fontWeight: 600 }}>
                  ✓ Reviewed: {inj.doctorReview}
                </div>
              )}
              <div style={{ display: 'flex', gap: '0.45rem', width: '100%' }}>
                <input
                  className="aarogya-input"
                  value={docNotes[inj.id] || ''}
                  onChange={(e) => setDocNotes((p) => ({ ...p, [inj.id]: e.target.value }))}
                  placeholder="Write approval remark for student & citizen..."
                />
                <button type="button" className="btn-pill-primary" onClick={() => handleApproveInjury(inj)}>
                  Approve
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {consultRequests.length > 0 && (
        <div className="bento-card">
          <h4 style={{ marginBottom: '0.65rem' }}>Incoming Citizen Consult Requests ({consultRequests.length})</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {consultRequests.map((req) => (
              <div key={req.id} className="aarogya-info-box" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
                <div>
                  <strong>{req.citizenName} ({req.attachedHealthId})</strong> · {req.department} ({req.urgency}) — {req.reason}
                </div>
                <span className="aarogya-pill">{req.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ========================================================= */
/* 4. CLINICAL CO-PILOT AI (SUMMARIES & LOCAL-LANG NOTES)    */
/* ========================================================= */
export function DoctorCoPilotModule({ user, languageObj, cases }) {
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: `Clinical Co-Pilot ready for ${user?.name}. Ask me to summarize AAR-1001's linked chart, draft clear Telugu/Hindi patient counseling notes, or flag pending queue priorities.`
    }
  ]);

  const prompts = [
    'Summarize Citizen AAR-1001 linked chart in 4 clinical bullets',
    'Draft a simple Telugu BP & low-salt counseling note for a rural elder',
    'Draft a simple Hindi diabetic foot-care instruction note'
  ];

  const handleSend = async (custom) => {
    const q = (custom ?? input).trim();
    if (!q || busy) return;
    setInput('');
    setMessages((p) => [...p, { sender: 'user', text: q }]);
    setBusy(true);

    const pendingCount = (cases || []).filter((c) => c.status.includes('Pending')).length;
    const res = await askHybridHealthAi({
      question: `[Doctor Clinical Co-Pilot · Pending Queue: ${pendingCount}] ${q}`,
      role: 'doctor',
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
        <Bot size={21} color="var(--accent)" /> Clinical Co-Pilot AI (Documentation & Counseling)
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
        {busy && <div className="aarogya-msg ai">Drafting clinical summary...</div>}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        style={{ display: 'flex', gap: '0.5rem' }}
      >
        <input className="aarogya-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask Co-Pilot to summarize or draft local-language notes..." />
        <button type="submit" className="btn-pill-primary" disabled={busy}>
          <Send size={15} /> Send
        </button>
      </form>
    </div>
  );
}

/* ========================================================= */
/* 5. 108 / HIGHER-CENTRE REFERRAL CARD GENERATOR            */
/* ========================================================= */
export function DoctorReferralCardModule({ user }) {
  const [healthId, setHealthId] = useState('AAR-1001');
  const [targetCentre, setTargetCentre] = useState('District General Hospital / CHC Emergency');
  const [reason, setReason] = useState('Persistent severe BP elevation with dizziness; needs ECG & higher-centre stabilization.');
  const [copied, setCopied] = useState(false);

  const cit = findCitizenByHealthId(healthId);
  const snap = cit ? getLinkedPatientSnapshot(cit.healthId, cit) : null;

  const referralText =
    `=== AAROGYA AI · 108 / HIGHER-CENTRE REFERRAL CARD ===\n` +
    `Referring Doctor: ${user?.name} (${user?.profile?.hospital || 'PHC'}) · Reg: ${user?.profile?.regId || 'Demo'}\n` +
    `Destination: ${targetCentre}\n` +
    `Patient: ${snap ? `${snap.name} (${snap.healthId}) · ${snap.gender}, Age ${snap.age} · Blood: ${snap.bloodGroup}` : healthId}\n` +
    `Linked Conditions: ${snap ? snap.conditions.join(', ') || 'None' : 'Verify on arrival'}\n` +
    `Latest Vitals: ${snap?.latestVitals ? `BP ${snap.latestVitals.systolic}/${snap.latestVitals.diastolic}, Sugar ${snap.latestVitals.sugar}, SpO2 ${snap.latestVitals.spo2}%` : 'Attach PHC sheet'}\n` +
    `Reason for Referral: ${reason}\n` +
    `Generated: ${new Date().toLocaleString()}`;

  return (
    <div className="bento-card aarogya-form">
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <PhoneCall size={20} color="#ef4444" /> 108 / CHC Structured Referral Card
      </h3>
      <div className="bento-2-col">
        <label className="aarogya-label">
          Citizen Health ID
          <input className="aarogya-input" value={healthId} onChange={(e) => setHealthId(e.target.value)} />
        </label>
        <label className="aarogya-label">
          Receiving Higher Centre
          <input className="aarogya-input" value={targetCentre} onChange={(e) => setTargetCentre(e.target.value)} />
        </label>
      </div>
      <label className="aarogya-label">
        Clinical Reason & Pre-Transfer Care Given
        <textarea className="aarogya-input" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} />
      </label>
      <pre
        style={{
          whiteSpace: 'pre-wrap',
          fontSize: '0.82rem',
          padding: '0.9rem',
          borderRadius: '14px',
          background: 'var(--accent-soft)',
          border: '1px solid var(--card-border)',
          fontFamily: 'inherit'
        }}
      >
        {referralText}
      </pre>
      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn-pill-primary"
          onClick={() => {
            navigator.clipboard?.writeText(referralText);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? 'Copied Referral Card!' : 'Copy Summary for 108 / WhatsApp'}
        </button>
        <a href="tel:108" className="btn-pill-ghost" style={{ borderColor: '#ef4444', color: '#ef4444', textDecoration: 'none' }}>
          Call 108 Dispatch
        </a>
      </div>
    </div>
  );
}

/* ========================================================= */
/* 6. SPECIAL CARE (POST-ICU / ELDER) MONITOR                */
/* ========================================================= */
export function DoctorIcuMonitorModule() {
  const citizens = getSavedUsers().filter((u) => u.role === 'citizen');
  const allIcuLogs = citizens.flatMap((c) =>
    getBucketRecords(BUCKETS.ICU, c.healthId).map((log) => ({
      ...log,
      citizenName: c.name,
      healthId: c.healthId
    }))
  );

  return (
    <div className="bento-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Heart size={20} color="#ef4444" /> Post-ICU & Elder Home Care Monitor ({allIcuLogs.length})
      </h3>
      {allIcuLogs.length === 0 ? (
        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          No home ICU logs submitted yet. Entries logged in Citizen → Special Care (ICU Care) appear here live.
        </p>
      ) : (
        allIcuLogs.map((l) => (
          <div
            key={l.id}
            className="aarogya-info-box"
            style={{
              flexDirection: 'column',
              alignItems: 'flex-start',
              borderColor: l.redFlags?.length ? '#ef4444' : 'var(--card-border)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap' }}>
              <strong>{l.citizenName} ({l.healthId}) · {l.createdAt}</strong>
              {l.redFlags?.length > 0 && (
                <span className="aarogya-pill" style={{ background: '#dc2626' }}>{l.redFlags[0]}</span>
              )}
            </div>
            <span style={{ fontSize: '0.84rem' }}>
              SpO₂: <strong>{l.spo2}%</strong> · Temp: <strong>{l.tempF}°F</strong> · Pulse: <strong>{l.pulse}</strong> · {l.careNote}
            </span>
          </div>
        ))
      )}
    </div>
  );
}

/* ========================================================= */
/* 7. VILLAGE PACKET & OTC SAFETY CHECKER                    */
/* ========================================================= */
const PACKETS = [
  { name: 'WHO ORS vs Fruit Tetra-Packs (ORSL)', caution: 'Only WHO-formula ORS treats dehydration safely; sugary fruit drinks worsen diarrhea & diabetes.' },
  { name: 'Commercial Malt Health Drinks', caution: 'Often 30–40% added sugar — advise diabetic & obese patients to choose roasted chana or ragi.' },
  { name: 'Local Shop Painkiller Sachets (NSAIDs)', caution: 'Hidden trigger for GI ulcers, acute kidney injury & refractory hypertension.' },
  { name: 'Pickles, Papads & Salted Snacks', caution: 'Extremely high sodium — primary dietary reason for uncontrolled village BP.' }
];

export function DoctorPacketCheckerModule() {
  const [q, setQ] = useState('');
  const filtered = PACKETS.filter(
    (p) => p.name.toLowerCase().includes(q.toLowerCase()) || p.caution.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="bento-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Package size={20} color="var(--accent)" /> Village Packet & OTC Safety Reference
      </h3>
      <input className="aarogya-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: ors, malt, painkiller, pickle..." />
      {filtered.map((p) => (
        <div key={p.name} className="aarogya-info-box" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
          <strong>{p.name}</strong>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>{p.caution}</span>
        </div>
      ))}
    </div>
  );
}

/* ========================================================= */
/* 8. PHC HEALTH CAMP & ALERT BROADCASTER                    */
/* ========================================================= */
export function DoctorCampBroadcasterModule({ user, onDataChanged }) {
  const [title, setTitle] = useState('');
  const [area, setArea] = useState(user?.profile?.hospital || 'Primary Health Centre');
  const [details, setDetails] = useState('');
  const [sent, setSent] = useState(false);

  const handleBroadcast = (e) => {
    e.preventDefault();
    if (!title.trim() || !details.trim()) return;
    addLocalNewsItem({
      type: 'Local Medical Alert',
      title: title.trim(),
      area: area.trim(),
      need: details.trim(),
      postedBy: `${user.name} (${user.profile?.specialty || 'PHC Doctor'})`,
      time: 'Just now',
      safetyTip: 'Verified PHC Medical Advisory — bring your Citizen Health ID (AAR-XXXX).'
    });
    pushNotification({
      targetRole: 'all',
      title: `📢 PHC Broadcast: ${title.trim()}`,
      message: `${area.trim()} — ${details.trim()}`
    });
    setTitle('');
    setDetails('');
    setSent(true);
    onDataChanged?.();
  };

  return (
    <form onSubmit={handleBroadcast} className="bento-card aarogya-form">
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Megaphone size={20} color="var(--accent)" /> PHC Health Camp & Advisory Broadcaster
      </h3>
      <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
        Publish verified dengue advisories, vaccination drives, or maternal camps straight to Citizens’ News & Notifications.
      </p>
      <div className="bento-2-col">
        <label className="aarogya-label">
          Camp / Advisory Headline
          <input className="aarogya-input" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Free Diabetes & Eye Checkup Camp This Sunday" />
        </label>
        <label className="aarogya-label">
          PHC / Village Location
          <input className="aarogya-input" required value={area} onChange={(e) => setArea(e.target.value)} />
        </label>
      </div>
      <label className="aarogya-label">
        Timing & Patient Instructions
        <textarea className="aarogya-input" rows={2} required value={details} onChange={(e) => setDetails(e.target.value)} placeholder="e.g., 9 AM–1 PM at PHC Hall. Come fasting if testing blood sugar." />
      </label>
      <button type="submit" className="btn-pill-primary" style={{ alignSelf: 'flex-start' }}>
        Broadcast to All Citizens & Students
      </button>
      {sent && (
        <div className="aarogya-info-box">
          <CheckCircle2 size={16} color="#10b981" />
          <span>Broadcast live in News & pushed to Notifications!</span>
        </div>
      )}
    </form>
  );
}

/* ========================================================= */
/* 9. DOCTOR PORTFOLIO & STATS                               */
/* ========================================================= */
export function DoctorPortfolioModule({ user, cases }) {
  const approvedCases = (cases || []).filter((c) => c.status.includes('Approved')).length;
  const reviewedInjuries = getInjuryCases().filter((i) => i.doctorReview).length;

  return (
    <div className="bento-3-col">
      <div className="bento-card">
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>PHC / Hospital</div>
        <strong>{user?.profile?.hospital || 'Primary Health Centre'}</strong>
      </div>
      <div className="bento-card">
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Specialty & Reg ID</div>
        <strong>{user?.profile?.specialty || 'General Medicine'} · {user?.profile?.regId || 'Demo'}</strong>
      </div>
      <div className="bento-card">
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Total Cases Approved</div>
        <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <Award size={17} color="var(--accent)" /> {approvedCases + reviewedInjuries}
        </strong>
      </div>
    </div>
  );
}