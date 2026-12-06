import React, { useState } from 'react';
import { GraduationCap, Send, CheckCircle2 } from 'lucide-react';
import { BUCKETS, getBucketRecords, addBucketRecord } from '../../data/linkedHealthChain';
import { MEDICAL_DEPARTMENTS, detectDepartment, pushNotification } from '../../data/aarogyaStore';

export default function StudentSupportModule({ snapshot, onDataChanged }) {
  const [questions, setQuestions] = useState(() =>
    getBucketRecords(BUCKETS.SUPPORT, 'STUDENT_DESK')
  );
  const [department, setDepartment] = useState('General Medicine');
  const [doubt, setDoubt] = useState('');
  const [postedMsg, setPostedMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!doubt.trim()) return;
    const autoDept = detectDepartment([department], doubt);
    const next = addBucketRecord(BUCKETS.SUPPORT, 'STUDENT_DESK', {
      citizenHealthId: snapshot.healthId,
      citizenAge: snapshot.age,
      citizenGender: snapshot.gender,
      department: autoDept,
      question: doubt.trim(),
      replies: []
    });
    setQuestions(next);
    setDoubt('');
    pushNotification({
      targetRole: 'student',
      title: `🎓 New Citizen Doubt (${autoDept})`,
      message: `Citizen ${snapshot.healthId} asked an educational question in Student Support.`
    });
    setPostedMsg(`Posted to ${autoDept} supervised students (strictly educational, doctor visible).`);
    onDataChanged?.();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <form onSubmit={handleSubmit} className="bento-card aarogya-form">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <GraduationCap size={21} color="var(--accent)" />
          <h3>Student Support Desk (Supervised Educational Doubts)</h3>
        </div>
        <div className="aarogya-info-box" style={{ fontSize: '0.82rem' }}>
          Medical & nursing students explain health habits, lab terms, and nutrition clearly under doctor oversight. Students never prescribe medicines.
        </div>

        <label className="aarogya-label">
          Topic Department
          <select className="aarogya-input" value={department} onChange={(e) => setDepartment(e.target.value)}>
            {MEDICAL_DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </label>

        <label className="aarogya-label">
          Ask Your Wellness or Report Question
          <textarea
            className="aarogya-input"
            rows={3}
            required
            value={doubt}
            onChange={(e) => setDoubt(e.target.value)}
            placeholder="e.g., Why does drinking tea right after meals reduce iron absorption?"
          />
        </label>

        <button type="submit" className="btn-pill-primary" style={{ alignSelf: 'flex-start' }}>
          <Send size={15} /> Ask Supervised Students
        </button>

        {postedMsg && (
          <div className="aarogya-info-box">
            <CheckCircle2 size={16} color="#10b981" />
            <span>{postedMsg}</span>
          </div>
        )}
      </form>

      <div className="bento-card">
        <h4 style={{ marginBottom: '0.65rem' }}>Recent Community Doubts ({questions.length})</h4>
        {questions.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No questions posted yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {questions.map((q) => (
              <div key={q.id} className="aarogya-info-box" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: '0.4rem' }}>
                  <strong>{q.citizenHealthId} ({q.citizenGender}, Age {q.citizenAge})</strong>
                  <span className="aarogya-pill">{q.department}</span>
                </div>
                <p style={{ fontSize: '0.88rem' }}>{q.question}</p>
                {(q.replies || []).length > 0 ? (
                  q.replies.map((r, i) => (
                    <div key={i} style={{ fontSize: '0.82rem', color: 'var(--accent)', fontWeight: 600 }}>
                      ↳ {r.by}: {r.text}
                    </div>
                  ))
                ) : (
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    Waiting for a supervised student explanation...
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