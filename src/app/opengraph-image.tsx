import { ImageResponse } from 'next/og';

export const alt = 'LakbayPass — Philippine Expressway Toll & RFID Calculator';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#fafafa',
          color: '#111111',
          padding: '64px 72px',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '38px', fontWeight: 700, letterSpacing: '-0.03em' }}>
              Lakbay
            </span>
            <span
              style={{
                background: '#0a0a0a',
                color: '#ffffff',
                padding: '6px 16px',
                borderRadius: '12px',
                fontSize: '32px',
                fontWeight: 700,
              }}
            >
              Pass
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              background: '#f2f2f2',
              borderRadius: '999px',
              padding: '10px 20px',
              fontSize: '20px',
              fontWeight: 600,
              color: '#2e2e2e',
            }}
          >
            2026 TRB Matrices · Free Web App
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '940px' }}>
          <div
            style={{
              fontSize: '74px',
              fontWeight: 700,
              lineHeight: 1.04,
              letterSpacing: '-0.03em',
              color: '#0a0a0a',
            }}
          >
            Every peso before the toll gate.
          </div>
          <div style={{ fontSize: '28px', color: '#525252', lineHeight: 1.35 }}>
            Philippine expressway toll calculator for NLEX, SCTEX, TPLEX, Skyway, SLEX, CALAX, STAR, and CCLEX.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: '14px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#e8f6ef',
                color: '#168052',
                padding: '10px 18px',
                borderRadius: '999px',
                fontSize: '20px',
                fontWeight: 700,
              }}
            >
              Easytrip Split
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#ebf5fc',
                color: '#1677b8',
                padding: '10px 18px',
                borderRadius: '999px',
                fontSize: '20px',
                fontWeight: 700,
              }}
            >
              Autosweep Split
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: '#f3eefe',
                color: '#6d28d9',
                padding: '10px 18px',
                borderRadius: '999px',
                fontSize: '20px',
                fontWeight: 700,
              }}
            >
              Ambagan Budget
            </div>
          </div>

          <div style={{ fontSize: '22px', fontWeight: 600, color: '#6b6b6b' }}>
            13 Expressways · 98 Plazas
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
