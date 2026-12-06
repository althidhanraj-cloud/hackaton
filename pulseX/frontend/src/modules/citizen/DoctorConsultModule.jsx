import React, { useState } from 'react';
import { Stethoscope, CheckCircle2 } from 'lucide-react';
import { BUCKETS, getBucketRecords, addBucketRecord } from '../../data/linkedHealthChain';
import { MEDICAL_DEPARTMENTS, detectDepartment, pushNotification } from '../../data/aarogyaStore';

export default function DoctorConsultModule({ snapshot, onDataChanged }) {
  const [consults, setConsults] = useState(() => getBucketRecords(BUCKETS.CONSULTS, snapshot.healthId));
  const [department, setDepartment] = useState(
    detectDepartment(snapshot.healthProblems, snapshot.conditions.join(' '))
  );
  const [urgency, setUrgency] = useState('Routine PHC Visit');
  const [reason, setReason] = useState('');
  const [doneMsg, setDoneMsg] = useState('');

  const handleBook = (e) => {
    e.preventDefault();
    if (!reason.trim()) return;
    const next = addBucketRecord(BUCKETS.CONSULTS, snapshot.healthId, {
      department,
      urgency,
      reason: reason.trim(),
      status: 'Sent to PHC Doctor Queue',
      attachedHealthId: snapshot.healthId
    });
    setConsults(next);
    setReason('');
    pushNotification({
      targetRole: 'doctor',
      title: `🩺 New ${department} Consult (${snapshot.healthId})`,
      message: `${snapshot.name} (${urgency}): ${reason.trim()}`
    });
    setDoneMsg(`Consultation request linked to Health ID ${snapshot.healthId} and sent to ${department}!`);
    onDataChanged?.();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <form onSubmit={handleBook} className="bento-card aarogya-form">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Stethoscope size={21} color="var(--accent)" />
          <h3>Doctor Consultancy (Auto-Links Citizen Health ID)</h3>
        </div>
        <div className="aarogya-info-box" style={{ fontSize: '0.82rem' }}>
          Attaching Read-Only Profile: <strong>{snapshot.healthId}</strong> ({snapshot.name}) · Conditions:{' '}
          <strong>{snapshot.conditions.join(', ') || 'None'}</strong>
        </div>

        <div className="bento-2-col">
          <label className="aarogya-label">
            Medical Department
            <select className="aarogya-input" value={department} onChange={(e) => setDepartment(e.target.value)}>
              {MEDICAL_DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </label>
          <label className="aarogya-label">
            Visit Priority
            <select className="aarogya-input" value={urgency} onChange={(e) => setUrgency(e.target.value)}>
              <option>Routine PHC Visit</option>
              <option>Same-Day Tele-Consult</option>
              <option>Priority Follow-Up (Call 108 if Emergency)</option>
            </select>
          </label>
        </div>

        <label className="aarogya-label">
          Describe Your Main Concern for the Doctor
          <textarea
            className="aarogya-input"
            rows={3}
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g., Evening BP staying around 150/95 even after walking..."
          />
        </label>

        <button type="submit" className="btn-pill-primary" style={{ alignSelf: 'flex-start' }}>
          Request Doctor Consultation
        </button>

        {doneMsg && (
          <div className="aarogya-info-box">
            <CheckCircle2 size={16} color="#10b981" />
            <span>{doneMsg}</span>
          </div>
        )}
      </form>

      <div className="bento-card">
        <h4 style={{ marginBottom: '0.65rem' }}>Your Consultation Requests ({consults.length})</h4>
        {consults.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No consultations requested yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {consults.map((c) => (
              <div key={c.id} className="aarogya-info-box" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap' }}>
                  <strong>{c.department} · {c.urgency}</strong>
                  <span className="aarogya-pill">{c.status}</span>
                </div>
                <p style={{ fontSize: '0.86rem' }}>{c.reason}</p>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Logged {c.createdAt} · Attached ID: {c.attachedHealthId}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}