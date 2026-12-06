import React, { useMemo } from 'react';

// Standard Code 128B encoding patterns
const CODE128_PATTERNS = [
  '212222','222122','222221','121223','121322','131222','122213','122312','132212','221213',
  '221312','231212','112232','122132','122231','113222','123122','123221','223211','221132',
  '221231','213212','223112','312131','311222','321122','321221','312212','322112','322211',
  '212123','212321','232121','111323','131123','131321','112313','132113','132311','211313',
  '231113','231311','112133','112331','132131','113123','113321','133121','313121','211331',
  '231131','213113','213311','213131','311123','311321','331121','312113','312311','332111',
  '314111','221411','431111','111224','111422','121124','121421','141122','141221','112214',
  '112412','122114','122411','142112','142211','241211','221114','413111','241112','134111',
  '111242','121142','121241','114212','124112','124211','411212','421112','421211','212141',
  '214121','412121','111143','111341','131141','114113','114311','411113','411311','113141',
  '114131','311141','411131','211412','211214','211232','2331112'
];

function encodeCode128B(text) {
  const clean = String(text || 'AAR-1001').replace(/[^\x20-\x7E]/g, '');
  let checksum = 104; // Start Code B
  const codes = [104];

  for (let i = 0; i < clean.length; i++) {
    const val = clean.charCodeAt(i) - 32;
    codes.push(val);
    checksum += val * (i + 1);
  }

  codes.push(checksum % 103);
  codes.push(106); // Stop pattern

  return codes.map((c) => CODE128_PATTERNS[c]).join('');
}

export default function IdBarcode({ value = 'AAR-1001', label, height = 44 }) {
  const { bars, totalWidth } = useMemo(() => {
    const pattern = encodeCode128B(value);
    const items = [];
    let x = 10; // Quiet zone padding

    for (let i = 0; i < pattern.length; i++) {
      const width = Number(pattern[i]) * 1.6;
      if (i % 2 === 0) {
        items.push({ x, width });
      }
      x += width;
    }

    return { bars: items, totalWidth: x + 10 };
  }, [value]);

  return (
    <div
      style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '12px',
        padding: '0.55rem 0.85rem',
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.2rem',
        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)'
      }}
    >
      {label && (
        <span
          style={{
            fontSize: '0.65rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: '#64748b'
          }}
        >
          {label}
        </span>
      )}
      <svg
        width={Math.min(totalWidth, 240)}
        height={height}
        viewBox={`0 0 ${totalWidth} ${height}`}
        role="img"
        aria-label={`Barcode for ${value}`}
      >
        {bars.map((bar, idx) => (
          <rect
            key={idx}
            x={bar.x}
            y={0}
            width={bar.width}
            height={height}
            fill="#0f172a"
          />
        ))}
      </svg>
      <span
        style={{
          fontFamily: 'monospace',
          fontSize: '0.78rem',
          fontWeight: 700,
          letterSpacing: '0.14em',
          color: '#0f172a'
        }}
      >
        {value}
      </span>
    </div>
  );
}