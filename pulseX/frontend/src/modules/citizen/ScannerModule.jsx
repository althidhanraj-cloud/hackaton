import React, { useState } from 'react';
import { ScanLine, Camera, Sparkles, CheckCircle2 } from 'lucide-react';
import { askHybridHealthAi } from '../../data/linkedHealthChain';
import { saveMediaToVault } from '../../data/offlineVault';
import {
  compressImageFile,
  addInjuryCase,
  detectDepartment,
  pushNotification
} from '../../data/aarogyaStore';

const DEMO_SCANS = [
  {
    type: 'Minor Injury',
    label: 'Demo Scan: Small Cut on Foot',
    text: 'Small 1cm minor cut on right foot from walking barefoot outdoors. Slight bleeding.'
  },
  {
    type: 'Medicine Strip',
    label: 'Demo Scan: Painkiller (Ibuprofen / Diclofenac)',
    text: 'Over-the-counter NSAID painkiller strip bought from local shop for knee pain. Is this safe for my profile?'
  },
  {
    type: 'Lab Report',
    label: 'Demo Scan: Lab Report (HbA1c 8.4%, Hb 9.8)',
    text: 'Lab report shows HbA1c 8.4%, Fasting Glucose 178 mg/dL, Hemoglobin 9.8 g/dL. Explain in simple words.'
  }
];

export default function ScannerModule({
  snapshot,
  user,
  activeFamilyObj,
  languageObj,
  onDataChanged
}) {
  const [scanType, setScanType] = useState('Minor Injury');
  const [scanText, setScanText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [shareToCareTeam, setShareToCareTeam] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [sharedMsg, setSharedMsg] = useState('');

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImageFile(file);
    setImageUrl(compressed);
  };

  const runScan = async (e) => {
    e.preventDefault();
    if (!scanText.trim() && !imageUrl) return;
    setLoading(true);
    setSharedMsg('');

    const prompt = `[${scanType} SCAN] ${scanText.trim() || 'Analyze the uploaded image safely.'}`;
    const res = await askHybridHealthAi({
      question: prompt,
      role: 'citizen',
      languageObj,
      healthId: snapshot.healthId,
      fallbackUser: user,
      activeFamilyObj,
      imageDataUrl: imageUrl
    });

    setResult(res);
    setLoading(false);

    if (imageUrl) {
      await saveMediaToVault({
        healthId: snapshot.healthId,
        kind: `scanner-${scanType.toLowerCase().replace(/\s+/g, '-')}`,
        title: scanText.trim() || `${scanType} Scan`,
        dataUrl: imageUrl
      });
    }

    if (scanType === 'Minor Injury' && shareToCareTeam) {
      const dept = detectDepartment([scanType], scanText);
      const newCase = {
        id: `INJ-${Math.floor(300 + Math.random() * 699)}`,
        citizenHealthId: snapshot.healthId,
        citizenAge: snapshot.age,
        citizenGender: snapshot.gender,
        injuryType: 'Scanned Minor Injury',
        department: dept,
        description: `${scanText.trim()} (Linked Conditions: ${snapshot.conditions.join(', ') || 'None'})`,
        imageDataUrl: imageUrl,
        aiFirstAid: res.answer,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        studentAnalyses: [],
        doctorReview: ''
      };
      addInjuryCase(newCase);
      pushNotification({
        targetRole: 'student',
        title: `🩹 New Real Scanned Injury (${newCase.id})`,
        message: `Shared from ${snapshot.healthId} (${dept}) for supervised analysis.`
      });
      pushNotification({
        targetRole: 'doctor',
        title: `🩺 Scanned Minor Injury (${snapshot.healthId})`,
        message: `Department: ${dept} — ready for clinical review.`
      });
      setSharedMsg(`Shared anonymized case ${newCase.id} with available Doctors & Medical Students!`);
      onDataChanged?.();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <form onSubmit={runScan} className="bento-card aarogya-form">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ScanLine size={21} color="var(--accent)" />
          <h3>Report, Medicine & Minor Injury Scanner</h3>
        </div>

        <div className="aarogya-info-box" style={{ fontSize: '0.82rem' }}>
          <Sparkles size={15} color="var(--accent)" />
          <span>{snapshot.contextBadge}</span>
        </div>

        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          {DEMO_SCANS.map((demo) => (
            <button
              key={demo.label}
              type="button"
              className="aarogya-chip"
              onClick={() => {
                setScanType(demo.type);
                setScanText(demo.text);
              }}
            >
              ⚡ {demo.label}
            </button>
          ))}
        </div>

        <div className="bento-2-col">
          <label className="aarogya-label">
            What Are You Scanning?
            <select className="aarogya-input" value={scanType} onChange={(e) => setScanType(e.target.value)}>
              <option>Minor Injury</option>
              <option>Medicine Strip</option>
              <option>Lab Report</option>
            </select>
          </label>

          <label className="aarogya-label">
            Camera / Upload Image (Optional)
            <input
              className="aarogya-input"
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhoto}
              style={{ padding: '0.45rem' }}
            />
          </label>
        </div>

        {imageUrl && (
          <img
            src={imageUrl}
            alt="Scan preview"
            style={{ maxHeight: 150, borderRadius: '14px', objectFit: 'cover', alignSelf: 'flex-start' }}
          />
        )}

        <label className="aarogya-label">
          Describe the Cut / Medicine Name / Report Values
          <textarea
            className="aarogya-input"
            rows={3}
            value={scanText}
            onChange={(e) => setScanText(e.target.value)}
            placeholder="e.g., Minor foot cut while walking, or Metformin 500mg strip, or HbA1c 8.4%..."
          />
        </label>

        {scanType === 'Minor Injury' && (
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.86rem' }}>
            <input
              type="checkbox"
              checked={shareToCareTeam}
              onChange={(e) => setShareToCareTeam(e.target.checked)}
            />
            Share anonymized injury case for available Doctors & Medical Students to analyze
          </label>
        )}

        <button type="submit" className="btn-pill-primary" disabled={loading} style={{ alignSelf: 'flex-start' }}>
          <Camera size={16} /> {loading ? 'Analyzing Against Linked Profile...' : 'Run Condition-Safe Scan'}
        </button>
      </form>

      {result && (
        <div className="bento-card" style={{ borderColor: 'var(--accent)' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent)', marginBottom: '0.4rem' }}>
            ✓ {result.contextBadge} · {result.sourceLabel}
          </div>
          <div style={{ whiteSpace: 'pre-line', fontSize: '0.92rem', lineHeight: 1.6 }}>
            {result.answer}
          </div>
          {sharedMsg && (
            <div className="aarogya-info-box" style={{ marginTop: '0.8rem' }}>
              <CheckCircle2 size={16} color="#10b981" />
              <span>{sharedMsg}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}