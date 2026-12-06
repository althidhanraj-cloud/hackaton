import React, { useState } from 'react';
import { Users, UserPlus, CheckCircle2 } from 'lucide-react';
import { addFamilyMember } from '../../data/linkedHealthChain';

export default function MyFamilyModule({
  user,
  familyProfiles,
  activeHealthId,
  onSelectHealthId,
  onFamilyAdded
}) {
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('Mother');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Female');
  const [bloodGroup, setBloodGroup] = useState('B+');
  const [conditionsText, setConditionsText] = useState('');
  const [createdBanner, setCreatedBanner] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const condList = conditionsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const added = addFamilyMember(user.email, {
      name,
      relation,
      age,
      gender,
      bloodGroup,
      conditions: condList
    });
    setName('');
    setAge('');
    setConditionsText('');
    setCreatedBanner(
      `Created isolated profile for ${added.name} with separate Health ID ${added.healthId} — records will NEVER mix.`
    );
    onFamilyAdded?.();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="bento-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.7rem' }}>
          <Users size={21} color="var(--accent)" />
          <h3>My Family — Separate Citizen Health IDs (Zero Data Mixing)</h3>
        </div>

        <div className="bento-2-col">
          {familyProfiles.map((member) => {
            const isActive = member.healthId === activeHealthId;
            return (
              <div
                key={member.healthId}
                className="aarogya-info-box"
                style={{
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  borderColor: isActive ? 'var(--accent)' : 'var(--card-border)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: '0.4rem' }}>
                  <strong>{member.name} ({member.relation})</strong>
                  <span className="aarogya-pill">{member.healthId}</span>
                </div>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Age {member.age} · {member.gender} · Blood: {member.bloodGroup}
                </span>
                <span style={{ fontSize: '0.82rem' }}>
                  Conditions: {(member.conditions || []).join(', ') || 'None'}
                </span>
                <button
                  type="button"
                  className={isActive ? 'btn-pill-primary' : 'btn-pill-ghost'}
                  style={{ padding: '0.38rem 0.85rem', fontSize: '0.78rem', marginTop: '0.3rem' }}
                  onClick={() => onSelectHealthId(member.healthId)}
                >
                  {isActive ? '✓ Currently Active Patient' : `Switch Active Patient to ${member.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleAdd} className="bento-card aarogya-form">
        <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <UserPlus size={18} color="var(--accent)" /> Add Family Member (Generates Unique Health ID)
        </h4>

        <div className="bento-3-col">
          <label className="aarogya-label">
            Member Name
            <input className="aarogya-input" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Lakshmi" />
          </label>
          <label className="aarogya-label">
            Relation
            <select className="aarogya-input" value={relation} onChange={(e) => setRelation(e.target.value)}>
              <option>Mother</option>
              <option>Father</option>
              <option>Spouse</option>
              <option>Child</option>
              <option>Grandparent</option>
            </select>
          </label>
          <label className="aarogya-label">
            Age
            <input className="aarogya-input" type="number" min="1" max="110" required value={age} onChange={(e) => setAge(e.target.value)} placeholder="e.g., 64" />
          </label>
          <label className="aarogya-label">
            Gender
            <select className="aarogya-input" value={gender} onChange={(e) => setGender(e.target.value)}>
              <option>Female</option>
              <option>Male</option>
              <option>Other</option>
            </select>
          </label>
          <label className="aarogya-label">
            Blood Group
            <select className="aarogya-input" value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)}>
              <option>O+</option><option>O-</option><option>A+</option><option>A-</option>
              <option>B+</option><option>B-</option><option>AB+</option><option>AB-</option>
            </select>
          </label>
          <label className="aarogya-label">
            Existing Conditions (comma separated)
            <input className="aarogya-input" value={conditionsText} onChange={(e) => setConditionsText(e.target.value)} placeholder="e.g., Diabetes, High BP" />
          </label>
        </div>

        <button type="submit" className="btn-pill-primary" style={{ alignSelf: 'flex-start' }}>
          Create Separate Family Health ID
        </button>

        {createdBanner && (
          <div className="aarogya-info-box">
            <CheckCircle2 size={16} color="#10b981" />
            <span>{createdBanner}</span>
          </div>
        )}
      </form>
    </div>
  );
}