import React, { useState } from 'react';
import { ShoppingBag, AlertTriangle, CheckCircle2, Sparkles, Trash2 } from 'lucide-react';
import { askHybridHealthAi } from '../../data/linkedHealthChain';

const MART_ITEMS = [
  {
    id: 'm1',
    name: 'WHO-Formula ORS Packets (Pack of 5)',
    price: 110,
    category: 'Hydration',
    note: 'Standard electrolyte salts for diarrhea & heat exhaustion (not sugary fruit drinks).',
    tags: ['safe-general']
  },
  {
    id: 'm2',
    name: 'Sterile First-Aid & Non-Stick Wound Kit',
    price: 240,
    category: 'First Aid',
    note: 'Includes sterile gauze, non-stick dressings & medical tape for safe home wound cover.',
    tags: ['diabetic-friendly']
  },
  {
    id: 'm3',
    name: 'Digital Upper-Arm BP Monitor',
    price: 1650,
    category: 'Vitals Device',
    note: 'Helpful for tracking morning & evening BP in the Health Table.',
    tags: ['bp-helpful']
  },
  {
    id: 'm4',
    name: 'Glucometer + 25 Blood Sugar Test Strips',
    price: 890,
    category: 'Vitals Device',
    note: 'Tracks fasting and post-meal glucose at home.',
    tags: ['diabetic-helpful']
  },
  {
    id: 'm5',
    name: 'Commercial Chocolate Malt Health Drink (500g)',
    price: 320,
    category: 'Nutrition',
    note: 'Packaged malt powder with ~35% added sugar.',
    tags: ['high-sugar']
  },
  {
    id: 'm6',
    name: 'OTC NSAID Painkiller Strip (Ibuprofen / Diclofenac)',
    price: 45,
    category: 'OTC Pain Relief',
    note: 'Common shop pain tablet — can raise BP and irritate stomach/kidneys if taken often.',
    tags: ['nsaid-risk']
  }
];

export default function MediMartModule({ snapshot, user, activeFamilyObj, languageObj }) {
  const [cart, setCart] = useState([]);
  const [aiNote, setAiNote] = useState('');
  const [checkingId, setCheckingId] = useState('');
  const [orderPlaced, setOrderPlaced] = useState(false);

  const getCautionForItem = (item) => {
    if (item.tags.includes('high-sugar') && snapshot.hasDiabetes) {
      return 'CAUTION: Linked profile has Diabetes/High Sugar — high added sugar may spike glucose.';
    }
    if (item.tags.includes('nsaid-risk') && (snapshot.hasHighBp || snapshot.hasHeartOrKidney)) {
      return 'CAUTION: Linked profile has High BP / Heart-Kidney risk — ask a doctor before using OTC NSAIDs.';
    }
    return '';
  };

  const addToCart = (item) => {
    setOrderPlaced(false);
    setCart((prev) => [...prev, { ...item, cartUid: `${item.id}-${Date.now()}` }]);
  };

  const removeFromCart = (uid) => {
    setCart((prev) => prev.filter((c) => c.cartUid !== uid));
  };

  const askBeforeBuying = async (item) => {
    setCheckingId(item.id);
    const res = await askHybridHealthAi({
      question: `Is "${item.name}" (${item.note}) safe or useful for my linked health profile?`,
      role: 'citizen',
      languageObj,
      healthId: snapshot.healthId,
      fallbackUser: user,
      activeFamilyObj
    });
    setAiNote(`✓ ${res.contextBadge} (${res.sourceLabel})\n\n${res.answer}`);
    setCheckingId('');
  };

  const total = cart.reduce((sum, i) => sum + i.price, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="bento-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShoppingBag size={21} color="var(--accent)" />
          <h3>Medi Mart — Condition-Safe Indian Health Essentials</h3>
        </div>
        <div className="aarogya-info-box" style={{ marginTop: '0.7rem', fontSize: '0.82rem' }}>
          <Sparkles size={15} color="var(--accent)" />
          <span>{snapshot.contextBadge}</span>
        </div>
      </div>

      {aiNote && (
        <div className="bento-card" style={{ borderColor: 'var(--accent)', whiteSpace: 'pre-line', fontSize: '0.88rem' }}>
          {aiNote}
        </div>
      )}

      <div className="bento-2-col">
        {MART_ITEMS.map((item) => {
          const caution = getCautionForItem(item);
          return (
            <div
              key={item.id}
              className="bento-card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '0.6rem',
                borderColor: caution ? '#f59e0b' : 'var(--card-border)'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <span className="aarogya-pill">{item.category}</span>
                  <strong>₹{item.price}</strong>
                </div>
                <h4 style={{ marginTop: '0.5rem', fontSize: '0.96rem' }}>{item.name}</h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  {item.note}
                </p>
                {caution && (
                  <div
                    className="aarogya-info-box"
                    style={{ marginTop: '0.55rem', borderColor: '#f59e0b', fontSize: '0.78rem' }}
                  >
                    <AlertTriangle size={16} color="#f59e0b" style={{ flexShrink: 0 }} />
                    <span>{caution}</span>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-pill-primary"
                  style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem' }}
                  onClick={() => addToCart(item)}
                >
                  Add to Request List
                </button>
                <button
                  type="button"
                  className="btn-pill-ghost"
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
                  disabled={checkingId === item.id}
                  onClick={() => askBeforeBuying(item)}
                >
                  <Sparkles size={13} /> {checkingId === item.id ? 'Checking...' : 'Ask AI First'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* REQUEST SUMMARY CART */}
      <div className="bento-card">
        <h4 style={{ marginBottom: '0.55rem' }}>Local PHC / Jan Aushadhi Request List ({cart.length})</h4>
        {cart.length === 0 ? (
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>No items added yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {cart.map((c) => (
              <div key={c.cartUid} className="aarogya-info-box" style={{ justifyContent: 'space-between' }}>
                <span>{c.name} — <strong>₹{c.price}</strong></span>
                <button
                  type="button"
                  className="btn-pill-ghost"
                  style={{ padding: '0.25rem 0.55rem' }}
                  onClick={() => removeFromCart(c.cartUid)}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.4rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <strong>Estimated Total: ₹{total}</strong>
              <button
                type="button"
                className="btn-pill-primary"
                onClick={() => {
                  setOrderPlaced(true);
                  setCart([]);
                }}
              >
                Save Offline Pharmacy Checklist
              </button>
            </div>
          </div>
        )}
        {orderPlaced && (
          <div className="aarogya-info-box" style={{ marginTop: '0.65rem' }}>
            <CheckCircle2 size={16} color="#10b981" />
            <span>Checklist saved! Show this list at your nearest Jan Aushadhi Kendra or PHC pharmacy.</span>
          </div>
        )}
      </div>
    </div>
  );
}