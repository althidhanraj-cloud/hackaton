import React, { useState } from 'react';
import { Bell, Check, XCircle, Clock } from 'lucide-react';
import {
  BUCKETS,
  getBucketRecords,
  addBucketRecord,
  updateBucketRecords
} from '../../data/linkedHealthChain';

export default function SetReminderModule({ snapshot, onDataChanged }) {
  const [items, setItems] = useState(() => getBucketRecords(BUCKETS.REMINDERS, snapshot.healthId));
  const [title, setTitle] = useState('');
  const [type, setType] = useState('Medicine');
  const [time, setTime] = useState('08:00 AM');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const next = addBucketRecord(BUCKETS.REMINDERS, snapshot.healthId, {
      title: title.trim(),
      type,
      time,
      status: 'Pending'
    });
    setItems(next);
    setTitle('');
    onDataChanged?.();
  };

  const setStatus = (id, status) => {
    const next = updateBucketRecords(BUCKETS.REMINDERS, snapshot.healthId, (list) =>
      list.map((r) => (r.id === id ? { ...r, status } : r))
    );
    setItems(next);
    onDataChanged?.();
  };

  const missedCount = items.filter((i) => i.status === 'Missed').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <form onSubmit={handleAdd} className="bento-card aarogya-form">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Bell size={20} color="var(--accent)" />
          <h3>Medicine, Vitals & Wound Reminders — {snapshot.name}</h3>
        </div>

        <div className="bento-3-col">
          <label className="aarogya-label">
            Reminder Name
            <input
              className="aarogya-input"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Morning BP Tablet / Wound Dressing"
            />
          </label>
          <label className="aarogya-label">
            Category
            <select className="aarogya-input" value={type} onChange={(e) => setType(e.target.value)}>
              <option>Medicine</option>
              <option>Vitals Check</option>
              <option>Wound Dressing</option>
              <option>Doctor Follow-Up</option>
            </select>
          </label>
          <label className="aarogya-label">
            Daily Time
            <input
              className="aarogya-input"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="e.g., 08:00 AM"
            />
          </label>
        </div>

        <button type="submit" className="btn-pill-primary" style={{ alignSelf: 'flex-start' }}>
          <Clock size={15} /> Add Reminder
        </button>
      </form>

      {missedCount > 0 && (
        <div className="aarogya-info-box" style={{ borderColor: '#f59e0b' }}>
          ⚠️ {missedCount} missed reminder(s) noted. Never skip prescribed BP or sugar tablets during fasting without consulting your PHC doctor.
        </div>
      )}

      <div className="bento-card">
        <h4 style={{ marginBottom: '0.65rem' }}>Today’s Schedule ({items.length})</h4>
        {items.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No reminders scheduled yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {items.map((r) => (
              <div
                key={r.id}
                className="aarogya-info-box"
                style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}
              >
                <div>
                  <strong>{r.title}</strong> · {r.type} · <span>{r.time}</span> ·{' '}
                  <strong
                    style={{
                      color:
                        r.status === 'Taken' ? '#10b981' : r.status === 'Missed' ? '#ef4444' : 'var(--accent)'
                    }}
                  >
                    {r.status}
                  </strong>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button
                    type="button"
                    className="btn-pill-ghost"
                    style={{ padding: '0.32rem 0.7rem', fontSize: '0.76rem' }}
                    onClick={() => setStatus(r.id, 'Taken')}
                  >
                    <Check size={13} /> Taken
                  </button>
                  <button
                    type="button"
                    className="btn-pill-ghost"
                    style={{ padding: '0.32rem 0.7rem', fontSize: '0.76rem' }}
                    onClick={() => setStatus(r.id, 'Missed')}
                  >
                    <XCircle size={13} /> Missed
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}