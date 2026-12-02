'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowRight, ChevronRight, Coffee } from 'lucide-react';
import { EXPRESSWAYS } from '@/lib/toll/expressways';
import { calculateTollRoute } from '@/lib/toll/routeEngine';
import { TRIP_PRESETS } from '@/lib/toll/presets';
import { TOLL_COLORS } from '@/lib/toll/colors';
import { VehicleClass } from '@/lib/toll/types';
import { BUY_ME_A_COFFEE_URL } from '@/lib/siteConfig';
import { LakbayMascot } from './LakbayMascot';
import { BrandMark } from './SiteHeader';

const HERO_MASCOT_TIPS = [
  'Mixed NLEX–TPLEX? Load both Easytrip & Autosweep!',
  'Tap any of the 98 plaza dots directly on /app.',
  'Toggle ×2 Round-Trip before sharing Ambagan.',
  'All 2026 TRB matrices work 100% offline.',
];

export function HeroStage() {
  const [presetId, setPresetId] = useState<string>(TRIP_PRESETS[0].id);
  const [vehicleClass, setVehicleClass] = useState<VehicleClass>(1);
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

  const activePreset = useMemo(
    () => TRIP_PRESETS.find((p) => p.id === presetId) ?? TRIP_PRESETS[0],
    [presetId]
  );

  const route = useMemo(
    () =>
      calculateTollRoute(
        activePreset.entryGateId,
        activePreset.exitGateId,
        vehicleClass
      ),
    [activePreset, vehicleClass]
  );

  if (!route) return null;

  const totalRfid =
    route.rfidSplit.autosweep + route.rfidSplit.easytrip + route.rfidSplit.cclex;
  const autosweepPct =
    totalRfid > 0 ? Math.round((route.rfidSplit.autosweep / totalRfid) * 100) : 0;
  const easytripPct =
    totalRfid > 0 ? Math.round((route.rfidSplit.easytrip / totalRfid) * 100) : 0;
  const cclexPct =
    totalRfid > 0 ? Math.max(0, 100 - autosweepPct - easytripPct) : 0;

  const appHref = `/app?from=${activePreset.entryGateId}&to=${activePreset.exitGateId}&class=${vehicleClass}`;
  const budgetHref = `/app?tab=budget&from=${activePreset.entryGateId}&to=${activePreset.exitGateId}&class=${vehicleClass}`;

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

      {/* Clean Instant Route Launcher (replaces redundant 4-tab simulator) */}
      <div id="demo" className="wrap hero-launcher-wrap">
        <div className="hero-launcher-card">
          <div className="hero-launcher-head">
            <div className="hero-launcher-title">
              <BrandMark size={26} />
              <div>
                <div className="hero-launcher-kicker">Instant Route Launcher</div>
                <div className="hero-launcher-sub">
                  Pick a corridor to preview 2026 TRB fare &amp; jump straight into the live map
                </div>
              </div>
            </div>

            <div className="hero-launcher-classes" role="group" aria-label="Vehicle class">
              {([1, 2, 3] as VehicleClass[]).map((cls) => {
                const active = vehicleClass === cls;
                return (
                  <button
                    key={cls}
                    type="button"
                    aria-pressed={active}
                    className="hero-launcher-class-btn"
                    onClick={() => setVehicleClass(cls)}
                  >
                    Class {cls}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="hero-launcher-presets" role="group" aria-label="Popular Philippine routes">
            {TRIP_PRESETS.map((preset) => {
              const active = preset.id === activePreset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  className="hero-launcher-preset-btn"
                  onClick={() => setPresetId(preset.id)}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="hero-launcher-result">
            <div className="hero-launcher-fare-col">
              <div className="hero-launcher-route-meta">
                <span>{activePreset.label}</span>
                <span>·</span>
                <span className="tabular">
                  {route.totalDistanceKm} km · ~{route.estimatedMinutes} min
                </span>
              </div>

              <div className="hero-launcher-price tabular">
                ₱{route.totalToll.toLocaleString()}
                <span>Class {vehicleClass} one-way</span>
              </div>

              <div className="hero-launcher-bar" aria-hidden="true">
                {autosweepPct > 0 && (
                  <div
                    style={{
                      width: `${autosweepPct}%`,
                      background: TOLL_COLORS.autosweep,
                    }}
                  />
                )}
                {easytripPct > 0 && (
                  <div
                    style={{
                      width: `${easytripPct}%`,
                      background: TOLL_COLORS.easytrip,
                    }}
                  />
                )}
                {cclexPct > 0 && (
                  <div
                    style={{
                      width: `${cclexPct}%`,
                      background: TOLL_COLORS.cclex,
                    }}
                  />
                )}
              </div>

              <div className="hero-launcher-rfids tabular">
                {route.rfidSplit.easytrip > 0 && (
                  <span>
                    <i style={{ background: '#34D399' }} />
                    Easytrip ₱{route.rfidSplit.easytrip.toLocaleString()}
                  </span>
                )}
                {route.rfidSplit.autosweep > 0 && (
                  <span>
                    <i style={{ background: '#60A5FA' }} />
                    Autosweep ₱{route.rfidSplit.autosweep.toLocaleString()}
                  </span>
                )}
                {route.rfidSplit.cclex > 0 && (
                  <span>
                    <i style={{ background: '#C084FC' }} />
                    CCLEX ₱{route.rfidSplit.cclex.toLocaleString()}
                  </span>
                )}
              </div>
            </div>

            <Link href={appHref} className="hero-launcher-cta">
              <span>Open Route on Live Map</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="hero-launcher-foot">
            <span>Or jump straight to:</span>
            <div className="hero-launcher-links">
              <Link href="/app?tab=boards">2026 Toll Boards</Link>
              <Link href={budgetHref}>Ambagan Calculator</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
