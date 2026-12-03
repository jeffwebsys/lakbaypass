'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronRight, Coffee } from 'lucide-react';
import { EXPRESSWAYS } from '@/lib/toll/expressways';
import { BUY_ME_A_COFFEE_URL } from '@/lib/siteConfig';
import type { HeroWordMetric } from './HeroTitle3D';
import { LakbayMascot } from './LakbayMascot';

const HeroTitle3D = dynamic(() => import('./HeroTitle3D').then((m) => m.HeroTitle3D), {
  ssr: false,
});

const HERO_TITLE_WORDS = ['Every', 'peso', 'before', 'the', 'toll', 'gate.'];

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

  const [enable3D, setEnable3D] = useState<boolean>(false);
  const [webglReady, setWebglReady] = useState<boolean>(false);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);
  const [stageBounds, setStageBounds] = useState<{
    width: number;
    height: number;
    words: HeroWordMetric[];
  }>({ width: 0, height: 0, words: [] });

  const stageRef = useRef<HTMLDivElement | null>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const measureWords = useCallback(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const stageRect = stageEl.getBoundingClientRect();
    if (stageRect.width <= 0 || stageRect.height <= 0) return;

    const metrics: HeroWordMetric[] = [];
    for (let i = 0; i < HERO_TITLE_WORDS.length; i++) {
      const span = wordRefs.current[i];
      if (!span) continue;
      const r = span.getBoundingClientRect();
      const cs = window.getComputedStyle(span);
      metrics.push({
        text: HERO_TITLE_WORDS[i],
        x: r.left - stageRect.left + r.width / 2,
        y: r.top - stageRect.top + r.height / 2,
        width: r.width,
        height: r.height,
        fontSize: parseFloat(cs.fontSize) || 56,
        fontWeight: cs.fontWeight || '600',
        fontFamily: cs.fontFamily || 'sans-serif',
        letterSpacing: cs.letterSpacing || '-0.025em',
        color: cs.color || '#111111',
      });
    }

    if (metrics.length > 0) {
      setStageBounds({
        width: stageRect.width,
        height: stageRect.height,
        words: metrics,
      });
    }
  }, []);

  useEffect(() => {
    if (!enable3D || webglFailed) return;
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const handleResize = () => {
      requestAnimationFrame(() => measureWords());
    };

    const observer = new ResizeObserver(handleResize);
    observer.observe(stageEl);
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, [enable3D, webglFailed, measureWords]);

  const prefetch3D = () => {
    void import('./HeroTitle3D');
  };

  const handleHeroMascotClick = async () => {
    setHopCount((c) => c + 1);
    if (!mascotAwake) {
      setMascotAwake(true);
    } else {
      setMascotTipIdx((i) => (i + 1) % HERO_MASCOT_TIPS.length);
    }

    if (webglFailed) return;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    if (typeof document !== 'undefined' && 'fonts' in document) {
      await document.fonts.ready;
    }
    measureWords();
    setEnable3D(true);
  };

  const handleReady = useCallback(() => {
    setWebglReady(true);
  }, []);

  const handleError = useCallback(() => {
    setWebglFailed(true);
    setEnable3D(false);
  }, []);

  return (
    <section id="top" className="hero">
      <div className="wrap hero-center">
        <div className="hero-mascot-stage">
          <button
            type="button"
            className="hero-mascot-btn"
            aria-label={
              mascotAwake
                ? 'Cycle Lakbay Bot road-trip tip and 3D title effect'
                : 'Wake up Lakbay Bot for a road-trip tip and 3D title animation'
            }
            aria-pressed={mascotAwake}
            onPointerEnter={prefetch3D}
            onFocus={prefetch3D}
            onClick={handleHeroMascotClick}
          >
            <span key={hopCount} className={hopCount > 0 ? 'mascot-hop-wrap' : ''}>
              <LakbayMascot
                pose={mascotAwake ? 'awake' : 'coasting'}
                size={140}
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

        <div ref={stageRef} className="hero-title-stage">
          <h1
            className={`hero-title ${webglReady && !webglFailed ? 'hero-title-webgl-active' : ''}`.trim()}
          >
            {HERO_TITLE_WORDS.map((word, idx) => (
              <Fragment key={word}>
                {idx > 0 ? ' ' : ''}
                <span
                  ref={(el) => {
                    wordRefs.current[idx] = el;
                  }}
                  className="hero-word"
                >
                  {word}
                </span>
              </Fragment>
            ))}
          </h1>

          {enable3D && !webglFailed && stageBounds.words.length > 0 && (
            <HeroTitle3D
              stageWidth={stageBounds.width}
              stageHeight={stageBounds.height}
              words={stageBounds.words}
              triggerCount={hopCount}
              onReady={handleReady}
              onError={handleError}
            />
          )}
        </div>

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
    </section>
  );
}
