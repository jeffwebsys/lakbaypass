'use client';

import { useEffect } from 'react';
import { Car, Coffee, MapPin, ShieldCheck, X } from 'lucide-react';
import { TOLL_COLORS } from '@/lib/toll/colors';
import { BUY_ME_A_COFFEE_URL } from '@/lib/siteConfig';
import { LakbayMascot } from '../LakbayMascot';

interface CoPilotDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CoPilotDrawer({ open, onClose }: CoPilotDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Lakbay Co-Pilot Guide"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        background: 'rgb(10 10 10 / 0.45)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        justifyContent: 'flex-end',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '420px',
          height: '100%',
          background: '#FAFAFA',
          borderLeft: '1px solid #E2E2E2',
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
        }}
      >
        <div
          style={{
            padding: '14px 18px',
            background: '#FFFFFF',
            borderBottom: '1px solid #E2E2E2',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: '16px', fontWeight: 700, color: '#111111' }}>
            Lakbay Co-Pilot Guide
          </span>
          <button
            type="button"
            aria-label="Close Co-Pilot guide"
            onClick={onClose}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '999px',
              border: '1px solid #E2E2E2',
              background: '#FAFAFA',
              color: '#111111',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div
            style={{
              background: '#0A0A0A',
              borderRadius: '16px',
              padding: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              color: '#F5F5F5',
            }}
          >
            <LakbayMascot pose="cruising" size={74} onDark label="Lakbay mascot" />
            <div>
              <div style={{ fontSize: '16px', fontWeight: 600 }}>Hi! I’m Lakbay</div>
              <div style={{ fontSize: '12.5px', color: '#A3A3A3', lineHeight: 1.45, marginTop: '3px' }}>
                Your quick co-pilot for Philippine expressway tolls, RFID splits, and road-trip budgets.
              </div>
            </div>
          </div>

          <div style={{ background: '#FFFFFF', border: '1px solid #E2E2E2', borderRadius: '14px', padding: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <MapPin size={16} color="#111111" />
              <span style={{ fontSize: '14px', fontWeight: 600, color: '#111111' }}>Interactive Map Pointers</span>
            </div>
            <p style={{ margin: 0, fontSize: '12.5px', lineHeight: 1.55, color: '#2E2E2E' }}>
              Tap any gate dot directly on the map to set it as your Origin or Exit. Use the Prev /
              Next buttons or tap any leg card in the sidebar to zoom the map camera to that toll pointer.
            </p>
          </div>

          <div style={{ background: '#FFFFFF', border: '1px solid #E2E2E2', borderRadius: '14px', padding: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <Car size={16} color={TOLL_COLORS.autosweep} />
              <span style={{ fontSize: '14px', fontWeight: 600, color: '#111111' }}>Philippine Vehicle Classes</span>
            </div>
            <p style={{ margin: 0, fontSize: '12.5px', lineHeight: 1.55, color: '#2E2E2E' }}>
              • Class 1: Cars, SUVs, vans &amp; 400cc+ motorcycles<br />
              • Class 2: Buses &amp; 2-axle light trucks (over 7 ft)<br />
              • Class 3: Heavy 3+ axle trucks &amp; trailers
            </p>
          </div>

          <div style={{ background: '#FFFFFF', border: '1px solid #E2E2E2', borderRadius: '14px', padding: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <ShieldCheck size={16} color={TOLL_COLORS.easytrip} />
              <span style={{ fontSize: '14px', fontWeight: 600, color: '#111111' }}>Autosweep vs. Easytrip</span>
            </div>
            <p style={{ margin: 0, fontSize: '12.5px', lineHeight: 1.55, color: '#2E2E2E' }}>
              • Autosweep (Blue): SLEX, Skyway 1–3, TPLEX, STAR, NAIAX, MCX<br />
              • Easytrip (Green): NLEX, SCTEX, CALAX, CAVITEX, NLEX Connector<br />
              Enrolling in One RFID lets a single sticker work across both networks.
            </p>
          </div>

          <a
            href={BUY_ME_A_COFFEE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="bmc-pill"
            style={{ justifyContent: 'center', padding: '10px 14px', fontSize: '13px' }}
          >
            <Coffee size={15} />
            <span>Support LakbayPass on Buy Me a Coffee</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            style={{
              border: 0,
              borderRadius: '999px',
              padding: '12px',
              background: '#0A0A0A',
              color: '#F5F5F5',
              fontSize: '14px',
              fontWeight: 600,
              fontFamily: 'inherit',
              cursor: 'pointer',
            }}
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
