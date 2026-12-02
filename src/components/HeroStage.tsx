'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ChevronRight, Coffee } from 'lucide-react';
import { EXPRESSWAYS } from '@/lib/toll/expressways';
import { BUY_ME_A_COFFEE_URL } from '@/lib/siteConfig';
import { LakbayMascot } from './LakbayMascot';
import { HeroOnboardingLauncher } from './HeroOnboardingLauncher';

const HERO_MASCOT_TIPS = [
  'Mixed NLEX–TPLEX? Load both Easytrip & Autosweep!',
  'Tap any of the 98 plaza dots directly on /app.',
  'Toggle ×2 Round-Trip before sharing Ambagan.',
  'All 2026 TRB matrices work 100% offline.',
];

export function HeroStage() {
  const [mascotAwake, setMascotAwake] = useState<boolean>(false);
  const [mascotTipIdx, setMascotTipIdx] = useState<number>(0);
  const [hopCount, setHopCount] = useState<number>(0);

  const handleHeroMascotClick = () => {
    setHopCount((c) => c + 1);
    if (!mascotAwake) {
      setMascotAwake(true);
    } else {
      setMascotTipIdx((i) => (i + 1) % HERO_MASCOT_TIPS.length);
    }
  };

  return (
    <section id="top" className="hero">
      <div className="wrap hero-center">
        <div className="hero-mascot-stage">
          <button
            type="button"
            className="hero-mascot-btn"
            aria-label={
              mascotAwake
                ? 'Cycle Lakbay Bot road-trip tip'
                : 'Wake up Lakbay Bot for a road-trip tip'
            }
            aria-pressed={mascotAwake}
            onClick={handleHeroMascotClick}
          >
            <span key={hopCount} className={hopCount > 0 ? 'mascot-hop-wrap' : ''}>
              <LakbayMascot
                pose={mascotAwake ? 'awake' : 'coasting'}
                size={124}
                label="Lakbay Bot mascot"
              />
            </span>
          </button>

          {!mascotAwake ? (
            <span className="hero-mascot-prompt" aria-hidden="true">
              ↗ hey! tap me
            </span>
          ) : (
            <div className="hero-mascot-tip-pill" role="status" aria-live="polite">
              <span>{HERO_MASCOT_TIPS[mascotTipIdx]}</span>
              <span className="hero-mascot-tip-sub">tap again</span>
            </div>
          )}
        </div>

        <a href="#waitlist" className="eyebrow-pill">
          <span className="eyebrow-tag">Free PH Toll Planner</span>
          <span>Web App Live · Mobile Soon</span>
          <ChevronRight size={14} aria-hidden="true" />
        </a>

        <h1 className="hero-title">Every peso before the toll gate.</h1>

        <p className="hero-sub">
          Pick your Philippine expressway route, check exact Autosweep vs.
          Easytrip RFID load, and launch the live map — 100% free in your
          browser.
        </p>

        <div className="hero-cta-row">
          <Link href="/app" className="notch">
            Open LakbayPass Web
          </Link>
          <a
            href={BUY_ME_A_COFFEE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="notch-outline"
          >
            <Coffee size={15} aria-hidden="true" />
            <span>Buy Me a Coffee</span>
          </a>
        </div>

        <div className="hero-facts">
          <span>100% Free on Web</span>
          <span>{EXPRESSWAYS.length} Philippine expressways</span>
          <span>iOS &amp; Android coming soon</span>
        </div>
      </div>

      <HeroOnboardingLauncher />
    </section>
  );
}
