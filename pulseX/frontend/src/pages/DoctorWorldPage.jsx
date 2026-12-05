import React, { useState, useEffect } from 'react';
import {
  Stethoscope,
  CheckCircle2,
  Clock,
  Wifi,
  WifiOff,
  RefreshCw,
  ScanBarcode,
  FileText
} from 'lucide-react';
import { RoboticReveal, MagneticTiltCard } from '../components/MotionPrimitives';

export default function DoctorWorldPage({
  reducedMotion,
  cases,
  onApproveCase
}) {
  const [isOfflineSim, setIsOfflineSim] = useState(false);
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

  // Practical doctor tool: Barcode / Label Checker + Report Helper
  const [docTool, setDocTool] = useState('barcode');
  const [barcodeInput, setBarcodeInput] = useState('8901234567890 - Herbal Electrolyte & Sugar Mix');
  const [barcodeResult, setBarcodeResult] = useState(
    'Label Flag: High added sucrose (22g per serving) + moderate sodium. Helpful for doctors advising diabetic or hypertensive patients who bring commercial powders/packets.'
  );

  useEffect(() => {
    try {
      localStorage.setItem('aarogya_offline_queue', JSON.stringify(offlineQueue));
    } catch {
      // Ignore storage errors
    }
  }, [offlineQueue]);

  const handleSyncNow = () => {
    setIsOfflineSim(false);
    setOfflineQueue((prev) => prev.map((item) => ({ ...item, synced: true })));
  };

  const handleInspectBarcode = (e) => {
    e.preventDefault();
    if (!barcodeInput.trim()) return;
    setBarcodeResult(
      `Checked "${barcodeInput.trim()}": Verify ingredient list, sugar/sodium load, and potential interaction with routine antihypertensive or glycemic care before advising the patient.`
    );
  };

  const pendingSync = offlineQueue.filter((i) => !i.synced).length;

  return (
    <div className="main-wrapper">
      {/* Doctor Header */}
      <MagneticTiltCard
        reducedMotion={reducedMotion}
        style={{ background: 'var(--hero-surface)', marginBottom: '1.5rem' }}
      >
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
          <Stethoscope size={14} /> Doctor World · Clinical Verification & Village Triage
        </span>
        <h1 style={{ fontSize: '1.7rem', fontWeight: 800, color: '#0f172a', marginTop: '0.55rem' }}>
          Supervise Student Notes, Sync ASHA Vitals & Check Patient Packets
        </h1>
        <p style={{ color: '#1e293b', fontSize: '0.9rem', marginTop: '0.3rem', maxWidth: '66ch' }}>
          Only qualified doctors approve clinical notes and guide care decisions. Use barcode/label
          checks and synced ASHA vitals to make fast, grounded decisions.
        </p>
      </MagneticTiltCard>

      {/* Row 1: Doctor Approval Queue */}
      <section style={{ marginBottom: '1.5rem' }}>
        <MagneticTiltCard reducedMotion={reducedMotion}>
          <h2 style={{ fontSize: '1.22rem', fontWeight: 800, marginBottom: '0.85rem' }}>
            Pending Student & Case Approvals ({cases.filter((c) => !c.status.startsWith('Approved')).length} Pending)
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            {cases.map((item) => {
              const approved = item.status.startsWith('Approved');
              return (
                <div
                  key={item.id}
                  style={{
                    background: 'var(--card-solid)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '16px',
                    padding: '0.95rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: '0.8rem'
                  }}
                >
                  <div style={{ flex: 1, minWidth: 260 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <strong>{item.id}</strong>
                      <span style={{ fontWeight: 700 }}>{item.patientAlias}</span>
                      <span
                        style={{
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          padding: '0.2rem 0.65rem',
                          borderRadius: '999px',
                          background: approved ? 'rgba(5, 150, 105, 0.14)' : 'rgba(234, 88, 12, 0.14)',
                          color: approved ? '#10b981' : '#f97316',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem'
                        }}
                      >
                        {approved ? <CheckCircle2 size={13} /> : <Clock size={13} />}
                        {item.status}
                      </span>
                    </div>

                    <div style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 700, marginTop: '0.25rem' }}>
                      {item.vitals}
                    </div>
                    <p style={{ fontSize: '0.85rem', lineHeight: 1.5, marginTop: '0.35rem' }}>
                      {item.studentNote}
                    </p>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      {item.submittedBy}
                    </div>
                    {item.doctorRemarks && (
                      <div style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 700, marginTop: '0.3rem' }}>
                        Doctor Sign-Off: {item.doctorRemarks}
                      </div>
                    )}
                  </div>

                  {!approved && (
                    <button
                      onClick={() => onApproveCase(item.id)}
                      className="btn-pill-primary"
                      style={{ padding: '0.5rem 0.95rem', fontSize: '0.8rem' }}
                    >
                      <CheckCircle2 size={14} /> Approve & Sign Off
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </MagneticTiltCard>
      </section>

      {/* Row 2: Offline ASHA Sync + Practical Doctor Barcode/Report Tools */}
      <RoboticReveal reducedMotion={reducedMotion}>
        <div className="bento-2-col">
          <MagneticTiltCard reducedMotion={reducedMotion}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <span
                style={{
                  background: isOfflineSim ? 'rgba(234, 88, 12, 0.15)' : 'var(--accent-soft)',
                  color: isOfflineSim ? '#f97316' : 'var(--accent)',
                  padding: '0.28rem 0.75rem',
                  borderRadius: '999px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                {isOfflineSim ? <WifiOff size={13} /> : <Wifi size={13} />}
                {isOfflineSim ? 'Offline Queue Mode' : 'Synced with PHC'}
              </span>
              <button
                onClick={handleSyncNow}
                className="btn-pill-primary"
                style={{ padding: '0.4rem 0.85rem', fontSize: '0.76rem' }}
              >
                <RefreshCw size={13} /> Sync ASHA Logs ({pendingSync})
              </button>
            </div>

            <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Village ASHA Vitals Feed</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.75rem' }}>
              {offlineQueue.map((rec) => (
                <div
                  key={rec.id}
                  style={{
                    background: 'var(--accent-soft)',
                    borderRadius: '12px',
                    padding: '0.65rem 0.85rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.82rem'
                  }}
                >
                  <span>
                    <strong>{rec.patient}</strong> · BP {rec.bp} · Sugar {rec.sugar} · SpO₂ {rec.spo2}%
                  </span>
                  <span style={{ fontWeight: 700, color: rec.synced ? '#10b981' : '#f97316' }}>
                    {rec.synced ? 'Synced' : 'Pending Sync'}
                  </span>
                </div>
              ))}
            </div>
          </MagneticTiltCard>

          <MagneticTiltCard reducedMotion={reducedMotion}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Practical Clinic Tools</h3>
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                <button
                  onClick={() => setDocTool('barcode')}
                  className={docTool === 'barcode' ? 'btn-pill-primary' : 'btn-pill-ghost'}
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}
                >
                  <ScanBarcode size={13} /> Barcode Check
                </button>
                <button
                  onClick={() => setDocTool('report')}
                  className={docTool === 'report' ? 'btn-pill-primary' : 'btn-pill-ghost'}
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}
                >
                  <FileText size={13} /> Patient Note Aid
                </button>
              </div>
            </div>

            {docTool === 'barcode' ? (
              <div>
                <form onSubmit={handleInspectBarcode} style={{ display: 'flex', gap: '0.45rem', marginBottom: '0.65rem' }}>
                  <input
                    type="text"
                    value={barcodeInput}
                    onChange={(e) => setBarcodeInput(e.target.value)}
                    placeholder="Enter barcode or packaged item name..."
                    style={{
                      flex: 1,
                      padding: '0.52rem 0.8rem',
                      borderRadius: '12px',
                      border: '1px solid var(--card-border)',
                      background: 'var(--card-solid)',
                      color: 'var(--text-main)',
                      fontSize: '0.82rem'
                    }}
                  />
                  <button type="submit" className="btn-pill-primary" style={{ padding: '0.52rem 0.9rem', fontSize: '0.78rem' }}>
                    Check
                  </button>
                </form>
                <div style={{ background: 'var(--accent-soft)', borderRadius: '12px', padding: '0.75rem', fontSize: '0.83rem', lineHeight: 1.5 }}>
                  {barcodeResult}
                </div>
              </div>
            ) : (
              <div style={{ background: 'var(--accent-soft)', borderRadius: '12px', padding: '0.8rem', fontSize: '0.83rem', lineHeight: 1.55 }}>
                <strong>Clear Patient Handout Tip:</strong> After approving a plan, translate medical jargon into 2–3 plain sentences and highlight exact return-to-clinic warning signs in the patient’s preferred language.
              </div>
            )}
          </MagneticTiltCard>
        </div>
      </RoboticReveal>
    </div>
  );
}