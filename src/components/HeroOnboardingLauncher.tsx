'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowRight, Check, Minus, Plus, Sparkles } from 'lucide-react';
import { calculateTollRoute } from '@/lib/toll/routeEngine';
import { calculateTripBudget } from '@/lib/toll/budgetCalculator';
import { TRIP_PRESETS } from '@/lib/toll/presets';
import { TOLL_COLORS } from '@/lib/toll/colors';
import { RfidProvider, VehicleClass } from '@/lib/toll/types';
import { LakbayMascot } from './LakbayMascot';

type OnboardStep = 1 | 2 | 3;

interface TrackStop {
  id: string;
  label: string;
  expCode: string;
  fare: number;
  rfid: RfidProvider;
  isOrigin?: boolean;
}

const VEHICLE_CLASS_OPTIONS: {
  cls: VehicleClass;
  title: string;
  sub: string;
}[] = [
  { cls: 1, title: 'Class 1', sub: 'Car, SUV, Van' },
  { cls: 2, title: 'Class 2', sub: 'Bus, Light Truck' },
  { cls: 3, title: 'Class 3', sub: 'Heavy 3+ Axle' },
];

function getRfidColor(rfid: RfidProvider): string {
  if (rfid === 'easytrip') return '#34D399';
  if (rfid === 'cclex') return '#C084FC';
  return '#60A5FA';
}

function getRfidLabel(rfid: RfidProvider): string {
  if (rfid === 'easytrip') return 'Easytrip';
  if (rfid === 'cclex') return 'CCLEX';
  return 'Autosweep';
}

export function HeroOnboardingLauncher() {
  const [step, setStep] = useState<OnboardStep>(1);
  const [presetId, setPresetId] = useState<string>(TRIP_PRESETS[0].id);
  const [vehicleClass, setVehicleClass] = useState<VehicleClass>(1);
  const [isRoundTrip, setIsRoundTrip] = useState<boolean>(false);
  const [riders, setRiders] = useState<number>(4);
  const [activeStopIdx, setActiveStopIdx] = useState<number>(1);
  const [hopNonce, setHopNonce] = useState<number>(0);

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

  const budget = useMemo(() => {
    if (!route) return null;
    return calculateTripBudget({
      oneWayToll: route.totalToll,
      oneWayDistanceKm: route.totalDistanceKm,
      isRoundTrip,
      fuelPricePerLiter: 62,
      fuelEfficiencyKmPerL: 11,
      passengers: riders,
    });
  }, [route, isRoundTrip, riders]);

  const stops: TrackStop[] = useMemo(() => {
    if (!route) return [];
    const firstRfid = route.segments[0]?.rfid ?? 'autosweep';
    const originStop: TrackStop = {
      id: `origin_${route.entryGate.id}`,
      label: route.entryGate.shortName,
      expCode: route.segments[0]?.expresswayCode ?? 'START',
      fare: 0,
      rfid: firstRfid,
      isOrigin: true,
    };
    const legStops: TrackStop[] = route.segments.map((seg, i) => ({
      id: `${seg.expresswayId}_${i}`,
      label: seg.exitGate.shortName,
      expCode: seg.expresswayCode,
      fare: seg.fare,
      rfid: seg.rfid,
    }));
    return [originStop, ...legStops];
  }, [route]);

  if (!route || !budget || stops.length < 2) return null;

  const clampedStopIdx = Math.min(activeStopIdx, stops.length - 1);
  const currentStop = stops[clampedStopIdx];
  const isAtEnd = clampedStopIdx === stops.length - 1;
  const stopPct =
    stops.length > 1 ? (clampedStopIdx / (stops.length - 1)) * 100 : 0;

  const multiplier = isRoundTrip ? 2 : 1;
  const easytripTotal = route.rfidSplit.easytrip * multiplier;
  const autosweepTotal = route.rfidSplit.autosweep * multiplier;
  const cclexTotal = route.rfidSplit.cclex * multiplier;

  const appHref = `/app?from=${activePreset.entryGateId}&to=${activePreset.exitGateId}&class=${vehicleClass}`;
  const budgetHref = `/app?tab=budget&from=${activePreset.entryGateId}&to=${activePreset.exitGateId}&class=${vehicleClass}`;

  const chirpMessage = (() => {
    if (clampedStopIdx === 0) {
      return `Engines warm at ${currentStop.label}! Tap a toll gate ahead or click me to cruise.`;
    }
    if (isAtEnd) {
      return `Touchdown ${currentStop.label}! Total ₱${budget.tollTotal.toLocaleString()} (${
        isRoundTrip ? '×2 round-trip' : 'one-way'
      }) · ₱${budget.costPerPerson.toLocaleString()}/rider.`;
    }
    return `Beep! ${currentStop.expCode} barrier up at ${currentStop.label} — ₱${currentStop.fare.toLocaleString()} ${getRfidLabel(
      currentStop.rfid
    )}.`;
  })();

  const handleSelectStep = (nextStep: OnboardStep) => {
    setStep(nextStep);
    setHopNonce((n) => n + 1);
    if (nextStep === 1) {
      setActiveStopIdx(1);
    } else if (nextStep === 2) {
      setActiveStopIdx(Math.max(1, Math.min(stops.length - 1, Math.ceil((stops.length - 1) / 2))));
    } else {
      setActiveStopIdx(stops.length - 1);
    }
  };

  const handleSelectPreset = (id: string) => {
    setPresetId(id);
    setActiveStopIdx(1);
    setHopNonce((n) => n + 1);
  };

  const handleCruiseNext = () => {
    setActiveStopIdx((idx) => (idx + 1) % stops.length);
    setHopNonce((n) => n + 1);
  };

  return (
    <div id="demo" className="wrap onboard-wrap">
      <div className="onboard-card">
        {/* Top Interactive Mascot Highway Stage */}
        <div className="onboard-track-stage">
          <div className="onboard-stage-head">
            <div className="onboard-chirp" role="status" aria-live="polite">
              <span className="onboard-chirp-dot" aria-hidden="true" />
              <span>{chirpMessage}</span>
            </div>

            <button
              type="button"
              className="onboard-cruise-btn"
              onClick={handleCruiseNext}
            >
              <span>{isAtEnd ? 'Restart Route' : 'Cruise Next Gate'}</span>
              <ArrowRight size={13} aria-hidden="true" />
            </button>
          </div>

          {/* Animated Multi-Segment Highway Track */}
          <div className="onboard-road-wrap">
            {/* Moving Interactive Mascot */}
            <div
              className="onboard-bird-track"
              aria-hidden="false"
            >
              <button
                type="button"
                className="onboard-bird-runner"
                style={{ left: `${stopPct}%` }}
                aria-label="Tap Lakbay to cruise to the next toll gate"
                onClick={handleCruiseNext}
              >
                {clampedStopIdx > 0 && (
                  <span key={`beep_${hopNonce}`} className="onboard-beep-tag tabular">
                    {isAtEnd
                      ? `₱${budget.tollTotal.toLocaleString()}`
                      : `BEEP · ₱${currentStop.fare}`}
                  </span>
                )}
                <span key={`hop_${hopNonce}`} className={hopNonce > 0 ? 'mascot-hop-wrap' : ''}>
                  <LakbayMascot
                    pose={isAtEnd ? 'awake' : 'cruising'}
                    size={50}
                    onDark
                  />
                </span>
              </button>
            </div>

            {/* Colored Expressway Segment Track */}
            <div className="onboard-segments-rail" aria-hidden="true">
              {route.segments.map((seg, idx) => {
                const passed = idx < clampedStopIdx;
                return (
                  <div
                    key={seg.expresswayId}
                    className="onboard-segment-line"
                    style={{
                      background: getRfidColor(seg.rfid),
                      opacity: passed ? 1 : 0.28,
                    }}
                  />
                );
              })}
            </div>

            {/* Clickable Toll Plaza Gates with Animated Barrier Arms */}
            <div
              className="onboard-gate-nodes"
              style={{
                gridTemplateColumns: `repeat(${stops.length}, minmax(0, 1fr))`,
              }}
            >
              {stops.map((stop, idx) => {
                const passed = idx <= clampedStopIdx;
                const isCurrent = idx === clampedStopIdx;
                return (
                  <button
                    key={stop.id}
                    type="button"
                    aria-pressed={isCurrent}
                    className="onboard-gate-btn"
                    data-passed={passed ? 'true' : 'false'}
                    data-current={isCurrent ? 'true' : 'false'}
                    onClick={() => {
                      setActiveStopIdx(idx);
                      setHopNonce((n) => n + 1);
                    }}
                  >
                    <span className="onboard-gate-marker" aria-hidden="true">
                      <span
                        className="onboard-gate-dot"
                        style={{
                          background: passed ? getRfidColor(stop.rfid) : '#2e2e2e',
                          borderColor: isCurrent ? '#ffffff' : '#0a0a0a',
                        }}
                      />
                      {!stop.isOrigin && (
                        <span
                          className="onboard-barrier-arm"
                          data-open={passed ? 'true' : 'false'}
                        />
                      )}
                    </span>

                    <span className="onboard-gate-label">{stop.label}</span>
                    <span className="onboard-gate-fare tabular">
                      {stop.isOrigin ? 'Origin' : `${stop.expCode} · ₱${stop.fare}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Guided 3-Step Onboarding Controls */}
        <div className="onboard-body">
          <div className="onboard-steps" role="tablist" aria-label="Onboarding steps">
            {(
              [
                { id: 1, label: '1. Pick Route' },
                { id: 2, label: '2. Ride & Split' },
                { id: 3, label: '3. Ready to Roll' },
              ] as { id: OnboardStep; label: string }[]
            ).map((s) => {
              const active = step === s.id;
              const done = step > s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className="onboard-step-btn"
                  data-done={done ? 'true' : 'false'}
                  onClick={() => handleSelectStep(s.id)}
                >
                  {done && <Check size={12} aria-hidden="true" />}
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>

          {step === 1 && (
            <div className="onboard-panel">
              <div className="onboard-panel-head">
                <div>
                  <h2 className="onboard-panel-title">Where are you driving?</h2>
                  <p className="onboard-panel-sub">
                    Tap any Philippine expressway corridor to watch Lakbay map out your toll gates.
                  </p>
                </div>
                <span className="onboard-summary-chip tabular">
                  {route.totalDistanceKm} km · ₱{route.totalToll.toLocaleString()}
                </span>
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
                      onClick={() => handleSelectPreset(preset.id)}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="onboard-foot">
                <Link href={appHref} className="onboard-skip-link">
                  Skip to Live Map →
                </Link>
                <button
                  type="button"
                  className="notch notch-sm"
                  onClick={() => handleSelectStep(2)}
                >
                  <span>Next: Vehicle &amp; Split</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="onboard-panel">
              <div className="onboard-panel-head">
                <div>
                  <h2 className="onboard-panel-title">Set your vehicle &amp; barkada</h2>
                  <p className="onboard-panel-sub">
                    Switch TRB vehicle class, toggle round-trip, and set your rider split.
                  </p>
                </div>
                <span className="onboard-summary-chip tabular">
                  ₱{budget.costPerPerson.toLocaleString()} / person
                </span>
              </div>

              <div className="onboard-class-grid" role="group" aria-label="Vehicle class">
                {VEHICLE_CLASS_OPTIONS.map((opt) => {
                  const active = vehicleClass === opt.cls;
                  return (
                    <button
                      key={opt.cls}
                      type="button"
                      aria-pressed={active}
                      className="onboard-class-card"
                      onClick={() => {
                        setVehicleClass(opt.cls);
                        setHopNonce((n) => n + 1);
                      }}
                    >
                      <strong>{opt.title}</strong>
                      <span>{opt.sub}</span>
                    </button>
                  );
                })}
              </div>

              <div className="onboard-controls-row">
                <div className="onboard-trip-toggle" role="group" aria-label="Trip direction">
                  <button
                    type="button"
                    aria-pressed={!isRoundTrip}
                    onClick={() => {
                      setIsRoundTrip(false);
                      setHopNonce((n) => n + 1);
                    }}
                  >
                    One-Way
                  </button>
                  <button
                    type="button"
                    aria-pressed={isRoundTrip}
                    onClick={() => {
                      setIsRoundTrip(true);
                      setHopNonce((n) => n + 1);
                    }}
                  >
                    ×2 Round-Trip
                  </button>
                </div>

                <div className="onboard-riders-stepper">
                  <button
                    type="button"
                    aria-label="Decrease riders"
                    onClick={() => setRiders((r) => Math.max(1, r - 1))}
                  >
                    <Minus size={14} />
                  </button>
                  <span className="tabular">
                    {riders} {riders === 1 ? 'rider' : 'riders'}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase riders"
                    onClick={() => setRiders((r) => Math.min(8, r + 1))}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <div className="onboard-foot">
                <Link href={appHref} className="onboard-skip-link">
                  Skip to Live Map →
                </Link>
                <button
                  type="button"
                  className="notch notch-sm"
                  onClick={() => handleSelectStep(3)}
                >
                  <span>Next: Pre-Drive Checklist</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="onboard-panel">
              <div className="onboard-panel-head">
                <div>
                  <h2 className="onboard-panel-title">
                    <Sparkles size={15} style={{ display: 'inline', verticalAlign: '-2px', marginRight: '6px' }} aria-hidden="true" />
                    Pre-drive checklist for {activePreset.label}
                  </h2>
                  <p className="onboard-panel-sub">
                    Class {vehicleClass} · {isRoundTrip ? '×2 Round-Trip' : 'One-Way'} · {budget.totalDistanceKm} km total
                  </p>
                </div>
              </div>

              <div className="onboard-checklist-grid tabular">
                {easytripTotal > 0 && (
                  <div className="onboard-check-card" style={{ background: TOLL_COLORS.easytripSoft }}>
                    <span style={{ color: TOLL_COLORS.easytrip }}>Load Easytrip</span>
                    <strong>₱{easytripTotal.toLocaleString()}</strong>
                  </div>
                )}
                {autosweepTotal > 0 && (
                  <div className="onboard-check-card" style={{ background: TOLL_COLORS.autosweepSoft }}>
                    <span style={{ color: TOLL_COLORS.autosweep }}>Load Autosweep</span>
                    <strong>₱{autosweepTotal.toLocaleString()}</strong>
                  </div>
                )}
                {cclexTotal > 0 && (
                  <div className="onboard-check-card" style={{ background: TOLL_COLORS.cclexSoft }}>
                    <span style={{ color: TOLL_COLORS.cclex }}>Load CCLEX</span>
                    <strong>₱{cclexTotal.toLocaleString()}</strong>
                  </div>
                )}
                <div className="onboard-check-card" style={{ background: 'var(--paper-2)' }}>
                  <span style={{ color: 'var(--muted)' }}>
                    Ambagan ({riders} {riders === 1 ? 'rider' : 'riders'})
                  </span>
                  <strong>₱{budget.costPerPerson.toLocaleString()} / person</strong>
                </div>
              </div>

              <div className="onboard-actions">
                <Link href={appHref} className="notch">
                  <span>Open My Route on Live Map</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link href={budgetHref} className="notch-outline">
                  Open Ambagan Budget
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
