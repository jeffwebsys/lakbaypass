'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { LakbayMascot } from './LakbayMascot';

export function FloatingMascotGuide() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="floating-mascot-wrap">
      {open && (
        <div
          role="dialog"
          aria-label="Lakbay Bot quick guide"
          className="floating-mascot-popover"
        >
          <div className="floating-mascot-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <LakbayMascot pose="pointing" size={44} label="Lakbay Bot" />
              <div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: '#111111' }}>
                  Hi, I’m Lakbay Bot
                </div>
                <div style={{ fontSize: '11.5px', color: '#6b6b6b' }}>
                  Quick 15-second trip guide
                </div>
              </div>
            </div>

            <button
              type="button"
              aria-label="Close quick guide"
              onClick={() => setOpen(false)}
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '999px',
                border: '1px solid #e2e2e2',
                background: '#fafafa',
                color: '#111111',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={14} />
            </button>
          </div>

          <ol className="floating-mascot-list">
            <li>
              <strong>Tap any gate dot</strong> on <code>/app</code> to set your Entry or Exit plaza.
            </li>
            <li>
              <strong>Blue = Autosweep</strong>, <strong>Green = Easytrip</strong>, <strong>Violet = CCLEX</strong> — load both for mixed routes.
            </li>
            <li>
              Hit <strong>Ambagan</strong> for round-trip fuel + per-rider splits you can paste straight into chat.
            </li>
          </ol>

          <Link
            href="/app"
            className="notch notch-sm"
            style={{ width: '100%' }}
            onClick={() => setOpen(false)}
          >
            Try LakbayPass Web →
          </Link>
        </div>
      )}

      <button
        type="button"
        className="floating-mascot-btn"
        aria-expanded={open}
        aria-label="How to use LakbayPass"
        onClick={() => setOpen((prev) => !prev)}
      >
        <span
          style={{
            position: 'relative',
            width: '32px',
            height: '32px',
            flexShrink: 0,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <LakbayMascot pose="mini" size={32} />
        </span>
        <span className="floating-mascot-label">How to use?</span>
      </button>
    </div>
  );
}
