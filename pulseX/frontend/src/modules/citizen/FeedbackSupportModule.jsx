import React, { useState } from 'react';
import { MessageSquare, Star, CheckCircle2 } from 'lucide-react';
import { BUCKETS, getBucketRecords, addBucketRecord } from '../../data/linkedHealthChain';

export default function FeedbackSupportModule({ user, onDataChanged }) {
  const key = user?.email || 'citizen';
  const [tickets, setTickets] = useState(() => getBucketRecords(BUCKETS.FEEDBACK, key));
  const [category, setCategory] = useState('Care Experience Rating');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [sentBanner, setSentBanner] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    const ticketNo = `TKT-${Math.floor(1000 + Math.random() * 8999)}`;
    const next = addBucketRecord(BUCKETS.FEEDBACK, key, {
      ticketNo,
      category,
      rating,
      message: message.trim(),
      status: 'Logged (Queued for Review)'
    });
    setTickets(next);
    setMessage('');
    setSentBanner(`Thank you! Ticket ${ticketNo} saved safely (works offline & auto-syncs).`);
    onDataChanged?.();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <form onSubmit={handleSubmit} className="bento-card aarogya-form">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <MessageSquare size={20} color="var(--accent)" />
          <h3>Feedback & App Support</h3>
        </div>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
          Report bugs, rate your care experience, suggest rural features, or flag unsafe community posts.
        </p>

        <div className="bento-2-col">
          <label className="aarogya-label">
            Category
            <select className="aarogya-input" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>Care Experience Rating</option>
              <option>Report App Bug / Error</option>
              <option>Flag Unsafe Community Post</option>
              <option>Suggest New Rural Feature</option>
            </select>
          </label>

          <label className="aarogya-label">
            Rating (1–5 Stars)
            <div style={{ display: 'flex', gap: '0.35rem', paddingTop: '0.35rem' }}>
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  className={`aarogya-chip ${rating >= num ? 'selected' : ''}`}
                  onClick={() => setRating(num)}
                >
                  <Star size={13} /> {num}
                </button>
              ))}
            </div>
          </label>
        </div>

        <label className="aarogya-label">
          Your Message
          <textarea
            className="aarogya-input"
            rows={3}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write what worked well or what we should improve..."
          />
        </label>

        <button type="submit" className="btn-pill-primary" style={{ alignSelf: 'flex-start' }}>
          Submit Feedback Ticket
        </button>

        {sentBanner && (
          <div className="aarogya-info-box">
            <CheckCircle2 size={16} color="#10b981" />
            <span>{sentBanner}</span>
          </div>
        )}
      </form>

      {tickets.length > 0 && (
        <div className="bento-card">
          <h4 style={{ marginBottom: '0.6rem' }}>Your Submitted Tickets ({tickets.length})</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {tickets.map((t) => (
              <div key={t.id} className="aarogya-info-box" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
                <div>
                  <strong>{t.ticketNo} · {t.category}</strong> ({t.rating}★) — {t.message}
                </div>
                <span className="aarogya-pill">{t.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}