import React, { useState } from 'react';
import { Heart, AlertTriangle, Clock, CheckCircle2, PhoneCall } from 'lucide-react';
import { BUCKETS, getBucketRecords, addBucketRecord } from '../../data/linkedHealthChain';
import { pushNotification } from '../../data/aarogyaStore';

export default function SpecialCareIcuModule({ snapshot, onOpenSOS, onDataChanged }) {
  const [logs, setLogs] = useState(() => getBucketRecords(BUCKETS.ICU, snapshot.healthId));
  const [spo2, setSpo2] = useState('');
  const [tempF, setTempF] = useState('');
  const [pulse, setPulse] = useState('');
  const [positionTurned, setPositionTurned] = useState(true);
  const [feedingTubeOk, setFeedingTubeOk] = useState(true);
  const [careNote, setCareNote] = useState('');
  const [alertBanner, setAlertBanner] = useState('');

  const handleAddLog = (e) => {
    e.preventDefault();
    const ox = Number(spo2) || 0;
    const temp = Number(tempF) || 0;
    const hr = Number(pulse) || 0;

    const redFlags = [];
    if (ox > 0 && ox < 94) redFlags.push(`Low SpO₂ (${ox}%)`);
    if (temp >= 101) redFlags.push(`High Fever (${temp}°F)`);
    if (hr > 120 || (hr > 0 && hr < 50)) redFlags.push(`Abnormal Pulse (${hr} bpm)`);

    const next = addBucketRecord(BUCKETS.ICU, snapshot.healthId, {
      spo2: ox || '--',
      tempF: temp || '--',
      pulse: hr || '--',
      positionTurned,
      feedingTubeOk,
      careNote: careNote.trim() || 'Routine home ICU check',
      redFlags
    });

    setLogs(next);
    setSpo2('');
    setTempF('');
    setPulse('');
    setCareNote('');

    if (redFlags.length > 0) {
      pushNotification({
        targetRole: 'doctor',
        title: `🚨 Special Care Red Flag (${snapshot.healthId})`,
        message: `${snapshot.name}: ${redFlags.join(' · ')} logged in Home ICU Care.`
      });
      setAlertBanner(
        `URGENT RED FLAG: ${redFlags.join(' · ')}. Doctor notified — call 108 immediately if breathing is labored or patient is drowsy.`
      );
    } else {
      setAlertBanner('Home ICU check saved safely in separated Special Care bucket.');
    }
    onDataChanged?.();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <form onSubmit={handleAddLog} className="bento-card aarogya-form">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Heart size={20} color="#ef4444" />
            <h3>Special Care (Post-ICU & Bedridden Elder Tracker)</h3>
          </div>
          <button
            type="button"
            className="btn-pill-ghost"
            style={{ borderColor: '#ef4444', color: '#ef4444' }}
            onClick={onOpenSOS}
          >
            <PhoneCall size={14} /> 108 Emergency Escalation
          </button>
        </div>

        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
          Active Patient: <strong>{snapshot.name} ({snapshot.healthId})</strong>. Track oxygen, fever, 2-hour bed-sore turning, and feeding hygiene offline.
        </p>

        <div className="bento-3-col">
          <label className="aarogya-label">
            Oxygen SpO₂ (%)
            <input className="aarogya-input" type="number" min="50" max="100" required placeholder="e.g., 96" value={spo2} onChange={(e) => setSpo2(e.target.value)} />
          </label>
          <label className="aarogya-label">
            Temperature (°F)
            <input className="aarogya-input" type="number" step="0.1" placeholder="e.g., 98.6" value={tempF} onChange={(e) => setTempF(e.target.value)} />
          </label>
          <label className="aarogya-label">
            Pulse (bpm)
            <input className="aarogya-input" type="number" placeholder="e.g., 78" value={pulse} onChange={(e) => setPulse(e.target.value)} />
          </label>
        </div>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.86rem' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
            <input type="checkbox" checked={positionTurned} onChange={(e) => setPositionTurned(e.target.checked)} />
            Bed-sore turning completed (every 2 hrs)
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
            <input type="checkbox" checked={feedingTubeOk} onChange={(e) => setFeedingTubeOk(e.target.checked)} />
            Feeding / IV line & oral hygiene clean
          </label>
        </div>

        <label className="aarogya-label">
          Caregiver Observation Note
          <input
            className="aarogya-input"
            value={careNote}
            onChange={(e) => setCareNote(e.target.value)}
            placeholder="e.g., Slept comfortably, took liquid dal soup, urine output normal..."
          />
        </label>

        <button type="submit" className="btn-pill-primary" style={{ alignSelf: 'flex-start' }}>
          <Clock size={15} /> Log Hourly ICU Check
        </button>

        {alertBanner && (
          <div
            className="aarogya-info-box"
            style={{ borderColor: alertBanner.includes('URGENT') ? '#ef4444' : 'var(--card-border)' }}
          >
            {alertBanner.includes('URGENT') ? (
              <AlertTriangle size={17} color="#ef4444" />
            ) : (
              <CheckCircle2 size={17} color="#10b981" />
            )}
            <span>{alertBanner}</span>
          </div>
        )}
      </form>

      <div className="bento-card">
        <h4 style={{ marginBottom: '0.65rem' }}>Caregiver Shift History ({logs.length})</h4>
        {logs.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No Special Care logs recorded yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {logs.map((l) => (
              <div
                key={l.id}
                className="aarogya-info-box"
                style={{
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  borderColor: l.redFlags?.length ? '#ef4444' : 'var(--card-border)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: '0.4rem' }}>
                  <strong>
                    {l.createdAt} · SpO₂ {l.spo2}% · Temp {l.tempF}°F · Pulse {l.pulse}
                  </strong>
                  {l.redFlags?.length > 0 && (
                    <span className="aarogya-pill" style={{ background: '#dc2626' }}>
                      {l.redFlags[0]}
                    </span>
                  )}
                </div>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Turning: {l.positionTurned ? 'Done' : 'Pending'} · Hygiene: {l.feedingTubeOk ? 'Clean' : 'Check'} · {l.careNote}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}