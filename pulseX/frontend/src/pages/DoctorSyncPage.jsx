import React, { useState, useEffect } from 'react';
import {
  Wifi,
  WifiOff,
  RefreshCw,
  Stethoscope,
  GraduationCap,
  CheckCircle2,
  Clock,
  Shield,
  PlusCircle,
  QrCode
} from 'lucide-react';
import { RoboticReveal, MagneticTiltCard } from '../components/MotionPrimitives';

const INITIAL_CASES = [
  {
    id: 'CASE-104',
    patientAlias: 'Village Elder · 68F (Ward 4)',
    vitals: 'BP 146/92 mmHg · Sugar 158 mg/dL · SpO₂ 96%',
    studentNote:
      'Observed mild ankle swelling and elevated evening blood pressure over 3 days. Recommended low-salt village meal review and doctor tele-consultation.',
    submittedBy: 'Ananya R. (Final-Year MBBS Student — Educational Only)',
    status: 'Pending Doctor Review',
    doctorRemarks: ''
  },
  {
    id: 'CASE-103',
    patientAlias: 'Adult Male · 42M (Farm Worker)',
    vitals: 'BP 118/76 mmHg · Sugar 104 mg/dL · SpO₂ 98%',
    studentNote:
      'Superficial forearm abrasion cleaned with clean water; verified tetanus immunization status.',
    submittedBy: 'Karthik M. (3rd-Year MBBS Student — Educational Only)',
    status: 'Approved by Dr. Rao (PHC)',
    doctorRemarks: 'Verified. Keep wound clean and dry; follow up if redness develops.'
  }
];

export default function DoctorSyncPage({ reducedMotion }) {
  // Offline ASHA Sync State (persisted in localStorage)
  const [isOfflineSim, setIsOfflineSim] = useState(true);
  const [patientName, setPatientName] = useState('');
  const [bpValue, setBpValue] = useState('124/80');
  const [sugarValue, setSugarValue] = useState('116');
  const [spo2Value, setSpo2Value] = useState('98');
  const [offlineQueue, setOfflineQueue] = useState(() => {
    try {
      const saved = localStorage.getItem('aarogya_offline_queue');
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: 'OFF-01',
              patient: 'Savitri Devi (64F)',
              bp: '134/86',
              sugar: '142',
              spo2: '97',
              synced: false,
              time: '09:40 AM'
            }
          ];
    } catch {
      return [];
    }
  });

  // Student & Doctor Supervision State
  const [cases, setCases] = useState(INITIAL_CASES);
  const [newAlias, setNewAlias] = useState('');
  const [newVitals, setNewVitals] = useState('');
  const [newStudentNote, setNewStudentNote] = useState('');

  // Consent toggle for Digital Health ID
  const [shareWithPhc, setShareWithPhc] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem('aarogya_offline_queue', JSON.stringify(offlineQueue));
    } catch {
      // Ignore storage quota errors
    }
  }, [offlineQueue]);

  const handleSaveOfflineRecord = (e) => {
    e.preventDefault();
    if (!patientName.trim()) return;
    const entry = {
      id: `OFF-${String(offlineQueue.length + 1).padStart(2, '0')}`,
      patient: patientName.trim(),
      bp: bpValue,
      sugar: sugarValue,
      spo2: spo2Value,
      synced: !isOfflineSim,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setOfflineQueue([entry, ...offlineQueue]);
    setPatientName('');
  };

  const handleSyncAll = () => {
    setIsOfflineSim(false);
    setOfflineQueue((prev) => prev.map((item) => ({ ...item, synced: true })));
  };

  const handleStudentSubmit = (e) => {
    e.preventDefault();
    if (!newAlias.trim() || !newStudentNote.trim()) return;
    const created = {
      id: `CASE-${105 + cases.length}`,
      patientAlias: newAlias.trim(),
      vitals: newVitals.trim() || 'BP 122/80 · SpO₂ 98%',
      studentNote: newStudentNote.trim(),
      submittedBy: 'Medical Student (Supervised — Zero Prescription Authority)',
      status: 'Pending Doctor Review',
      doctorRemarks: ''
    };
    setCases([created, ...cases]);
    setNewAlias('');
    setNewVitals('');
    setNewStudentNote('');
  };

  const handleDoctorApprove = (caseId) => {
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              status: 'Approved by Dr. Rao (PHC)',
              doctorRemarks:
                c.doctorRemarks || 'Clinically reviewed & approved for patient follow-up.'
            }
          : c
      )
    );
  };

  const pendingSyncCount = offlineQueue.filter((i) => !i.synced).length;

  return (
    <div className="main-wrapper">
      {/* Row 1: Offline ASHA Records + Digital Health ID */}
      <section className="bento-hero-grid" style={{ marginBottom: '1.5rem' }}>
        <MagneticTiltCard reducedMotion={reducedMotion}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.5rem',
              marginBottom: '0.75rem'
            }}
          >
            <span
              style={{
                background: isOfflineSim ? 'rgba(234, 88, 12, 0.15)' : 'var(--accent-soft)',
                color: isOfflineSim ? '#ea580c' : 'var(--accent)',
                padding: '0.32rem 0.8rem',
                borderRadius: '999px',
                fontSize: '0.76rem',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem'
              }}
            >
              {isOfflineSim ? <WifiOff size={14} /> : <Wifi size={14} />}
              {isOfflineSim ? 'Offline Village Mode (Saved Locally)' : 'Connected to Cloud'}
            </span>

            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <button
                type="button"
                onClick={() => setIsOfflineSim(!isOfflineSim)}
                className="btn-pill-ghost"
                style={{ padding: '0.4rem 0.75rem', fontSize: '0.76rem' }}
              >
                Toggle Offline
              </button>
              <button
                type="button"
                onClick={handleSyncAll}
                className="btn-pill-primary"
                style={{ padding: '0.4rem 0.85rem', fontSize: '0.76rem' }}
              >
                <RefreshCw size={13} /> Sync Now ({pendingSyncCount})
              </button>
            </div>
          </div>

          <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
            ASHA Worker Offline Vitals Recorder
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
            Record patient BP, sugar, and SpO₂ without internet. Data stays safe on the device until synced.
          </p>

          <form
            onSubmit={handleSaveOfflineRecord}
            style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 1fr 1fr auto',
              gap: '0.5rem',
              marginTop: '0.85rem'
            }}
          >
            <input
              type="text"
              placeholder="Patient name & age"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              style={{
                padding: '0.55rem 0.8rem',
                borderRadius: '12px',
                border: '1px solid var(--card-border)',
                background: 'var(--card-solid)',
                color: 'var(--text-main)',
                fontSize: '0.84rem'
              }}
            />
            <input
              type="text"
              placeholder="BP"
              value={bpValue}
              onChange={(e) => setBpValue(e.target.value)}
              style={{
                padding: '0.55rem 0.65rem',
                borderRadius: '12px',
                border: '1px solid var(--card-border)',
                background: 'var(--card-solid)',
                color: 'var(--text-main)',
                fontSize: '0.84rem'
              }}
            />
            <input
              type="text"
              placeholder="Sugar"
              value={sugarValue}
              onChange={(e) => setSugarValue(e.target.value)}
              style={{
                padding: '0.55rem 0.65rem',
                borderRadius: '12px',
                border: '1px solid var(--card-border)',
                background: 'var(--card-solid)',
                color: 'var(--text-main)',
                fontSize: '0.84rem'
              }}
            />
            <input
              type="text"
              placeholder="SpO₂"
              value={spo2Value}
              onChange={(e) => setSpo2Value(e.target.value)}
              style={{
                padding: '0.55rem 0.65rem',
                borderRadius: '12px',
                border: '1px solid var(--card-border)',
                background: 'var(--card-solid)',
                color: 'var(--text-main)',
                fontSize: '0.84rem'
              }}
            />
            <button type="submit" className="btn-pill-primary" style={{ padding: '0.55rem 0.9rem', fontSize: '0.8rem' }}>
              <PlusCircle size={15} /> Save
            </button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.9rem' }}>
            {offlineQueue.map((rec) => (
              <div
                key={rec.id}
                style={{
                  background: 'var(--accent-soft)',
                  borderRadius: '14px',
                  padding: '0.65rem 0.9rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.4rem',
                  fontSize: '0.83rem'
                }}
              >
                <div>
                  <strong>{rec.patient}</strong> · BP {rec.bp} · Sugar {rec.sugar} · SpO₂ {rec.spo2}%
                </div>
                <span
                  style={{
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    color: rec.synced ? '#059669' : '#ea580c'
                  }}
                >
                  {rec.synced ? `✓ Synced (${rec.time})` : `⏳ Queued Offline (${rec.time})`}
                </span>
              </div>
            ))}
          </div>
        </MagneticTiltCard>

        {/* Centralized Digital Health ID Card */}
        <MagneticTiltCard
          reducedMotion={reducedMotion}
          style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.85rem' }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                style={{
                  background: 'var(--accent-soft)',
                  color: 'var(--accent)',
                  padding: '0.3rem 0.75rem',
                  borderRadius: '999px',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                <Shield size={14} /> Digital Health ID
              </span>
              <QrCode size={22} color="var(--accent)" />
            </div>

            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: '0.6rem' }}>
              ID: ARG-IND-2026-8841
            </h3>
            <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Blood Group: <strong>O+</strong> · Allergies: <strong>None Known</strong>
            </p>
            <div
              style={{
                marginTop: '0.75rem',
                background: 'var(--card-solid)',
                border: '1px solid var(--card-border)',
                borderRadius: '14px',
                padding: '0.75rem',
                fontSize: '0.82rem',
                lineHeight: 1.5
              }}
            >
              <strong>Active History:</strong> Mild hypertension (managed with morning walking & low-salt diet). Last PHC visit: 14 days ago.
            </div>
          </div>

          <button
            onClick={() => setShareWithPhc(!shareWithPhc)}
            className={shareWithPhc ? 'btn-pill-primary' : 'btn-pill-ghost'}
            style={{ justifyContent: 'center', fontSize: '0.8rem' }}
          >
            {shareWithPhc
              ? 'Consent Active: Shared with Authorized PHC Doctor'
              : 'Sharing Paused (Tap to Grant PHC Access)'}
          </button>
        </MagneticTiltCard>
      </section>

      {/* Row 2: Doctor Approval & Medical Student Supervised Workflow */}
      <RoboticReveal reducedMotion={reducedMotion}>
        <MagneticTiltCard reducedMotion={reducedMotion}>
          <div style={{ marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Stethoscope size={20} color="var(--accent)" /> Doctor Approval & Medical Student Supervision
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              Medical students prepare educational observations on anonymized cases. Only qualified doctors can approve clinical guidance.
            </p>
          </div>

          {/* Student Educational Case Draft Form */}
          <form
            onSubmit={handleStudentSubmit}
            style={{
              background: 'var(--accent-soft)',
              padding: '1rem',
              borderRadius: '18px',
              marginBottom: '1.1rem',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 2fr auto',
              gap: '0.6rem',
              alignItems: 'center'
            }}
          >
            <input
              type="text"
              placeholder="Anonymized patient (e.g., 55M Ward 2)"
              value={newAlias}
              onChange={(e) => setNewAlias(e.target.value)}
              style={{
                padding: '0.55rem 0.8rem',
                borderRadius: '12px',
                border: '1px solid var(--card-border)',
                background: 'var(--card-solid)',
                color: 'var(--text-main)',
                fontSize: '0.83rem'
              }}
            />
            <input
              type="text"
              placeholder="Recorded vitals"
              value={newVitals}
              onChange={(e) => setNewVitals(e.target.value)}
              style={{
                padding: '0.55rem 0.8rem',
                borderRadius: '12px',
                border: '1px solid var(--card-border)',
                background: 'var(--card-solid)',
                color: 'var(--text-main)',
                fontSize: '0.83rem'
              }}
            />
            <input
              type="text"
              placeholder="Student educational observation (no prescriptions)"
              value={newStudentNote}
              onChange={(e) => setNewStudentNote(e.target.value)}
              style={{
                padding: '0.55rem 0.8rem',
                borderRadius: '12px',
                border: '1px solid var(--card-border)',
                background: 'var(--card-solid)',
                color: 'var(--text-main)',
                fontSize: '0.83rem'
              }}
            />
            <button type="submit" className="btn-pill-primary" style={{ padding: '0.55rem 0.95rem', fontSize: '0.8rem' }}>
              <GraduationCap size={15} /> Submit for Review
            </button>
          </form>

          {/* Doctor Review Queue */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {cases.map((item) => {
              const isApproved = item.status.startsWith('Approved');
              return (
                <div
                  key={item.id}
                  style={{
                    background: 'var(--card-solid)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '18px',
                    padding: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: '0.85rem'
                  }}
                >
                  <div style={{ flex: 1, minWidth: 260 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 800, fontSize: '0.92rem' }}>{item.id}</span>
                      <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>— {item.patientAlias}</span>
                      <span
                        style={{
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          padding: '0.22rem 0.65rem',
                          borderRadius: '999px',
                          background: isApproved ? 'rgba(5, 150, 105, 0.14)' : 'rgba(234, 88, 12, 0.14)',
                          color: isApproved ? '#059669' : '#ea580c',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem'
                        }}
                      >
                        {isApproved ? <CheckCircle2 size={13} /> : <Clock size={13} />}
                        {item.status}
                      </span>
                    </div>

                    <div style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 700, marginTop: '0.3rem' }}>
                      {item.vitals}
                    </div>
                    <p style={{ fontSize: '0.86rem', lineHeight: 1.5, marginTop: '0.35rem' }}>
                      {item.studentNote}
                    </p>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                      {item.submittedBy}
                    </div>
                    {item.doctorRemarks && (
                      <div style={{ fontSize: '0.8rem', color: '#059669', fontWeight: 700, marginTop: '0.35rem' }}>
                        Doctor Sign-Off: {item.doctorRemarks}
                      </div>
                    )}
                  </div>

                  {!isApproved && (
                    <button
                      onClick={() => handleDoctorApprove(item.id)}
                      className="btn-pill-primary"
                      style={{ padding: '0.55rem 1rem', fontSize: '0.8rem' }}
                    >
                      <CheckCircle2 size={15} /> Doctor Approve
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </MagneticTiltCard>
      </RoboticReveal>
    </div>
  );
}