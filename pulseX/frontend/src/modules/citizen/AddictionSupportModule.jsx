import React, { useState, useEffect } from 'react';
import { Lock, Unlock, PhoneCall, CheckCircle2, Clock } from 'lucide-react';
import { BUCKETS, getBucketRecords, addBucketRecord } from '../../data/linkedHealthChain';

export default function AddictionSupportModule({ user, onDataChanged }) {
  const privateKey = `PRIVATE_${user?.email || 'citizen'}`;
  const [entries, setEntries] = useState(() =>
    getBucketRecords(BUCKETS.ADDICTION_PRIVATE, privateKey)
  );
  const [privacyLocked, setPrivacyLocked] = useState(true);
  const [habit, setHabit] = useState('Tobacco / Gutkha');
  const [status, setStatus] = useState('Stayed Clean Today');
  const [triggerNote, setTriggerNote] = useState('');
  const [urgeSeconds, setUrgeSeconds] = useState(0);

  useEffect(() => {
    if (urgeSeconds <= 0) return;
    const t = setInterval(() => setUrgeSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [urgeSeconds]);

  const handleLog = (e) => {
    e.preventDefault();
    const next = addBucketRecord(BUCKETS.ADDICTION_PRIVATE, privateKey, {
      habit,
      status,
      triggerNote: triggerNote.trim() || 'Checked in privately',
      sharedWithDoctor: !privacyLocked
    });
    setEntries(next);
    setTriggerNote('');
    onDataChanged?.();
  };

  const cleanStreak = entries.filter((e) => e.status === 'Stayed Clean Today').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* PRIVACY LOCK & VERIFIED INDIAN HELPLINES */}
      <div className="bento-card" style={{ borderColor: 'var(--accent)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {privacyLocked ? <Lock size={20} color="#10b981" /> : <Unlock size={20} color="#f59e0b" />}
            <div>
              <h3>Private Addiction & Habit Recovery Space</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {privacyLocked
                  ? 'Strictly Private Bucket: Hidden from Doctors, Students & Family.'
                  : 'Optional Sharing ON: You chose to let your Doctor view this log for support.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn-pill-ghost"
            onClick={() => setPrivacyLocked((p) => !p)}
          >
            {privacyLocked ? 'Unlock Share with Doctor' : 'Re-Lock Private Only'}
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '0.9rem' }}>
          <a
            href="tel:14416"
            className="btn-pill-primary"
            style={{ textDecoration: 'none' }}
          >
            <PhoneCall size={15} /> Tele-MANAS 24/7 Free Helpline: 14416
          </a>
          <a
            href="tel:14446"
            className="btn-pill-ghost"
            style={{ textDecoration: 'none' }}
          >
            <PhoneCall size={15} /> National De-Addiction Helpline: 14446
          </a>
        </div>
      </div>

      {/* 60-SECOND URGE DELAY BREATHING TIMER */}
      <div className="bento-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Clock size={17} color="var(--accent)" /> 60-Second Urge Delay Breathing Reset
          </h4>
          <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>
            Most sudden cravings peak and drop if you drink water and breathe slowly for 1 minute.
          </p>
        </div>
        <button
          type="button"
          className="btn-pill-primary"
          onClick={() => setUrgeSeconds(60)}
        >
          {urgeSeconds > 0 ? `Breathe Slowly... ${urgeSeconds}s` : 'Start 60s Reset'}
        </button>
      </div>

      {/* PRIVATE DAILY CHECK-IN */}
      <form onSubmit={handleLog} className="bento-card aarogya-form">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
          <h4>Private Daily Check-In</h4>
          <span className="aarogya-pill">
            <CheckCircle2 size={13} /> Clean Check-Ins: {cleanStreak}
          </span>
        </div>

        <div className="bento-2-col">
          <label className="aarogya-label">
            Habit Focus
            <select className="aarogya-input" value={habit} onChange={(e) => setHabit(e.target.value)}>
              <option>Tobacco / Gutkha</option>
              <option>Smoking / Beedi</option>
              <option>Alcohol</option>
              <option>Late-Night Screen / Gaming</option>
              <option>Other Habit</option>
            </select>
          </label>
          <label className="aarogya-label">
            Today’s Step
            <select className="aarogya-input" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option>Stayed Clean Today</option>
              <option>Overcame a Craving</option>
              <option>Had a Slip — Restarting Safely</option>
            </select>
          </label>
        </div>

        <label className="aarogya-label">
          Personal Reflection / Trigger (Private)
          <input
            className="aarogya-input"
            value={triggerNote}
            onChange={(e) => setTriggerNote(e.target.value)}
            placeholder="e.g., Craving hit after dinner — drank warm water and walked 5 mins"
          />
        </label>

        <button type="submit" className="btn-pill-primary" style={{ alignSelf: 'flex-start' }}>
          Save Private Entry
        </button>
      </form>

      {entries.length > 0 && (
        <div className="bento-card">
          <h4 style={{ marginBottom: '0.6rem' }}>Your Private Log ({entries.length})</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {entries.slice(0, 6).map((item) => (
              <div key={item.id} className="aarogya-info-box" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
                <div>
                  <strong>{item.habit}</strong> · {item.status} — {item.triggerNote}
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.createdAt}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}