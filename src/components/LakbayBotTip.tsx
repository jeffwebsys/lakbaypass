'use client';

import type { ReactNode } from 'react';
import { LakbayMascot } from './LakbayMascot';

interface LakbayBotTipProps {
  label?: string;
  children: ReactNode;
  tone?: 'light' | 'dark';
  action?: ReactNode;
  className?: string;
}

export function LakbayBotTip({
  label = 'Lakbay Bot tip',
  children,
  tone = 'light',
  action,
  className = '',
}: LakbayBotTipProps) {
  const isDark = tone === 'dark';

  return (
    <div
      className={className}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        padding: '12px 14px',
        borderRadius: '14px',
        background: isDark ? 'rgb(255 255 255 / 0.06)' : 'var(--paper-2)',
        border: isDark ? '1px solid rgb(255 255 255 / 0.12)' : '1px solid transparent',
        textAlign: 'left',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '36px',
          height: '36px',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <LakbayMascot pose="mini" size={36} onDark={isDark} />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: '11px',
            fontWeight: 600,
            letterSpacing: '0.02em',
            textTransform: 'uppercase',
            color: isDark ? 'var(--on-black-muted)' : 'var(--muted)',
            marginBottom: '2px',
          }}
        >
          {label}
        </div>
        <div
          style={{
            fontSize: '13.5px',
            lineHeight: 1.45,
            color: isDark ? 'var(--on-black)' : 'var(--ink-2)',
          }}
        >
          {children}
        </div>
      </div>

      {action && <div style={{ flexShrink: 0, alignSelf: 'center' }}>{action}</div>}
    </div>
  );
}
