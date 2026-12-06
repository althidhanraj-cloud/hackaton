import React, { useState } from 'react';
import { PlusCircle, CheckCircle2, MapPin } from 'lucide-react';
import {
  BUCKETS,
  getBucketRecords,
  addBucketRecord,
  updateBucketRecords
} from '../../data/linkedHealthChain';
import { pushNotification } from '../../data/aarogyaStore';

export default function GiveSupportModule({ user, onDataChanged }) {
  const [needs, setNeeds] = useState(() =>
    getBucketRecords(BUCKETS.SUPPORT, 'COMMUNITY_NEEDS')
  );
  const [volunteers, setVolunteers] = useState(() =>
    getBucketRecords(BUCKETS.SUPPORT, 'COMMUNITY_VOLUNTEERS')
  );
  const [offerType, setOfferType] = useState('Blood Donor');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [town, setTown] = useState('');
  const [registeredMsg, setRegisteredMsg] = useState('');

  const handlePledgeHelp = (req) => {
    const helperName = user?.name || 'Local Volunteer';
    const next = updateBucketRecords(BUCKETS.SUPPORT, 'COMMUNITY_NEEDS', (list) =>
      list.map((item) =>
        item.id === req.id && !(item.volunteers || []).includes(helperName)
          ? { ...item, volunteers: [...(item.volunteers || []), helperName] }
          : item
      )
    );
    setNeeds(next);
    pushNotification({
      targetRole: 'all',
      title: `💚 Volunteer Pledged Help (${req.needType})`,
      message: `${helperName} offered help for "${req.area}" — ${req.details}`
    });
    onDataChanged?.();
  };

  const handleRegisterVolunteer = (e) => {
    e.preventDefault();
    if (!town.trim()) return;
    const next = addBucketRecord(BUCKETS.SUPPORT, 'COMMUNITY_VOLUNTEERS', {
      name: user?.name || 'Volunteer',
      offerType,
      bloodGroup: offerType === 'Blood Donor' ? bloodGroup : 'N/A',
      town: town.trim()
    });
    setVolunteers(next);
    setTown('');
    setRegisteredMsg('Thank you! You are listed as a verified nearby community responder.');
    onDataChanged?.();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="bento-card">
        <h3 style={{ marginBottom: '0.65rem' }}>People Nearby Who Need Help ({needs.length})</h3>
        {needs.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            No open help requests right now. Check back anytime or register as a volunteer below.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {needs.map((req) => {
              const alreadyHelped = (req.volunteers || []).includes(user?.name || 'Local Volunteer');
              return (
                <div key={req.id} className="aarogya-info-box" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
                  <div>
                    <strong>{req.needType}</strong> · <MapPin size={13} /> {req.area} ({req.urgency})
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>{req.details}</div>
                  </div>
                  <button
                    type="button"
                    className={alreadyHelped ? 'btn-pill-ghost' : 'btn-pill-primary'}
                    style={{ padding: '0.4rem 0.85rem', fontSize: '0.78rem' }}
                    disabled={alreadyHelped}
                    onClick={() => handlePledgeHelp(req)}
                  >
                    {alreadyHelped
                      ? `✓ Pledged (${req.volunteers.length})`
                      : `Offer Help (${(req.volunteers || []).length})`}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <form onSubmit={handleRegisterVolunteer} className="bento-card aarogya-form">
        <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <PlusCircle size={18} color="var(--accent)" /> Register as a Local Support Volunteer
        </h4>

        <div className="bento-3-col">
          <label className="aarogya-label">
            How Can You Help?
            <select className="aarogya-input" value={offerType} onChange={(e) => setOfferType(e.target.value)}>
              <option>Blood Donor</option>
              <option>PHC Ride / Transport</option>
              <option>First-Aid Kit Responder</option>
              <option>Medicine Delivery Helper</option>
            </select>
          </label>
          <label className="aarogya-label">
            Blood Group (if Donor)
            <select className="aarogya-input" value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)}>
              <option>O+</option><option>O-</option><option>A+</option><option>A-</option>
              <option>B+</option><option>B-</option><option>AB+</option><option>AB-</option>
            </select>
          </label>
          <label className="aarogya-label">
            Your Town / Village
            <input className="aarogya-input" required value={town} onChange={(e) => setTown(e.target.value)} placeholder="e.g., Salur" />
          </label>
        </div>

        <button type="submit" className="btn-pill-primary" style={{ alignSelf: 'flex-start' }}>
          Join Local Volunteer Network
        </button>

        {registeredMsg && (
          <div className="aarogya-info-box">
            <CheckCircle2 size={16} color="#10b981" />
            <span>{registeredMsg}</span>
          </div>
        )}

        {volunteers.length > 0 && (
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Active Local Volunteers: {volunteers.slice(0, 5).map((v) => `${v.name} (${v.offerType} · ${v.town})`).join(' | ')}
          </div>
        )}
      </form>
    </div>
  );
}