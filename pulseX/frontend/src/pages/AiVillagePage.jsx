import React, { useState } from 'react';
import {
  FileText,
  Bandage,
  ScanBarcode,
  MapPin,
  Upload,
  Volume2,
  AlertCircle,
  CheckCircle2,
  Navigation
} from 'lucide-react';
import { RoboticReveal, MagneticTiltCard } from '../components/MotionPrimitives';

const PHC_LOCATIONS = [
  {
    id: 'phc-1',
    name: 'Mandal Primary Health Centre (PHC)',
    type: 'PHC',
    distance: '1.8 km',
    timing: '24/7 Duty Doctor & Delivery Ward',
    services: 'Free BP/Sugar tests, Rabies & Tetanus vaccines, 108 Ambulance point'
  },
  {
    id: 'phc-2',
    name: 'Jan Aushadhi Generic Pharmacy',
    type: 'Pharmacy',
    distance: '2.3 km',
    timing: '8:00 AM – 9:30 PM',
    services: 'Low-cost generic medicines, ORS packets, digital thermometer & BP strips'
  },
  {
    id: 'phc-3',
    name: 'Area Government Hospital (20-Bed)',
    type: 'Hospital',
    distance: '6.5 km',
    timing: '24/7 Emergency & X-Ray Lab',
    services: 'X-Ray imaging, blood bank, pediatric & maternity specialists'
  }
];

const VILLAGE_DIETS = {
  child: {
    title: 'Growing Child (5–14 yrs)',
    meals: 'Morning: Ragi malt + boiled egg · Lunch: Rice, palak dal & curd · Snack: Roasted groundnuts & jaggery.'
  },
  adult: {
    title: 'Working Adult (15–59 yrs)',
    meals: 'Morning: 3 Idlis + sambar · Lunch: Jowar/brown rice, drumstick dal & greens · Evening: Sprouted moong.'
  },
  senior: {
    title: 'Senior Citizen (60+ yrs)',
    meals: 'Morning: Soft ragi porridge + soaked almonds · Lunch: Soft khichdi with bottle gourd · Dinner: Light vegetable dal soup.'
  }
};

export default function AiVillagePage({ reducedMotion, onOpenSOS }) {
  // Report Simplifier state
  const [reportFileName, setReportFileName] = useState('Sample_CBC_Blood_Report.jpg');
  const [reportSummary, setReportSummary] = useState(
    'Plain-Language Summary: Hemoglobin is 10.6 g/dL (mildly low — common with iron-poor diets). White blood cells and platelets are in normal range. Ask your doctor whether iron-rich foods (ragi, drumstick leaves, jaggery) or supplements are needed.'
  );

  // Injury Check state
  const [injuryType, setInjuryType] = useState('minor-cut');
  const [injuryFileName, setInjuryFileName] = useState('');

  // Food & Diet state
  const [selectedFood, setSelectedFood] = useState('cream-biscuit');
  const [ageGroup, setAgeGroup] = useState('senior');

  // Map Filter state
  const [facilityFilter, setFacilityFilter] = useState('All');

  const handleReportUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReportFileName(file.name);
    setReportSummary(
      `Uploaded "${file.name}". Educational Note: Key lab markers have been organized for easy reading. Confirm exact ranges with your PHC doctor before changing any medicine.`
    );
  };

  const handleSpeakSummary = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(reportSummary);
      utter.lang = 'en-IN';
      window.speechSynthesis.speak(utter);
    }
  };

  const injuryGuidance = {
    'minor-cut': {
      steps: '1. Wash gently with clean running water for 2 minutes. 2. Press with a clean cloth to stop bleeding. 3. Apply antiseptic and cover with sterile gauze.',
      redFlags: 'Seek urgent doctor care if bleeding does not stop after 10 minutes, the cut is deep, or tetanus shot is overdue.'
    },
    'minor-burn': {
      steps: '1. Cool the burn under cool (not ice-cold) running water for 15 minutes. 2. Do NOT apply toothpaste, butter, or oil. 3. Cover loosely with clean non-stick cloth.',
      redFlags: 'Seek urgent care if blisters are larger than your palm, or the burn is on the face, hands, or joints.'
    },
    swelling: {
      steps: '1. Rest the limb and elevate it gently. 2. Apply a wrapped cool compress for 15 minutes. 3. Avoid tight bandages.',
      redFlags: 'Seek urgent care if you cannot bear weight, notice numbness, or see rapid redness spreading.'
    }
  };

  const foodInfo = {
    'cream-biscuit': {
      name: 'Packaged Cream Biscuits (100g)',
      verdict: 'High Added Sugar & Refined Flour (Maida)',
      tip: 'Frequent intake spikes blood sugar. Better village swap: Roasted groundnuts + banana or ragi laddu.'
    },
    'instant-noodles': {
      name: 'Instant Masala Noodles (1 Pack)',
      verdict: 'Very High Sodium (Salt) — Caution for High BP',
      tip: 'One pack holds over half a day’s salt limit. Better swap: Vegetable upma or poha with curry leaves.'
    },
    'packaged-juice': {
      name: 'Sweetened Fruit Drink (200ml)',
      verdict: 'High Liquid Sugar, Low Fiber',
      tip: 'Causes rapid sugar surge without fullness. Better swap: Fresh buttermilk (majjiga) or tender coconut water.'
    }
  };

  const visibleFacilities =
    facilityFilter === 'All'
      ? PHC_LOCATIONS
      : PHC_LOCATIONS.filter((item) => item.type === facilityFilter);

  return (
    <div className="main-wrapper">
      {/* Row 1: Medical Report Simplifier + Injury Guidance */}
      <section className="bento-2-col" style={{ marginBottom: '1.5rem' }}>
        <MagneticTiltCard reducedMotion={reducedMotion}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span
              style={{
                background: 'var(--accent-soft)',
                color: 'var(--accent)',
                padding: '0.3rem 0.75rem',
                borderRadius: '999px',
                fontSize: '0.75rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem'
              }}
            >
              <FileText size={14} /> Report & X-Ray Simplifier
            </span>
            <button
              onClick={handleSpeakSummary}
              className="btn-pill-ghost"
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.78rem' }}
            >
              <Volume2 size={14} /> Listen
            </button>
          </div>

          <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
            Understand Lab Reports in Simple Words
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', marginTop: '0.3rem' }}>
            Upload a blood test or X-ray photo to view plain-language notes and questions for your doctor.
          </p>

          <label
            style={{
              marginTop: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '0.85rem',
              borderRadius: '16px',
              border: '1.5px dashed var(--accent)',
              background: 'var(--accent-soft)',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '0.86rem'
            }}
          >
            <Upload size={16} color="var(--accent)" />
            <span>Upload Report / X-Ray ({reportFileName})</span>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={handleReportUpload}
              style={{ display: 'none' }}
            />
          </label>

          <div
            style={{
              marginTop: '0.85rem',
              background: 'var(--card-solid)',
              border: '1px solid var(--card-border)',
              borderRadius: '14px',
              padding: '0.85rem',
              fontSize: '0.86rem',
              lineHeight: 1.55
            }}
          >
            {reportSummary}
          </div>
        </MagneticTiltCard>

        <MagneticTiltCard reducedMotion={reducedMotion}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span
              style={{
                background: 'var(--accent-soft)',
                color: 'var(--accent)',
                padding: '0.3rem 0.75rem',
                borderRadius: '999px',
                fontSize: '0.75rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem'
              }}
            >
              <Bandage size={14} /> Injury & First-Aid Helper
            </span>
            <button
              onClick={onOpenSOS}
              style={{
                background: '#dc2626',
                color: '#fff',
                border: 'none',
                borderRadius: '999px',
                padding: '0.35rem 0.75rem',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Urgent 108
            </button>
          </div>

          <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
            Preliminary Wound & Burn Guidance
          </h2>

          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
            {[
              { id: 'minor-cut', label: 'Cut / Scrape' },
              { id: 'minor-burn', label: 'Kitchen Burn' },
              { id: 'swelling', label: 'Sprain / Swelling' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setInjuryType(item.id)}
                className={injuryType === item.id ? 'btn-pill-primary' : 'btn-pill-ghost'}
                style={{ padding: '0.42rem 0.8rem', fontSize: '0.78rem' }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <label
            style={{
              marginTop: '0.75rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              fontSize: '0.8rem',
              fontWeight: 600,
              color: 'var(--accent)',
              cursor: 'pointer'
            }}
          >
            <Upload size={14} />
            <span>{injuryFileName ? `Photo attached: ${injuryFileName}` : 'Attach wound photo (optional)'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setInjuryFileName(e.target.files?.[0]?.name || '')}
              style={{ display: 'none' }}
            />
          </label>

          <div
            style={{
              marginTop: '0.65rem',
              background: 'var(--accent-soft)',
              borderRadius: '14px',
              padding: '0.8rem',
              fontSize: '0.85rem',
              lineHeight: 1.5
            }}
          >
            <strong>First-Aid Steps:</strong> {injuryGuidance[injuryType].steps}
          </div>

          <div
            style={{
              marginTop: '0.55rem',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.45rem',
              fontSize: '0.82rem',
              color: '#dc2626',
              fontWeight: 600
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{injuryGuidance[injuryType].redFlags}</span>
          </div>
        </MagneticTiltCard>
      </section>

      {/* Row 2: Packaged Food Decoder + Indian Village Diet */}
      <RoboticReveal reducedMotion={reducedMotion} style={{ marginBottom: '1.5rem' }}>
        <MagneticTiltCard reducedMotion={reducedMotion}>
          <div className="bento-2-col">
            <div>
              <span
                style={{
                  background: 'var(--accent-soft)',
                  color: 'var(--accent)',
                  padding: '0.3rem 0.75rem',
                  borderRadius: '999px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                <ScanBarcode size={14} /> Packaged Food Nutrition Decoder
              </span>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: '0.6rem' }}>
                Check Hidden Sugar & Salt
              </h3>

              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
                {[
                  { id: 'cream-biscuit', label: 'Cream Biscuits' },
                  { id: 'instant-noodles', label: 'Instant Noodles' },
                  { id: 'packaged-juice', label: 'Packaged Juice' }
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setSelectedFood(f.id)}
                    className={selectedFood === f.id ? 'btn-pill-primary' : 'btn-pill-ghost'}
                    style={{ padding: '0.42rem 0.8rem', fontSize: '0.78rem' }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div
                style={{
                  marginTop: '0.8rem',
                  background: 'var(--accent-soft)',
                  borderRadius: '14px',
                  padding: '0.85rem',
                  fontSize: '0.86rem',
                  lineHeight: 1.5
                }}
              >
                <div style={{ fontWeight: 800 }}>{foodInfo[selectedFood].name}</div>
                <div style={{ color: '#dc2626', fontWeight: 700, marginTop: '0.2rem' }}>
                  {foodInfo[selectedFood].verdict}
                </div>
                <div style={{ marginTop: '0.35rem' }}>{foodInfo[selectedFood].tip}</div>
              </div>
            </div>

            <div>
              <span
                style={{
                  background: 'var(--accent-soft)',
                  color: 'var(--accent)',
                  padding: '0.3rem 0.75rem',
                  borderRadius: '999px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                <CheckCircle2 size={14} /> Affordable Village Diet Plan
              </span>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: '0.6rem' }}>
                Local Nutrition by Age Group
              </h3>

              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
                {[
                  { id: 'child', label: 'Child' },
                  { id: 'adult', label: 'Adult' },
                  { id: 'senior', label: 'Senior (60+)' }
                ].map((g) => (
                  <button
                    key={g.id}
                    onClick={() => setAgeGroup(g.id)}
                    className={ageGroup === g.id ? 'btn-pill-primary' : 'btn-pill-ghost'}
                    style={{ padding: '0.42rem 0.8rem', fontSize: '0.78rem' }}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              <div
                style={{
                  marginTop: '0.8rem',
                  background: 'var(--card-solid)',
                  border: '1px solid var(--card-border)',
                  borderRadius: '14px',
                  padding: '0.85rem',
                  fontSize: '0.86rem',
                  lineHeight: 1.55
                }}
              >
                <div style={{ fontWeight: 800, marginBottom: '0.25rem' }}>
                  {VILLAGE_DIETS[ageGroup].title}
                </div>
                <div>{VILLAGE_DIETS[ageGroup].meals}</div>
              </div>
            </div>
          </div>
        </MagneticTiltCard>
      </RoboticReveal>

      {/* Row 3: Village Health Map & Nearby PHC Locator */}
      <RoboticReveal reducedMotion={reducedMotion} delay={0.08}>
        <MagneticTiltCard reducedMotion={reducedMotion}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginBottom: '1rem'
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <MapPin size={20} color="var(--accent)" /> Village Health & PHC Locator
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                Nearby Primary Health Centres, government hospitals, and generic pharmacies.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {['All', 'PHC', 'Hospital', 'Pharmacy'].map((type) => (
                <button
                  key={type}
                  onClick={() => setFacilityFilter(type)}
                  className={facilityFilter === type ? 'btn-pill-primary' : 'btn-pill-ghost'}
                  style={{ padding: '0.42rem 0.85rem', fontSize: '0.8rem' }}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="bento-3-col">
            {visibleFacilities.map((fac) => (
              <div
                key={fac.id}
                style={{
                  background: 'var(--accent-soft)',
                  borderRadius: '18px',
                  padding: '1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '0.6rem'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--accent)' }}>
                      {fac.type}
                    </span>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700 }}>{fac.distance}</span>
                  </div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 800, marginTop: '0.3rem' }}>{fac.name}</h4>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                    {fac.timing}
                  </div>
                  <p style={{ fontSize: '0.82rem', lineHeight: 1.45, marginTop: '0.45rem' }}>
                    {fac.services}
                  </p>
                </div>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fac.name)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-pill-ghost"
                  style={{ justifyContent: 'center', fontSize: '0.8rem', padding: '0.45rem 0.8rem', textDecoration: 'none' }}
                >
                  <Navigation size={14} /> Open in Maps
                </a>
              </div>
            ))}
          </div>
        </MagneticTiltCard>
      </RoboticReveal>
    </div>
  );
}