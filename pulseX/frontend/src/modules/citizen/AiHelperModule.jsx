import React, { useState, useEffect } from 'react';
import { Bot, Send, Sparkles, ShieldCheck } from 'lucide-react';
import { askHybridHealthAi } from '../../data/linkedHealthChain';

export default function AiHelperModule({
  snapshot,
  user,
  activeFamilyObj,
  languageObj
}) {
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    setMessages([
      {
        sender: 'ai',
        text: `${languageObj?.greeting || 'Namaste!'}\nAsk me anything about symptoms, minor cuts, BP/sugar meals, or medicines. I read ${snapshot.name}'s linked profile safely without mixing family records.`,
        badge: snapshot.contextBadge,
        source: 'Linked Safety Ready'
      }
    ]);
  }, [snapshot.healthId, snapshot.name, snapshot.contextBadge, languageObj?.greeting]);

  const quickQuestions = [
    'I got a small minor cut on my foot — what should I do?',
    'Why does my sugar rise after eating white rice?',
    'Safe home steps for mild evening headache & high BP?',
    'What foods help improve low iron / weakness?'
  ];

  const handleSend = async (customText) => {
    const q = (customText ?? input).trim();
    if (!q || busy) return;
    setInput('');
    setMessages((prev) => [...prev, { sender: 'user', text: q }]);
    setBusy(true);

    const res = await askHybridHealthAi({
      question: q,
      role: 'citizen',
      languageObj,
      healthId: snapshot.healthId,
      fallbackUser: user,
      activeFamilyObj
    });

    setMessages((prev) => [
      ...prev,
      {
        sender: 'ai',
        text: res.answer,
        badge: res.contextBadge,
        source: res.sourceLabel
      }
    ]);
    setBusy(false);
  };

  return (
    <div className="bento-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Bot size={22} color="var(--accent)" />
          <div>
            <h3>AI Health Helper (Online Gemini + Offline Safety Engine)</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Reads separated buckets read-only so conditions like Diabetes automatically adapt care advice.
            </p>
          </div>
        </div>
        <span className="aarogya-pill">
          <ShieldCheck size={13} /> {snapshot.hasDiabetes ? 'Diabetes-Aware Mode' : 'Standard Safety Mode'}
        </span>
      </div>

      <div className="aarogya-info-box" style={{ fontSize: '0.8rem' }}>
        <Sparkles size={15} color="var(--accent)" />
        <span>{snapshot.contextBadge}</span>
      </div>

      <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
        {quickQuestions.map((qq) => (
          <button key={qq} type="button" className="aarogya-chip" onClick={() => handleSend(qq)}>
            {qq}
          </button>
        ))}
      </div>

      <div className="aarogya-chat-log" style={{ maxHeight: 380 }}>
        {messages.map((m, idx) => (
          <div key={idx} className={`aarogya-msg ${m.sender === 'user' ? 'user' : 'ai'}`}>
            {m.badge && (
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent)', marginBottom: '0.35rem' }}>
                ✓ {m.badge} ({m.source})
              </div>
            )}
            {m.text}
          </div>
        ))}
        {busy && <div className="aarogya-msg ai">Checking linked profile & preparing safe guidance...</div>}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        style={{ display: 'flex', gap: '0.5rem' }}
      >
        <input
          className="aarogya-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about cuts, sugar, BP, diet, or symptoms..."
        />
        <button type="submit" className="btn-pill-primary" disabled={busy}>
          <Send size={16} /> Send
        </button>
      </form>
    </div>
  );
}