'use client';

import type { ReactNode } from 'react';
import { Pause, Play } from 'lucide-react';

export type HeldPhoneVariant = 'single' | 'cradle';

interface HeldPhoneStageProps {
  variant: HeldPhoneVariant;
  alt: string;
  children: ReactNode;
  floatingAccents?: ReactNode;
  paused?: boolean;
  onTogglePause?: () => void;
  pauseLabel?: string;
}

const SCREEN_BOUNDS: Record<
  HeldPhoneVariant,
  {
    src: string;
    left: string;
    top: string;
    width: string;
    height: string;
    radius: string;
  }
> = {
  single: {
    src: '/hand-phone-single.png',
    left: '34.38%',
    top: '22%',
    width: '28.35%',
    height: '46.67%',
    radius: '12% / 5.5%',
  },
  cradle: {
    src: '/hand-phone-cradle.png',
    left: '36.5%',
    top: '21%',
    width: '27.57%',
    height: '45.08%',
    radius: '12% / 5.5%',
  },
};

export function HeldPhoneStage({
  variant,
  alt,
  children,
  floatingAccents,
  paused,
  onTogglePause,
  pauseLabel,
}: HeldPhoneStageProps) {
  const bounds = SCREEN_BOUNDS[variant];

  return (
    <div className="phone-stage-wrap">
      <div className={`phone-stage-frame phone-stage-${variant}`}>
        <img
          src={bounds.src}
          alt={alt}
          className="phone-stage-img"
          draggable={false}
        />

        {/* Pixel-aligned live LakbayPass UI inside the phone bezel */}
        <div
          className="phone-screen-overlay"
          style={{
            left: bounds.left,
            top: bounds.top,
            width: bounds.width,
            height: bounds.height,
            borderRadius: bounds.radius,
          }}
        >
          {/* Minimal status bar */}
          <div className="phone-status-bar" aria-hidden="true">
            <span>9:41</span>
            <span className="phone-status-icons">
              <span className="phone-signal-bars">
                <i />
                <i />
                <i />
              </span>
              <span className="phone-battery" />
            </span>
          </div>

          {/* Live LakbayPass mobile screen content */}
          <div className="phone-screen-body">{children}</div>

          {/* Subtle studio glass sheen */}
          <div className="phone-glass-sheen" aria-hidden="true" />
        </div>

        {/* Optional peeking mascot & floating chips */}
        {floatingAccents}
      </div>

      {onTogglePause && pauseLabel && (
        <button
          type="button"
          className="phone-stage-pause"
          aria-pressed={paused}
          aria-label={paused ? `Play ${pauseLabel} animation` : `Pause ${pauseLabel} animation`}
          onClick={onTogglePause}
        >
          {paused ? <Play size={13} /> : <Pause size={13} />}
          <span>{paused ? 'Resume' : 'Pause'}</span>
        </button>
      )}
    </div>
  );
}
