import React, { useState } from 'react';
import { PhoneCall, AlertTriangle, Shield, CheckCircle2 } from 'lucide-react';

const GOLDEN_HOUR_GUIDES = [
  {
    title: 'Chest Pain / Suspected Heart Attack',
    steps: 'Seat the person calmly, loosen tight clothing, call 108 immediately, and do not let them walk or drive themselves.'
  },
  {
    title: 'Stroke (FAST Check)',
    steps: 'Check Face droop, Arm weakness, Speech slurring — if any appear, it is Time to call 108 immediately. Note exact start time.'
  },
  {
    title: 'Snake / Scorpion Bite (Rural Emergency)',
    steps: 'Keep the bitten limb still and below heart level, remove rings/bangles, call 108 for antivenom. NEVER cut, suck, or tie tight tourniquet.'
  },
  {
    title: 'Road Accident Bleeding',
    steps: 'Ensure traffic safety first, press clean cloth firmly onto bleeding wound, do NOT move neck/back if spine injury is suspected, dial 108.'
  }
];

export default function EmergencySupportModule({ snapshot, user, onOpenSOS }) {
  const [alertSent, setAlertSent] = useState(false);
  const sosPhone = user?.profile?.sosPhone || '108';
  const sosName = user?.profile?.sosName || 'Family Emergency Contact';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div
        className="bento-card"
        style={{ borderColor: '#ef4444', background: 'rgba(220, 38, 38, 0.12)' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
          <div>
            <span className="aarogya-pill" style={{ background: '#dc2626' }}>
              <Shield size={13} /> PARAMEDIC EMERGENCY CARD
            </span>
            <h3 style={{ marginTop: '0.5rem' }}>
              {snapshot.name} · ID: {snapshot.healthId}
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Age: <strong>{snapshot.age}</strong> · Gender: <strong>{snapshot.gender}</strong> · Blood Group:{' '}
              <strong>{snapshot.bloodGroup}</strong>
            </p>
            <p style={{ fontSize: '0.88rem', marginTop: '0.25rem' }}>
              <strong>Conditions:</strong> {snapshot.conditions.join(', ') || 'None listed'} ·{' '}
              <strong>Allergies:</strong> {snapshot.allergies.join(', ') || 'None listed'}
            </p>
            <p style={{ fontSize: '0.86rem', marginTop: '0.25rem' }}>
              <strong>Saved Family SOS:</strong> {sosName} ({sosPhone})
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <a
              href="tel:108"
              className="btn-pill-primary"
              style={{ background: '#dc2626', textDecoration: 'none' }}
            >
              <PhoneCall size={16} /> Call 108 Ambulance
            </a>
            <a
              href="tel:112"
              className="btn-pill-ghost"
              style={{ borderColor: '#ef4444', color: '#ef4444', textDecoration: 'none' }}
            >
              Call 112
            </a>
            <button
              type="button"
              className="btn-pill-ghost"
              onClick={() => {
                setAlertSent(true);
                onOpenSOS?.();
              }}
            >
              Trigger SOS Modal
            </button>
          </div>
        </div>

        {alertSent && (
          <div className="aarogya-info-box" style={{ marginTop: '0.8rem' }}>
            <CheckCircle2 size={16} color="#10b981" />
            <span>
              Emergency Card prepared for {sosName} ({sosPhone}) with Health ID {snapshot.healthId}.
            </span>
          </div>
        )}
      </div>

      <div className="bento-2-col">
        {GOLDEN_HOUR_GUIDES.map((g) => (
          <div key={g.title} className="bento-card">
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.4rem' }}>
              <AlertTriangle size={17} color="#ef4444" /> {g.title}
            </h4>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
              {g.steps}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}