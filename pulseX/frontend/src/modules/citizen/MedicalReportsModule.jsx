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

function buildLocalSimplifiedSummary(title, values, hasPhoto) {
  const hay = `${title} ${values}`.toLowerCase();
  const points = [];

  if (hay.includes('hba1c') || hay.includes('sugar') || hay.includes('glucose')) {
    points.push('• Blood Sugar / HbA1c: Shows recent or 3-month average blood glucose. Values above normal targets mean sugar control needs attention with balanced meals and doctor review.');
  }
  if (hay.includes('hb') || hay.includes('hemoglobin') || hay.includes('cbc') || hay.includes('anemia')) {
    points.push('• Hemoglobin / CBC: Checks oxygen-carrying red blood cells. Lower-than-normal hemoglobin often points to low iron/anemia—ask your doctor about iron-rich foods or supplements.');
  }
  if (hay.includes('tsh') || hay.includes('thyroid')) {
    points.push('• Thyroid (TSH): Reflects thyroid hormone balance, which affects energy, weight, and heart rate—interpret alongside symptoms with a doctor.');
  }
  if (hay.includes('lipid') || hay.includes('cholesterol') || hay.includes('ldl') || hay.includes('triglyceride')) {
    points.push('• Lipid Panel: Tracks cholesterol and fats in the blood; excess fried/trans fats and low activity can push levels higher.');
  }
  if (points.length === 0) {
    points.push(`• ${title}: ${hasPhoto ? 'Uploaded report image saved to your local vault.' : 'Report notes recorded.'} Compare any out-of-range numbers with the lab reference column on your sheet.`);
  }
  points.push('• Questions for Your Doctor: "Which values here are outside the healthy range for me, and should we adjust diet, tests, or medicines?"');
  return points.join('\n');
}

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
    const compressed = await compressImageFile(f);
    setPhoto(compressed);
    if (compressed) {
      setAiExplain(
        `Simplified Preview (${title} · ${reportDate}):\n` +
          buildLocalSimplifiedSummary(title, values || 'Report photo attached', true) +
          '\n\nTip: Click "Ask AI What This Means" below to run full image + profile analysis.'
      );
    }
  };

  const handleAddReport = async (e) => {
    e.preventDefault();
    if (!values.trim() && !photo) return;

    const cleanValues = values.trim() || 'Attached image report';
    const simplifiedNote = buildLocalSimplifiedSummary(title, cleanValues, Boolean(photo));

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
      values: cleanValues,
      simplifiedNote,
      reportDate,
      photo: vaultMediaId ? '' : photo,
      vaultMediaId
    });
    setReports(next);
    setAiExplain(`Simplified Report Summary (${title.trim()} · ${reportDate}):\n${simplifiedNote}`);
    setValues('');
    setPhoto('');
    onDataChanged?.();
  };

  const handleExplainReport = async (rep) => {
    setLoadingId(rep.id);
    const localFallback = rep.simplifiedNote || buildLocalSimplifiedSummary(rep.title, rep.values, Boolean(rep.photo));
    const res = await askHybridHealthAi({
      question: `Extract and simplify the key medical report details in easy-to-understand language for my profile: ${rep.title} (${rep.reportDate}) — Values/Notes: ${rep.values}`,
      role: 'citizen',
      languageObj,
      healthId: snapshot.healthId,
      fallbackUser: user,
      activeFamilyObj,
      imageDataUrl: rep.photo || ''
    });

    const combinedText = res.ok
      ? `${res.contextBadge} (${res.sourceLabel})\n\n${res.answer}`
      : `${res.contextBadge} (${res.sourceLabel})\n\n${localFallback}\n\n${res.answer}`;
    setAiExplain(combinedText);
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
          <Upload size={15} /> Save & Simplify Report
        </button>
      </form>

      {aiExplain && (
        <div className="bento-card" style={{ borderColor: 'var(--accent)', whiteSpace: 'pre-line', fontSize: '0.9rem', lineHeight: 1.55 }}>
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
              <div key={rep.id} className="aarogya-info-box" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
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
                  <Sparkles size={14} /> {loadingId === rep.id ? 'Simplifying...' : 'Ask AI What This Means'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}