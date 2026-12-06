import React, { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { BUCKETS, getBucketRecords, addBucketRecord } from '../../data/linkedHealthChain';

export default function HealthTableModule({ snapshot, onDataChanged }) {
  const [rows, setRows] = useState(() => getBucketRecords(BUCKETS.VITALS, snapshot.healthId));
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [sugar, setSugar] = useState('');
  const [sugarType, setSugarType] = useState('Fasting');
  const [spo2, setSpo2] = useState('');
  const [weight, setWeight] = useState('');
  const [waterGlasses, setWaterGlasses] = useState('8');
  const [flagAlert, setFlagAlert] = useState('');

  const handleLogVitals = (e) => {
    e.preventDefault();
    const sys = Number(systolic) || 0;
    const dia = Number(diastolic) || 0;
    const sug = Number(sugar) || 0;
    const ox = Number(spo2) || 0;

    const flags = [];
    if (sys >= 140 || dia >= 90) flags.push(`Elevated BP (${sys}/${dia})`);
    if (sug >= 180) flags.push(`High Sugar (${sug} mg/dL)`);
    if (sug > 0 && sug < 70) flags.push(`Low Sugar Risk (${sug} mg/dL)`);
    if (ox > 0 && ox < 94) flags.push(`Low Oxygen SpO2 (${ox}%) — Urgent Check`);

    const next = addBucketRecord(BUCKETS.VITALS, snapshot.healthId, {
      systolic: sys || '--',
      diastolic: dia || '--',
      sugar: sug || '--',
      sugarType,
      spo2: ox || '--',
      weight: weight || '--',
      waterGlasses: Number(waterGlasses) || 0,
      flags
    });

    setRows(next);
    setFlagAlert(
      flags.length
        ? `Watch-Out Flagged: ${flags.join(' · ')}. Share with your PHC doctor or tap 108 if unwell.`
        : 'Vitals logged safely in separated Health Table bucket & queued for sync.'
    );
    setSystolic('');
    setDiastolic('');
    setSugar('');
    setSpo2('');
    onDataChanged?.();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <form onSubmit={handleLogVitals} className="bento-card aarogya-form">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Activity size={20} color="var(--accent)" />
          <h3>Daily Health Table — {snapshot.name} ({snapshot.healthId})</h3>
        </div>

        <div className="bento-3-col">
          <label className="aarogya-label">
            BP Systolic (Top)
            <input className="aarogya-input" type="number" placeholder="e.g., 128" value={systolic} onChange={(e) => setSystolic(e.target.value)} />
          </label>
          <label className="aarogya-label">
            BP Diastolic (Bottom)
            <input className="aarogya-input" type="number" placeholder="e.g., 82" value={diastolic} onChange={(e) => setDiastolic(e.target.value)} />
          </label>
          <label className="aarogya-label">
            Blood Sugar (mg/dL)
            <input className="aarogya-input" type="number" placeholder="e.g., 135" value={sugar} onChange={(e) => setSugar(e.target.value)} />
          </label>
          <label className="aarogya-label">
            Sugar Timing
            <select className="aarogya-input" value={sugarType} onChange={(e) => setSugarType(e.target.value)}>
              <option>Fasting</option>
              <option>After Meal (PP)</option>
              <option>Random</option>
            </select>
          </label>
          <label className="aarogya-label">
            Oxygen SpO₂ (%)
            <input className="aarogya-input" type="number" min="50" max="100" placeholder="e.g., 98" value={spo2} onChange={(e) => setSpo2(e.target.value)} />
          </label>
          <label className="aarogya-label">
            Weight (kg) & Water (Glasses)
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <input className="aarogya-input" type="number" step="0.1" placeholder="kg" value={weight} onChange={(e) => setWeight(e.target.value)} />
              <input className="aarogya-input" type="number" min="0" max="25" placeholder="glasses" value={waterGlasses} onChange={(e) => setWaterGlasses(e.target.value)} />
            </div>
          </label>
        </div>

        <button type="submit" className="btn-pill-primary" style={{ alignSelf: 'flex-start' }}>
          Save Today’s Vitals (Works Offline)
        </button>

        {flagAlert && (
          <div className="aarogya-info-box">
            {flagAlert.includes('Watch-Out') ? (
              <AlertTriangle size={17} color="#f59e0b" />
            ) : (
              <CheckCircle2 size={17} color="#10b981" />
            )}
            <span>{flagAlert}</span>
          </div>
        )}
      </form>

      <div className="bento-card">
        <h4 style={{ marginBottom: '0.7rem' }}>Saved Vitals History ({rows.length})</h4>
        {rows.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            No vitals logged yet for {snapshot.healthId}. Add your first reading above.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {rows.map((r) => (
              <div
                key={r.id}
                className="aarogya-info-box"
                style={{
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  borderColor: r.flags?.length ? '#ef4444' : 'var(--card-border)'
                }}
              >
                <div>
                  <strong>{r.createdAt}</strong> · BP: <strong>{r.systolic}/{r.diastolic}</strong> · Sugar:{' '}
                  <strong>{r.sugar}</strong> ({r.sugarType}) · SpO₂: <strong>{r.spo2}%</strong> · Water:{' '}
                  <strong>{r.waterGlasses} gl</strong>
                </div>
                {r.flags?.length > 0 && (
                  <span className="aarogya-pill" style={{ background: '#dc2626' }}>
                    {r.flags[0]}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}