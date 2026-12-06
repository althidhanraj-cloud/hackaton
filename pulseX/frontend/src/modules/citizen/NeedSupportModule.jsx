import React, { useState } from 'react';
import { HelpCircle, MapPin, CheckCircle2 } from 'lucide-react';
import { BUCKETS, getBucketRecords, addBucketRecord } from '../../data/linkedHealthChain';
import { pushNotification } from '../../data/aarogyaStore';

export default function NeedSupportModule({ snapshot, user, onDataChanged }) {
  const [requests, setRequests] = useState(() =>
    getBucketRecords(BUCKETS.SUPPORT, 'COMMUNITY_NEEDS')
  );
  const [needType, setNeedType] = useState('Urgent Blood Unit');
  const [area, setArea] = useState('');
  const [details, setDetails] = useState('');
  const [urgency, setUrgency] = useState('Urgent (Today)');
  const [posted, setPosted] = useState(false);

  const handlePost = (e) => {
    e.preventDefault();
    if (!area.trim() || !details.trim()) return;
    const next = addBucketRecord(BUCKETS.SUPPORT, 'COMMUNITY_NEEDS', {
      requesterName: user?.name || snapshot.name,
      healthId: snapshot.healthId,
      needType,
      area: area.trim(),
      details: details.trim(),
      urgency,
      volunteers: []
    });
    setRequests(next);
    pushNotification({
      targetRole: 'all',
      title: `🤝 Community Help Needed: ${needType}`,
      message: `${area.trim()} (${urgency}) — ${details.trim()}`
    });
    setArea('');
    setDetails('');
    setPosted(true);
    onDataChanged?.();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <form onSubmit={handlePost} className="bento-card aarogya-form">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <HelpCircle size={21} color="var(--accent)" />
          <h3>Need a Support — Request Local Community Help</h3>
        </div>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
          Post verified local needs (blood unit, PHC ride, wheelchair, or elder caregiver support). Stored separately from your medical records.
        </p>

        <div className="bento-3-col">
          <label className="aarogya-label">
            Type of Support
            <select className="aarogya-input" value={needType} onChange={(e) => setNeedType(e.target.value)}>
              <option>Urgent Blood Unit</option>
              <option>Transport / Auto to PHC</option>
              <option>Wheelchair / Oxygen Support</option>
              <option>First-Aid / Medicine Drop-Off</option>
              <option>Elder Caregiver Assistance</option>
            </select>
          </label>
          <label className="aarogya-label">
            Urgency Level
            <select className="aarogya-input" value={urgency} onChange={(e) => setUrgency(e.target.value)}>
              <option>Urgent (Today)</option>
              <option>Within 2–3 Days</option>
              <option>Planned Visit</option>
            </select>
          </label>
          <label className="aarogya-label">
            Village / Town / Landmark
            <input className="aarogya-input" required value={area} onChange={(e) => setArea(e.target.value)} placeholder="e.g., Salur Bus Stand / PHC Road" />
          </label>
        </div>

        <label className="aarogya-label">
          Details (Blood group, timing, or hospital ward — avoid sharing private IDs)
          <textarea
            className="aarogya-input"
            rows={2}
            required
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="e.g., Need O+ blood donor at District Hospital Ward 2 before 5 PM..."
          />
        </label>

        <button type="submit" className="btn-pill-primary" style={{ alignSelf: 'flex-start' }}>
          Broadcast Support Request
        </button>

        {posted && (
          <div className="aarogya-info-box">
            <CheckCircle2 size={16} color="#10b981" />
            <span>Request published to Give Our Support & nearby notifications!</span>
          </div>
        )}
      </form>

      <div className="bento-card">
        <h4 style={{ marginBottom: '0.65rem' }}>Active Local Requests ({requests.length})</h4>
        {requests.length === 0 ? (
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>No active requests posted yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {requests.map((r) => (
              <div key={r.id} className="aarogya-info-box" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: '0.4rem' }}>
                  <strong>{r.needType} · <MapPin size={13} /> {r.area}</strong>
                  <span className="aarogya-pill">{r.urgency}</span>
                </div>
                <p style={{ fontSize: '0.86rem' }}>{r.details}</p>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  Posted by {r.requesterName} · Volunteers pledged: {(r.volunteers || []).length}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}