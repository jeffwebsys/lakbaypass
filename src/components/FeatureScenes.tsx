'use client';

import { useEffect, useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { ALL_GATES, EXPRESSWAYS } from '@/lib/toll/expressways';
import { calculateTollRoute } from '@/lib/toll/routeEngine';
import { calculateTripBudget } from '@/lib/toll/budgetCalculator';
import { TOLL_COLORS } from '@/lib/toll/colors';
import { HeldPhoneStage } from './HeldPhoneStage';
import { LakbayBotTip } from './LakbayBotTip';
import { LakbayMascot } from './LakbayMascot';

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

function PauseToggle({
  paused,
  onToggle,
  label,
}: {
  paused: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      className="scene-pause"
      aria-pressed={paused}
      aria-label={paused ? `Play ${label} animation` : `Pause ${label} animation`}
      onClick={onToggle}
    >
      {paused ? <Play size={14} /> : <Pause size={14} />}
    </button>
  );
}

/* Scene 1: Dark Corridor Stitcher (mirrors Navisle's dark Settings window) */
function SceneStitching() {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [step, setStep] = useState(2);

  const baguioRoute = useMemo(
    () => calculateTollRoute('nlex_balintawak', 'tplex_rosario', 1),
    []
  );

  const legs = baguioRoute?.segments ?? [];

  useEffect(() => {
    if (paused || reduced || legs.length === 0) return;
    const id = window.setInterval(() => {
      setStep((s) => (s + 1) % legs.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, [paused, reduced, legs.length]);

  const runningTotal = legs
    .slice(0, step + 1)
    .reduce((sum, seg) => sum + seg.fare, 0);

  return (
    <div
      className="media-square scene-dark"
      style={{
        background: '#0a0a0a',
        color: '#f5f5f5',
        padding: 'clamp(20px, 3vw, 32px)',
        minHeight: '340px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Window Chrome */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: '14px',
          borderBottom: '1px solid rgb(255 255 255 / 0.1)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#a3a3a3' }}>
            Corridor Stitcher
          </span>
          <span style={{ fontSize: '12px', color: '#6b6b6b' }}>·</span>
          <span style={{ fontSize: '12.5px', fontWeight: 500, color: '#f5f5f5' }}>
            Balintawak → Rosario
          </span>
        </div>
        <span className="tabular" style={{ fontSize: '13px', fontWeight: 600, color: '#5dd879' }}>
          ₱{runningTotal.toLocaleString()}
        </span>
      </div>

      {/* Expressways Toggle List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBlock: '20px' }}>
        {legs.map((seg, idx) => {
          const active = idx <= step;
          const isEasytrip = seg.rfid === 'easytrip';
          return (
            <button
              key={seg.expresswayId}
              type="button"
              onClick={() => {
                setPaused(true);
                setStep(idx);
              }}
              style={{
                border: '1px solid rgb(255 255 255 / 0.1)',
                borderRadius: '12px',
                padding: '12px 14px',
                background: active ? 'rgb(255 255 255 / 0.06)' : 'transparent',
                color: '#f5f5f5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                cursor: 'pointer',
                fontFamily: 'inherit',
                transition: 'background-color 260ms var(--settle), opacity 260ms var(--settle)',
                opacity: active ? 1 : 0.45,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', textAlign: 'left' }}>
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '999px',
                    background: isEasytrip ? '#34D399' : '#60A5FA',
                    flexShrink: 0,
                  }}
                />
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 600 }}>
                    {seg.expresswayCode} · {seg.entryGate.shortName} → {seg.exitGate.shortName}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#a3a3a3' }}>
                    {isEasytrip ? 'Easytrip (MPTC)' : 'Autosweep (SMC)'} · {seg.distanceKm} km
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span className="tabular" style={{ fontSize: '14px', fontWeight: 600 }}>
                  ₱{seg.fare.toLocaleString()}
                </span>
                <span
                  aria-hidden="true"
                  style={{
                    width: '34px',
                    height: '20px',
                    borderRadius: '999px',
                    background: active ? '#f5f5f5' : 'rgb(255 255 255 / 0.16)',
                    padding: '2px',
                    display: 'inline-flex',
                    justifyContent: active ? 'flex-end' : 'flex-start',
                    transition: 'background-color 220ms var(--settle)',
                  }}
                >
                  <span
                    style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '999px',
                      background: '#0a0a0a',
                    }}
                  />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ fontSize: '12px', color: '#a3a3a3', paddingRight: '48px' }}>
        {step + 1} of {legs.length} segments stitched · {baguioRoute?.totalDistanceKm} km total
      </div>

      <PauseToggle
        paused={paused}
        onToggle={() => setPaused((p) => !p)}
        label="Corridor Stitcher"
      />
    </div>
  );
}

/* Scene 2: Autosweep vs Easytrip Live Split */
function SceneRfidSplit() {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [idx, setIdx] = useState(0);

  const samples = useMemo(() => {
    const configs = [
      { label: 'Manila → Baguio', entry: 'nlex_balintawak', exit: 'tplex_rosario' },
      { label: 'Alabang → Tagaytay', entry: 'slex_alabang', exit: 'calax_silang_aguinaldo' },
      { label: 'Manila → Batangas', entry: 'skyway_s12_buendia', exit: 'star_batangas' },
    ];
    return configs.map((c) => ({
      ...c,
      route: calculateTollRoute(c.entry, c.exit, 1),
    }));
  }, []);

  useEffect(() => {
    if (paused || reduced) return;
    const id = window.setInterval(() => {
      setIdx((i) => (i + 1) % samples.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [paused, reduced, samples.length]);

  const active = samples[idx];
  const r = active.route;
  const total = r?.totalToll ?? 1;
  const easyPct = r ? Math.round((r.rfidSplit.easytrip / total) * 100) : 0;
  const autoPct = r ? Math.round((r.rfidSplit.autosweep / total) * 100) : 0;

  return (
    <HeldPhoneStage
      variant="single"
      alt="Person holding a smartphone showing LakbayPass Easytrip and Autosweep RFID load split"
      paused={paused}
      onTogglePause={() => setPaused((p) => !p)}
      pauseLabel="RFID Load Split"
    >
      <div className="phone-ui">
        <div className="phone-ui-kicker">RFID LOAD SPLIT · CLASS 1</div>
        <div className="phone-ui-head">
          <span className="phone-ui-route">{active.label}</span>
          <span className="phone-ui-total tabular">₱{r?.totalToll.toLocaleString()}</span>
        </div>

        {/* Proportional Bar */}
        <div className="phone-ui-bar">
          <div
            style={{
              width: `${easyPct}%`,
              background: TOLL_COLORS.easytrip,
              transition: 'width 420ms var(--settle)',
            }}
          />
          <div
            style={{
              width: `${autoPct}%`,
              background: TOLL_COLORS.autosweep,
              transition: 'width 420ms var(--settle)',
            }}
          />
        </div>

        <div className="phone-ui-split-grid tabular">
          <div className="phone-ui-rfid-card" style={{ background: TOLL_COLORS.easytripSoft }}>
            <div style={{ color: TOLL_COLORS.easytrip }} className="phone-ui-rfid-label">
              Easytrip
            </div>
            <div className="phone-ui-rfid-val">₱{r?.rfidSplit.easytrip.toLocaleString()}</div>
          </div>

          <div className="phone-ui-rfid-card" style={{ background: TOLL_COLORS.autosweepSoft }}>
            <div style={{ color: TOLL_COLORS.autosweep }} className="phone-ui-rfid-label">
              Autosweep
            </div>
            <div className="phone-ui-rfid-val">₱{r?.rfidSplit.autosweep.toLocaleString()}</div>
          </div>
        </div>

        <div className="phone-ui-pill tabular">
          {r && r.rfidSplit.easytrip > 0 && r.rfidSplit.autosweep > 0
            ? `Top up ₱${r.rfidSplit.easytrip} Easytrip · ₱${r.rfidSplit.autosweep} Autosweep`
            : `Autosweep only · ₱${r?.totalToll.toLocaleString()}`}
        </div>
      </div>
    </HeldPhoneStage>
  );
}

/* Scene 3: Ambagan + Round-Trip Split (Two-Handed Held Phone + Peeking Mascot) */
function SceneAmbagan() {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [riders, setRiders] = useState(4);

  const baguio = useMemo(
    () => calculateTollRoute('nlex_balintawak', 'tplex_rosario', 1),
    []
  );

  useEffect(() => {
    if (paused || reduced) return;
    const sequence = [2, 3, 4, 5];
    let pos = 2;
    const id = window.setInterval(() => {
      pos = (pos + 1) % sequence.length;
      setRiders(sequence[pos]);
    }, 2000);
    return () => window.clearInterval(id);
  }, [paused, reduced]);

  const budget = useMemo(() => {
    if (!baguio) return null;
    return calculateTripBudget({
      oneWayToll: baguio.totalToll,
      oneWayDistanceKm: baguio.totalDistanceKm,
      isRoundTrip: true,
      fuelPricePerLiter: 62,
      fuelEfficiencyKmPerL: 11,
      passengers: riders,
    });
  }, [baguio, riders]);

  return (
    <HeldPhoneStage
      variant="cradle"
      alt="Hands cradling a smartphone showing LakbayPass Ambagan trip budget split"
      paused={paused}
      onTogglePause={() => setPaused((p) => !p)}
      pauseLabel="Ambagan Split"
      floatingAccents={
        <>
          <div className="phone-floating-mascot" aria-hidden="true">
            <LakbayMascot pose="peeking" size={84} />
          </div>
          {baguio && (
            <>
              <div className="phone-floating-chip phone-floating-chip-top tabular" aria-hidden="true">
                <span className="phone-chip-dot" style={{ background: TOLL_COLORS.easytrip }} />
                <span>Easytrip · ₱{baguio.rfidSplit.easytrip.toLocaleString()}</span>
              </div>
              <div className="phone-floating-chip phone-floating-chip-side tabular" aria-hidden="true">
                <span className="phone-chip-dot" style={{ background: TOLL_COLORS.autosweep }} />
                <span>Autosweep · ₱{baguio.rfidSplit.autosweep.toLocaleString()}</span>
              </div>
            </>
          )}
        </>
      }
    >
      <div className="phone-ui">
        <div className="phone-ui-ambagan-top">
          <span className="phone-ui-kicker">MANILA ↔ BAGUIO · ×2</span>
          <span className="phone-ui-riders tabular">{riders} riders</span>
        </div>

        <div className="phone-ui-hero-price tabular">
          <span className="phone-ui-price-num">₱{budget?.costPerPerson.toLocaleString()}</span>
          <span className="phone-ui-price-sub">/ person</span>
        </div>

        <div className="phone-ui-rows tabular">
          <div className="phone-ui-row">
            <span>Round-trip tolls</span>
            <strong>₱{budget?.tollTotal.toLocaleString()}</strong>
          </div>
          <div className="phone-ui-row">
            <span>Fuel ({budget?.fuelLiters} L)</span>
            <strong>₱{budget?.fuelCost.toLocaleString()}</strong>
          </div>
        </div>

        <div className="phone-ui-cta-chip">Copy Trip Breakdown</div>
      </div>
    </HeldPhoneStage>
  );
}

/* Scene 4: Navisle-style Container-Query Telemetry Card */
function CorridorMetricsCard() {
  const [scope, setScope] = useState<'full' | 'north' | 'south'>('full');

  const metrics = useMemo(() => {
    const northIds = new Set(['nlex', 'sctex', 'tplex', 'nlex_connector']);
    const northExps = EXPRESSWAYS.filter((e) => northIds.has(e.id));
    const southExps = EXPRESSWAYS.filter((e) => !northIds.has(e.id) && e.id !== 'cclex');

    const northGates = northExps.reduce((sum, e) => sum + e.gates.length, 0);
    const southGates = southExps.reduce((sum, e) => sum + e.gates.length, 0);

    const baguioFare =
      calculateTollRoute('nlex_balintawak', 'tplex_rosario', 1)?.totalToll ?? 0;
    const batangasFare =
      calculateTollRoute('skyway_s12_buendia', 'star_batangas', 1)?.totalToll ?? 0;

    return {
      full: [
        { label: 'Expressways', value: `${EXPRESSWAYS.length}` },
        { label: 'Toll Plazas', value: `${ALL_GATES.length}` },
        { label: 'Offline Ready', value: '100%' },
      ],
      north: [
        { label: 'Expressways', value: `${northExps.length}` },
        { label: 'Toll Plazas', value: `${northGates}` },
        { label: 'Manila → Baguio', value: `₱${baguioFare}` },
      ],
      south: [
        { label: 'Expressways', value: `${southExps.length}` },
        { label: 'Toll Plazas', value: `${southGates}` },
        { label: 'Manila → Batangas', value: `₱${batangasFare}` },
      ],
    };
  }, []);

  const current = metrics[scope];

  return (
    <div className="media-square bench">
      <div className="bench-tabs" role="group" aria-label="Corridor telemetry scope">
        <button
          type="button"
          className="bench-tab"
          aria-pressed={scope === 'full'}
          onClick={() => setScope('full')}
        >
          Full Network
        </button>
        <button
          type="button"
          className="bench-tab"
          aria-pressed={scope === 'north'}
          onClick={() => setScope('north')}
        >
          Luzon North
        </button>
        <button
          type="button"
          className="bench-tab"
          aria-pressed={scope === 'south'}
          onClick={() => setScope('south')}
        >
          Luzon South
        </button>
      </div>

      <dl className="bench-figures">
        {current.map((item) => (
          <div key={item.label} className="bench-fig">
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>

      <p className="bench-note">
        Computed live from 2026 TRB reference matrices · Zero external API keys
      </p>
    </div>
  );
}

export function FeatureScenes() {
  return (
    <>
      <div className="features-head" data-reveal data-reveal-order="0">
        <span className="section-label">Made for Philippine highways</span>
        <h2 className="h-lg">
          Built for <em>real road trips.</em>
        </h2>
        <p className="lead">
          Real 2026 TRB fare matrices, automatic multi-expressway stitching, and
          offline speed — whether you’re merging onto NLEX at dawn or checking
          tolls at a Petron stop.
        </p>
      </div>

      <div className="feature-rows">
        <div className="feature-row" data-reveal data-reveal-order="0">
          <div className="feature-media">
            <SceneStitching />
          </div>
          <div className="feature-text">
            <h3>Stitches every corridor automatically.</h3>
            <p>
              One trip from Balintawak to Rosario crosses three expressways and two RFID
              networks. Pick your entry and exit — LakbayPass connects the interchanges for you.
            </p>
            <LakbayBotTip className="feature-bot-tip">
              In /app, click any expressway leg card to fly the live map straight to that interchange.
            </LakbayBotTip>
          </div>
        </div>

        <div className="feature-row flip" data-reveal data-reveal-order="1">
          <div className="feature-media">
            <SceneRfidSplit />
          </div>
          <div className="feature-text">
            <h3>Never stall at the wrong RFID lane.</h3>
            <p>
              See exactly how much goes to Autosweep, Easytrip, or CCLEX before you roll out
              of the driveway — one-way or round-trip.
            </p>
            <LakbayBotTip className="feature-bot-tip">
              Blue is Autosweep (SMC), green is Easytrip (MPTC), and violet is CCLEX — top up both before mixed corridors.
            </LakbayBotTip>
          </div>
        </div>

        <div className="feature-row" data-reveal data-reveal-order="2">
          <div className="feature-media">
            <SceneAmbagan />
          </div>
          <div className="feature-text">
            <h3>Tolls, fuel, and Ambagan in one tap.</h3>
            <p>
              Combine expressway tolls with realistic fuel estimates for your car, double it
              for the drive home, and share the per-person split straight to your group chat.
            </p>
            <LakbayBotTip className="feature-bot-tip">
              Flip on ×2 Round-Trip before hitting Copy Trip Breakdown so your group chat covers the drive home too.
            </LakbayBotTip>
          </div>
        </div>

        <div className="feature-row flip" data-reveal data-reveal-order="3">
          <div className="feature-media">
            <CorridorMetricsCard />
          </div>
          <div className="feature-text">
            <h3>Works even with zero signal.</h3>
            <p>
              Every 2026 TRB fare matrix and interchange graph lives right on your device.
              Check tolls inside basement parking or mountain dead zones without waiting on a server.
            </p>
            <LakbayBotTip className="feature-bot-tip">
              Bookmark /app on your phone home screen — all 98 toll plazas and fare tables work even with zero signal.
            </LakbayBotTip>
          </div>
        </div>
      </div>
    </>
  );
}
