import React, { useState, useRef, useEffect } from 'react';
import { ScanBarcode, Camera, AlertTriangle, ShieldAlert, CheckCircle2, Search } from 'lucide-react';
import { compressImageFile } from '../../data/aarogyaStore';

const API_BASE = import.meta.env.VITE_BACKEND_URL || import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';

export default function FoodScannerModule({ snapshot, languageObj }) {
  const [barcode, setBarcode] = useState('');
  const [scanningCam, setScanningCam] = useState(false);
  const [productData, setProductData] = useState(null);
  const [foodImage, setFoodImage] = useState('');
  const [foodNote, setFoodNote] = useState('');
  const [aiResult, setAiResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setScanningCam(false);
  };

  useEffect(() => () => stopCamera(), []);

  const startBarcodeCamera = async () => {
    setErrorMsg('');
    if (!('BarcodeDetector' in window)) {
      setErrorMsg(
        'Live barcode camera is supported on Chrome/Android. Enter the barcode number below or upload a food photo.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      streamRef.current = stream;
      setScanningCam(true);

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      }, 100);

      const detector = new window.BarcodeDetector({
        formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128']
      });

      const scanLoop = async () => {
        if (!streamRef.current || !videoRef.current) return;
        try {
          const codes = await detector.detect(videoRef.current);
          if (codes.length > 0) {
            const detected = codes[0].rawValue;
            setBarcode(detected);
            stopCamera();
            lookupFoodBarcode(detected);
            return;
          }
        } catch {
          // Continue scanning frames
        }
        requestAnimationFrame(scanLoop);
      };
      requestAnimationFrame(scanLoop);
    } catch {
      setErrorMsg('Camera permission denied. Enter the barcode digits below or upload a food image.');
    }
  };

  const lookupFoodBarcode = async (codeToLookup) => {
    const cleanCode = (codeToLookup || barcode).trim();
    if (!cleanCode) return;
    setLoading(true);
    setErrorMsg('');
    setProductData(null);

    try {
      const res = await fetch(
        `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(cleanCode)}.json`
      );
      const json = await res.json();
      if (json.status !== 1 || !json.product) {
        setErrorMsg(
          `Barcode ${cleanCode} not found in packaged database. Upload or snap a photo of the food item below to calculate dangers.`
        );
        setLoading(false);
        return;
      }

      const p = json.product;
      const n = p.nutriments || {};
      const dangers = [];

      if ((n.sugars_100g || 0) > 15) {
        dangers.push(`High Sugar (${n.sugars_100g}g / 100g) — Diabetes & blood sugar spike risk`);
      }
      if ((n.sodium_100g || 0) > 0.6 || (n.salt_100g || 0) > 1.5) {
        dangers.push(
          `High Salt/Sodium (${n.salt_100g || (n.sodium_100g * 2.5).toFixed(2)}g / 100g) — High BP & heart strain`
        );
      }
      if ((n['saturated-fat_100g'] || 0) > 5) {
        dangers.push(`High Saturated Fat (${n['saturated-fat_100g']}g / 100g) — Cholesterol risk`);
      }
      if (p.nova_group === 4) {
        dangers.push('NOVA Group 4: Ultra-Processed Food (industrial additives/emulsifiers)');
      }
      if ((p.ingredients_text || '').toLowerCase().includes('palm')) {
        dangers.push('Contains Palm Oil');
      }
      if (p.allergens_tags?.length) {
        dangers.push(
          `Allergens: ${p.allergens_tags.map((a) => a.replace('en:', '')).join(', ')}`
        );
      }

      setProductData({
        name: p.product_name || 'Packaged Food Item',
        brand: p.brands || 'Unknown Brand',
        nutriScore: (p.nutriscore_grade || 'N/A').toUpperCase(),
        calories: n['energy-kcal_100g'] ?? '--',
        sugar: n.sugars_100g ?? '--',
        salt: n.salt_100g ?? '--',
        fat: n.fat_100g ?? '--',
        ingredients: p.ingredients_text || 'Ingredients not listed on barcode',
        dangers:
          dangers.length > 0
            ? dangers
            : ['No extreme nutrient red flags detected per 100g — check serving size.']
      });
    } catch {
      setErrorMsg('Could not reach barcode lookup right now. Upload a photo of the food item below.');
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImageFile(file);
    setFoodImage(compressed);
  };

  const handleCalculateFoodDangers = async () => {
    if (!foodImage && !productData && !foodNote.trim()) {
      setErrorMsg('Please scan/enter a barcode, upload a food image, or type the food name first.');
      return;
    }
    setLoading(true);
    setErrorMsg('');

    const barcodeSummary = productData
      ? `${productData.name} (${productData.brand}) | Calories: ${productData.calories} kcal/100g, Sugar: ${productData.sugar}g, Salt: ${productData.salt}g, Fat: ${productData.fat}g | Ingredients: ${productData.ingredients}`
      : foodNote;

    try {
      const res = await fetch(`${API_BASE}/api/food-analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageDataUrl: foodImage,
          barcodeInfo: barcodeSummary,
          healthConditions: snapshot?.conditions || snapshot?.healthProblems || [],
          language: languageObj?.name || 'English'
        })
      });
      const data = await res.json();
      setAiResult(data.analysis || 'Analysis complete.');
    } catch {
      setAiResult(
        '⚠️ Could not reach pulseX backend API. Check high sugar, excess salt, trans/palm fat, and portion size carefully.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bento-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div>
        <span className="aarogya-pill">
          <ScanBarcode size={14} /> pulseX Food Barcode & Danger Calculator
        </span>
        <h3 style={{ fontSize: '1.15rem', marginTop: '0.4rem' }}>
          Scan Food Barcode or Upload Food Image
        </h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          Calculates nutrition and flags food dangers for <strong>{snapshot?.name}</strong>.
        </p>
      </div>

      <div
        style={{
          padding: '0.9rem',
          borderRadius: '16px',
          background: 'var(--accent-soft)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.65rem'
        }}
      >
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-pill-primary"
            onClick={scanningCam ? stopCamera : startBarcodeCamera}
          >
            <ScanBarcode size={16} /> {scanningCam ? 'Stop Barcode Camera' : 'Scan Food Barcode'}
          </button>
        </div>

        {scanningCam && (
          <video
            ref={videoRef}
            style={{
              width: '100%',
              maxHeight: 220,
              borderRadius: '12px',
              background: '#000',
              objectFit: 'cover'
            }}
            muted
            playsInline
          />
        )}

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <input
            className="aarogya-input"
            style={{ flex: 1, minWidth: 180 }}
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            placeholder="Enter food packet barcode (e.g., 8901058851489)"
          />
          <button
            type="button"
            className="btn-pill-ghost"
            onClick={() => lookupFoodBarcode()}
            disabled={loading}
          >
            <Search size={15} /> Lookup Barcode
          </button>
        </div>
      </div>

      {productData && (
        <div
          style={{
            padding: '1rem',
            borderRadius: '16px',
            background: 'var(--card-solid)',
            border: '1px solid var(--card-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.6rem'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <strong style={{ fontSize: '1rem' }}>{productData.name}</strong>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Brand: {productData.brand}
              </div>
            </div>
            <span className="aarogya-pill">Nutri-Score: {productData.nutriScore}</span>
          </div>

          <div className="bento-2-col" style={{ fontSize: '0.82rem' }}>
            <div className="aarogya-info-box">
              Calories: <strong>{productData.calories} kcal</strong> / 100g
            </div>
            <div className="aarogya-info-box">
              Sugar: <strong>{productData.sugar} g</strong> / 100g
            </div>
            <div className="aarogya-info-box">
              Salt: <strong>{productData.salt} g</strong> / 100g
            </div>
            <div className="aarogya-info-box">
              Total Fat: <strong>{productData.fat} g</strong> / 100g
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginTop: '0.25rem' }}>
            <strong
              style={{
                fontSize: '0.85rem',
                color: '#dc2626',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem'
              }}
            >
              <ShieldAlert size={16} /> Detected Food Dangers:
            </strong>
            {productData.dangers.map((d, idx) => (
              <div
                key={idx}
                style={{
                  fontSize: '0.82rem',
                  padding: '0.45rem 0.7rem',
                  borderRadius: '10px',
                  background: 'rgba(239, 68, 68, 0.1)',
                  color: 'var(--text-main)'
                }}
              >
                ⚠️ {d}
              </div>
            ))}
          </div>
        </div>
      )}

      <div
        style={{
          padding: '0.9rem',
          borderRadius: '16px',
          background: 'var(--card-solid)',
          border: '1px solid var(--card-border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.7rem'
        }}
      >
        <label className="aarogya-label">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <Camera size={15} /> Give Image of Food Item or Nutrition Label
          </span>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="aarogya-input"
            style={{ padding: '0.45rem' }}
            onChange={handlePhotoUpload}
          />
        </label>

        {foodImage && (
          <img
            src={foodImage}
            alt="Food preview"
            style={{ maxHeight: 170, borderRadius: '12px', objectFit: 'cover', alignSelf: 'flex-start' }}
          />
        )}

        <input
          className="aarogya-input"
          value={foodNote}
          onChange={(e) => setFoodNote(e.target.value)}
          placeholder="Optional note (e.g., fried snack, sweet, packet name)..."
        />

        <button
          type="button"
          className="btn-pill-primary"
          onClick={handleCalculateFoodDangers}
          disabled={loading}
        >
          <AlertTriangle size={16} />{' '}
          {loading ? 'Calculating Nutrition & Dangers...' : 'Calculate Nutrition & Food Dangers'}
        </button>
      </div>

      {errorMsg && (
        <div style={{ color: '#ef4444', fontSize: '0.83rem', fontWeight: 600 }}>{errorMsg}</div>
      )}

      {aiResult && (
        <div
          className="aarogya-info-box"
          style={{
            flexDirection: 'column',
            alignItems: 'flex-start',
            whiteSpace: 'pre-wrap',
            lineHeight: 1.55
          }}
        >
          <strong style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent)' }}>
            <CheckCircle2 size={16} /> pulseX Food Danger & Nutrition Calculation
          </strong>
          <div style={{ fontSize: '0.85rem' }}>{aiResult}</div>
        </div>
      )}
    </div>
  );
}