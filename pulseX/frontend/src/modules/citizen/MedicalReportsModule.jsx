import React, { useState } from 'react';
import { FileText, Sparkles, Upload } from 'lucide-react';
import {
  BUCKETS,
  getBucketRecords,
  addBucketRecord,
  askHybridHealthAi
} from '../../data/linkedHealthChain';
import { saveMediaToVault } from '../../data/offlineVault';
import { compressImageFile } from '../../data/aarogyaStore';

export default function MedicalReportsModule({
  snapshot,
  user,
  activeFamilyObj,
  languageObj,
  onDataChanged
}) {
  const [reports, setReports] = useState(() => getBucketRecords(BUCKETS.REPORTS, snapshot.healthId));
  const [title, setTitle] = useState('Blood Sugar / HbA1c Report');
  const [values, setValues] = useState('');
  const [reportDate, setReportDate] = useState(new Date().toISOString().slice(0, 10));
  const [photo, setPhoto] = useState('');
  const [aiExplain, setAiExplain] = useState('');
  const [loadingId, setLoadingId] = useState('');

  const handleFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setPhoto(await compressImageFile(f));
  };

  const handleAddReport = async (e) => {
    e.preventDefault();
    if (!values.trim() && !photo) return;

    let vaultMediaId = '';
    if (photo) {
      vaultMediaId = await saveMediaToVault({
        healthId: snapshot.healthId,
        kind: 'medical-report',
        title: `${title.trim()} (${reportDate})`,
        dataUrl: photo
      });
    }

    const next = addBucketRecord(BUCKETS.REPORTS, snapshot.healthId, {
      title: title.trim(),
      values: values.trim() || 'Attached image report',
      reportDate,
      photo: vaultMediaId ? '' : photo,
      vaultMediaId
    });
    setReports(next);
    setValues('');
    setPhoto('');
    onDataChanged?.();
  };

  const handleExplainReport = async (rep) => {
    setLoadingId(rep.id);
    const res = await askHybridHealthAi({
      question: `Explain this medical report in plain language for my profile: ${rep.title} (${rep.reportDate}) — Values: ${rep.values}`,
      role: 'citizen',
      languageObj,
      healthId: snapshot.healthId,
      fallbackUser: user,
      activeFamilyObj,
      imageDataUrl: rep.photo || ''
    });
    setAiExplain(`${res.contextBadge} (${res.sourceLabel})\n\n${res.answer}`);
    setLoadingId('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <form onSubmit={handleAddReport} className="bento-card aarogya-form">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FileText size={20} color="var(--accent)" />
          <h3>Medical Reports & Records — {snapshot.healthId}</h3>
        </div>

        <div className="bento-3-col">
          <label className="aarogya-label">
            Report Type
            <select className="aarogya-input" value={title} onChange={(e) => setTitle(e.target.value)}>
              <option>Blood Sugar / HbA1c Report</option>
              <option>Complete Blood Count (CBC / Hb)</option>
              <option>Lipid / Cholesterol Panel</option>
              <option>Thyroid (TSH) Report</option>
              <option>Doctor Prescription</option>
            </select>
          </label>
          <label className="aarogya-label">
            Report Date
            <input className="aarogya-input" type="date" value={reportDate} onChange={(e) => setReportDate(e.target.value)} />
          </label>
          <label className="aarogya-label">
            Upload Report Photo (Optional)
            <input className="aarogya-input" type="file" accept="image/*" onChange={handleFile} style={{ padding: '0.45rem' }} />
          </label>
        </div>

        <label className="aarogya-label">
          Key Numbers / Notes from Report
          <input
            className="aarogya-input"
            value={values}
            onChange={(e) => setValues(e.target.value)}
            placeholder="e.g., HbA1c 7.9%, Fasting Sugar 152 mg/dL, Hb 10.4 g/dL"
          />
        </label>

        <button type="submit" className="btn-pill-primary" style={{ alignSelf: 'flex-start' }}>
          <Upload size={15} /> Save Report to Vault
        </button>
      </form>

      {aiExplain && (
        <div className="bento-card" style={{ borderColor: 'var(--accent)', whiteSpace: 'pre-line', fontSize: '0.9rem' }}>
          {aiExplain}
        </div>
      )}

      <div className="bento-card">
        <h4 style={{ marginBottom: '0.65rem' }}>Stored Reports ({reports.length})</h4>
        {reports.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No reports saved yet for {snapshot.name}.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {reports.map((rep) => (
              <div key={rep.id} className="aarogya-info-box" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
                <div>
                  <strong>{rep.title}</strong> ({rep.reportDate})
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>{rep.values}</div>
                </div>
                <button
                  type="button"
                  className="btn-pill-ghost"
                  style={{ padding: '0.35rem 0.8rem', fontSize: '0.78rem' }}
                  disabled={loadingId === rep.id}
                  onClick={() => handleExplainReport(rep)}
                >
                  <Sparkles size={14} /> {loadingId === rep.id ? 'Explaining...' : 'Ask AI What This Means'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}