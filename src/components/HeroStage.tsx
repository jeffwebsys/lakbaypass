'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Copy,
  Maximize2,
  Minimize2,
  RotateCcw,
} from 'lucide-react';
import { EXPRESSWAYS, EXPRESSWAY_MAP } from '@/lib/toll/expressways';
import { calculateTollRoute } from '@/lib/toll/routeEngine';
import { calculateTripBudget, formatShareableBreakdown } from '@/lib/toll/budgetCalculator';
import { getExpresswayMatrixTable } from '@/lib/toll/tollMatrices';
import { EFFICIENCY_PRESETS, TRIP_PRESETS } from '@/lib/toll/presets';
import { getRfidMeta, TOLL_COLORS } from '@/lib/toll/colors';
import { VehicleClass } from '@/lib/toll/types';
import { BUY_ME_A_COFFEE_URL } from '@/lib/siteConfig';
import { CorridorMapSvg } from './CorridorMapSvg';
import { LakbayBotTip } from './LakbayBotTip';
import { LakbayMascot } from './LakbayMascot';
import { BrandMark } from './SiteHeader';

type AppTab = 'map' | 'boards' | 'ambagan' | 'copilot';

const HERO_MASCOT_TIPS = [
  'Mixed NLEX–TPLEX? Load both Easytrip & Autosweep!',
  'Tap any of the 98 plaza dots directly on /app.',
  'Toggle ×2 Round-Trip before sharing Ambagan.',
  'All 2026 TRB matrices work 100% offline.',
];

export function HeroStage() {
  const screenRef = useRef<HTMLDivElement>(null);

  const [presetId, setPresetId] = useState<string>(TRIP_PRESETS[0].id);
  const [vehicleClass, setVehicleClass] = useState<VehicleClass>(1);
  const [activeTab, setActiveTab] = useState<AppTab>('map');
  const [selectedSegIdx, setSelectedSegIdx] = useState<number>(0);

  // Toll Boards state
  const [boardExpId, setBoardExpId] = useState<string>('nlex');
  const [boardOriginId, setBoardOriginId] = useState<string>('nlex_balintawak');

  // Ambagan Budget state
  const [isRoundTrip, setIsRoundTrip] = useState<boolean>(false);
  const [passengers, setPassengers] = useState<number>(4);
  const [efficiencyIdx, setEfficiencyIdx] = useState<number>(1); // Sedan 11 km/L
  const [copiedBreakdown, setCopiedBreakdown] = useState<boolean>(false);

  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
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

  const budget = useMemo(() => {
    if (!route) return null;
    const eff = EFFICIENCY_PRESETS[efficiencyIdx] ?? EFFICIENCY_PRESETS[1];
    return calculateTripBudget({
      oneWayToll: route.totalToll,
      oneWayDistanceKm: route.totalDistanceKm,
      isRoundTrip,
      fuelPricePerLiter: 62,
      fuelEfficiencyKmPerL: eff.kmPerL,
      passengers,
    });
  }, [route, isRoundTrip, efficiencyIdx, passengers]);

  const boardExp = EXPRESSWAY_MAP[boardExpId] ?? EXPRESSWAYS[0];
  const boardRows = useMemo(
    () => getExpresswayMatrixTable(boardExp.id, boardOriginId),
    [boardExp.id, boardOriginId]
  );

  // Sync cross-section links (e.g. "Explore Toll Boards" from footer/waitlist)
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ tab?: AppTab }>).detail;
      if (detail?.tab) {
        setActiveTab(detail.tab);
      }
      document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' });
    };
    window.addEventListener('lakbaypass:open-tab', handler);
    return () => window.removeEventListener('lakbaypass:open-tab', handler);
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const selectPreset = (id: string) => {
    setPresetId(id);
    setSelectedSegIdx(0);
    setActiveTab('map');
  };

  const selectBoardExpressway = (expId: string) => {
    const exp = EXPRESSWAY_MAP[expId];
    if (!exp) return;
    setBoardExpId(expId);
    setBoardOriginId(exp.gates[0].id);
  };

  const handleCopyBreakdown = async () => {
    if (!route || !budget) return;
    const text = formatShareableBreakdown(
      activePreset.label,
      budget,
      route.rfidSplit,
      isRoundTrip,
      passengers
    );
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBreakdown(true);
      window.setTimeout(() => setCopiedBreakdown(false), 2200);
    } catch {
      setCopiedBreakdown(true);
      window.setTimeout(() => setCopiedBreakdown(false), 2200);
    }
  };

  const toggleFullscreen = async () => {
    const el = screenRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (el.requestFullscreen) {
        await el.requestFullscreen();
      }
    } catch {
      // Headless/restricted environments ignore fullscreen gracefully
    }
  };

  const resetDemo = () => {
    setPresetId(TRIP_PRESETS[0].id);
    setVehicleClass(1);
    setActiveTab('map');
    setSelectedSegIdx(0);
    setIsRoundTrip(false);
    setPassengers(4);
  };

  const isDirty =
    presetId !== TRIP_PRESETS[0].id ||
    vehicleClass !== 1 ||
    activeTab !== 'map' ||
    isRoundTrip;

  const jumpToWaitlist = () => {
    document.getElementById('waitlist')?.scrollIntoView({ behavior: 'smooth' });
    window.setTimeout(() => {
      document.getElementById('waitlist-email')?.focus({ preventScroll: true });
    }, 420);
  };

  if (!route || !budget) return null;

  const totalRfid =
    route.rfidSplit.autosweep + route.rfidSplit.easytrip + route.rfidSplit.cclex;
  const autosweepPct =
    totalRfid > 0 ? Math.round((route.rfidSplit.autosweep / totalRfid) * 100) : 0;
  const easytripPct =
    totalRfid > 0 ? Math.round((route.rfidSplit.easytrip / totalRfid) * 100) : 0;
  const cclexPct =
    totalRfid > 0 ? Math.max(0, 100 - autosweepPct - easytripPct) : 0;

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
          Plan NLEX, SCTEX, TPLEX, Skyway, SLEX, CALAX, and CCLEX in seconds —
          exact Autosweep vs. Easytrip load and barkada Ambagan splits, free in
          your browser.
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

      {/* Interactive 3-Column Stage */}
      <div id="demo" className="stage">
        <div className="stage-spacer" aria-hidden="true" />

        <div className="device-wrap">
          <div className="device-bezel">
            <div className="device-notch-pill" aria-hidden="true" />
            <div ref={screenRef} className="device-screen">
              {/* Top App Simulator Chrome */}
              <div
                style={{
                  background: '#FFFFFF',
                  borderBottom: '1px solid #E2E2E2',
                  padding: '10px 14px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <BrandMark size={28} />
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#111111', lineHeight: 1.15 }}>
                      {activePreset.label}
                    </div>
                    <div style={{ fontSize: '11px', color: '#6B6B6B', lineHeight: 1.2 }}>
                      {activePreset.subtitle}
                    </div>
                  </div>
                </div>

                {/* Vehicle Class Pills */}
                <div
                  role="group"
                  aria-label="Vehicle class"
                  style={{
                    display: 'inline-flex',
                    background: '#F2F2F2',
                    padding: '3px',
                    borderRadius: '999px',
                    gap: '2px',
                  }}
                >
                  {([1, 2, 3] as VehicleClass[]).map((cls) => {
                    const active = vehicleClass === cls;
                    return (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => setVehicleClass(cls)}
                        aria-pressed={active}
                        style={{
                          border: 0,
                          borderRadius: '999px',
                          padding: '4px 10px',
                          fontSize: '11.5px',
                          fontWeight: 600,
                          fontFamily: 'inherit',
                          cursor: 'pointer',
                          background: active ? TOLL_COLORS.petrol : 'transparent',
                          color: active ? '#FFFFFF' : '#6B6B6B',
                          transition: 'background-color 140ms ease, color 140ms ease',
                        }}
                      >
                        Class {cls}
                      </button>
                    );
                  })}
                </div>

                {/* App Tabs */}
                <div
                  role="tablist"
                  aria-label="LakbayPass views"
                  style={{
                    display: 'inline-flex',
                    flexWrap: 'wrap',
                    gap: '4px',
                  }}
                >
                  {(
                    [
                      { id: 'map', label: 'Map & Fare' },
                      { id: 'boards', label: 'Toll Boards' },
                      { id: 'ambagan', label: 'Ambagan' },
                      { id: 'copilot', label: 'Co-Pilot' },
                    ] as { id: AppTab; label: string }[]
                  ).map((tab) => {
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveTab(tab.id)}
                        style={{
                          border: active ? `1px solid ${TOLL_COLORS.petrol}` : '1px solid #E2E2E2',
                          borderRadius: '999px',
                          padding: '4px 10px',
                          fontSize: '11.5px',
                          fontWeight: 600,
                          fontFamily: 'inherit',
                          cursor: 'pointer',
                          background: active ? TOLL_COLORS.petrolSoft : '#FFFFFF',
                          color: active ? TOLL_COLORS.petrol : '#6B6B6B',
                        }}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tab Content Area */}
              <div
                style={{
                  flex: 1,
                  background: '#FAFAFA',
                  padding: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {activeTab === 'map' && (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
                      gap: '14px',
                      flex: 1,
                    }}
                  >
                    {/* Vector Corridor Map */}
                    <div
                      style={{
                        borderRadius: '14px',
                        overflow: 'hidden',
                        border: '1px solid #E2E2E2',
                        background: '#FAFAFA',
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <CorridorMapSvg
                        route={route}
                        selectedSegmentIdx={selectedSegIdx}
                        onSelectSegment={setSelectedSegIdx}
                      />
                    </div>

                    {/* Deep Petrol Route Summary & Leg Cards */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div
                        style={{
                          background: TOLL_COLORS.petrol,
                          color: '#FFFFFF',
                          borderRadius: '14px',
                          padding: '14px 16px',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'baseline',
                            gap: '8px',
                          }}
                        >
                          <span style={{ fontSize: '11.5px', color: '#A3A3A3', fontWeight: 600 }}>
                            Class {vehicleClass} · One-way Toll
                          </span>
                          <span className="tabular" style={{ fontSize: '11.5px', color: '#A3A3A3' }}>
                            {route.totalDistanceKm} km · ~{route.estimatedMinutes} min
                          </span>
                        </div>
                        <div
                          className="tabular"
                          style={{
                            fontSize: '32px',
                            fontWeight: 800,
                            letterSpacing: '-0.03em',
                            lineHeight: 1.1,
                            marginTop: '4px',
                          }}
                        >
                          ₱{route.totalToll.toLocaleString()}
                        </div>

                        {/* Proportional RFID Load Split Bar */}
                        <div style={{ marginTop: '12px' }}>
                          <div
                            style={{
                              height: '7px',
                              borderRadius: '999px',
                              overflow: 'hidden',
                              background: 'rgb(255 255 255 / 0.16)',
                              display: 'flex',
                            }}
                          >
                            {autosweepPct > 0 && (
                              <div
                                style={{
                                  width: `${autosweepPct}%`,
                                  background: TOLL_COLORS.autosweep,
                                  transition: 'width 260ms ease',
                                }}
                              />
                            )}
                            {easytripPct > 0 && (
                              <div
                                style={{
                                  width: `${easytripPct}%`,
                                  background: TOLL_COLORS.easytrip,
                                  transition: 'width 260ms ease',
                                }}
                              />
                            )}
                            {cclexPct > 0 && (
                              <div
                                style={{
                                  width: `${cclexPct}%`,
                                  background: TOLL_COLORS.cclex,
                                  transition: 'width 260ms ease',
                                }}
                              />
                            )}
                          </div>

                          <div
                            className="tabular"
                            style={{
                              marginTop: '8px',
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: '10px',
                              fontSize: '11.5px',
                              color: '#F5F5F5',
                            }}
                          >
                            {route.rfidSplit.easytrip > 0 && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                <span
                                  style={{
                                    width: '8px',
                                    height: '8px',
                                    borderRadius: '999px',
                                    background: '#34D399',
                                  }}
                                />
                                Easytrip ₱{route.rfidSplit.easytrip.toLocaleString()}
                              </span>
                            )}
                            {route.rfidSplit.autosweep > 0 && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                <span
                                  style={{
                                    width: '8px',
                                    height: '8px',
                                    borderRadius: '999px',
                                    background: '#60A5FA',
                                  }}
                                />
                                Autosweep ₱{route.rfidSplit.autosweep.toLocaleString()}
                              </span>
                            )}
                            {route.rfidSplit.cclex > 0 && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                <span
                                  style={{
                                    width: '8px',
                                    height: '8px',
                                    borderRadius: '999px',
                                    background: '#C084FC',
                                  }}
                                />
                                CCLEX ₱{route.rfidSplit.cclex.toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Segment Scrubber */}
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          paddingInline: '2px',
                        }}
                      >
                        <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#2E2E2E' }}>
                          Expressway Legs ({route.segments.length})
                        </span>
                        <div style={{ display: 'inline-flex', gap: '4px' }}>
                          <button
                            type="button"
                            aria-label="Previous leg"
                            disabled={selectedSegIdx <= 0}
                            onClick={() => setSelectedSegIdx((i) => Math.max(0, i - 1))}
                            style={{
                              width: '26px',
                              height: '26px',
                              borderRadius: '8px',
                              border: '1px solid #E2E2E2',
                              background: '#FFFFFF',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: selectedSegIdx <= 0 ? 'default' : 'pointer',
                              opacity: selectedSegIdx <= 0 ? 0.4 : 1,
                            }}
                          >
                            <ChevronLeft size={14} />
                          </button>
                          <button
                            type="button"
                            aria-label="Next leg"
                            disabled={selectedSegIdx >= route.segments.length - 1}
                            onClick={() =>
                              setSelectedSegIdx((i) => Math.min(route.segments.length - 1, i + 1))
                            }
                            style={{
                              width: '26px',
                              height: '26px',
                              borderRadius: '8px',
                              border: '1px solid #E2E2E2',
                              background: '#FFFFFF',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor:
                                selectedSegIdx >= route.segments.length - 1
                                  ? 'default'
                                  : 'pointer',
                              opacity: selectedSegIdx >= route.segments.length - 1 ? 0.4 : 1,
                            }}
                          >
                            <ChevronRight size={14} />
                          </button>
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                        {route.segments.map((seg, idx) => {
                          const meta = getRfidMeta(seg.rfid);
                          const isSelected = idx === selectedSegIdx;
                          return (
                            <button
                              key={seg.expresswayId}
                              type="button"
                              onClick={() => setSelectedSegIdx(idx)}
                              style={{
                                textAlign: 'left',
                                fontFamily: 'inherit',
                                background: '#FFFFFF',
                                border: isSelected
                                  ? `1.5px solid ${TOLL_COLORS.petrol}`
                                  : '1px solid #E2E2E2',
                                borderRadius: '11px',
                                padding: '9px 12px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '10px',
                                cursor: 'pointer',
                              }}
                            >
                              <div style={{ minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <span
                                    style={{
                                      fontSize: '10.5px',
                                      fontWeight: 700,
                                      padding: '2px 7px',
                                      borderRadius: '999px',
                                      background: meta.soft,
                                      color: meta.main,
                                    }}
                                  >
                                    {seg.expresswayCode} · {meta.label}
                                  </span>
                                  <span className="tabular" style={{ fontSize: '11px', color: '#6B6B6B' }}>
                                    {seg.distanceKm} km
                                  </span>
                                </div>
                                <div
                                  style={{
                                    marginTop: '4px',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    color: '#111111',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                  }}
                                >
                                  {seg.entryGate.shortName} → {seg.exitGate.shortName}
                                </div>
                              </div>
                              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                <div className="tabular" style={{ fontSize: '14px', fontWeight: 800, color: '#111111' }}>
                                  ₱{seg.fare.toLocaleString()}
                                </div>
                                <div className="tabular" style={{ fontSize: '10.5px', color: '#6B6B6B' }}>
                                  {seg.expenseSharePct}% share
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'boards' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                      {EXPRESSWAYS.map((exp) => {
                        const active = exp.id === boardExp.id;
                        return (
                          <button
                            key={exp.id}
                            type="button"
                            onClick={() => selectBoardExpressway(exp.id)}
                            style={{
                              border: active ? `1px solid ${exp.color}` : '1px solid #E2E2E2',
                              background: active ? exp.color : '#FFFFFF',
                              color: active ? '#FFFFFF' : '#2E2E2E',
                              borderRadius: '999px',
                              padding: '4px 10px',
                              fontSize: '11.5px',
                              fontWeight: 600,
                              fontFamily: 'inherit',
                              cursor: 'pointer',
                            }}
                          >
                            {exp.code}
                          </button>
                        );
                      })}
                    </div>

                    <div
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #E2E2E2',
                        borderRadius: '12px',
                        padding: '10px 12px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: '#111111' }}>
                          {boardExp.name}
                        </div>
                        <div style={{ fontSize: '11px', color: '#6B6B6B' }}>
                          {boardExp.operator} · {boardExp.lastVerified}
                        </div>
                      </div>
                      <label style={{ fontSize: '11.5px', color: '#6B6B6B', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        Origin:
                        <select
                          value={boardOriginId}
                          onChange={(e) => setBoardOriginId(e.target.value)}
                          style={{
                            border: '1px solid #B8B8B8',
                            borderRadius: '8px',
                            padding: '4px 8px',
                            fontSize: '11.5px',
                            fontFamily: 'inherit',
                            background: '#FAFAFA',
                          }}
                        >
                          {boardExp.gates.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.shortName} (KM {g.kmMarker})
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #E2E2E2',
                        borderRadius: '12px',
                        overflowX: 'auto',
                        maxHeight: '260px',
                      }}
                    >
                      <table
                        className="tabular"
                        style={{
                          width: '100%',
                          borderCollapse: 'collapse',
                          fontSize: '12px',
                        }}
                      >
                        <thead>
                          <tr style={{ background: '#F2F2F2', color: '#6B6B6B', textAlign: 'left' }}>
                            <th style={{ padding: '8px 12px', fontWeight: 700 }}>Exit Plaza</th>
                            <th style={{ padding: '8px 10px', fontWeight: 700, textAlign: 'right' }}>Class 1</th>
                            <th style={{ padding: '8px 10px', fontWeight: 700, textAlign: 'right' }}>Class 2</th>
                            <th style={{ padding: '8px 12px', fontWeight: 700, textAlign: 'right' }}>Class 3</th>
                          </tr>
                        </thead>
                        <tbody>
                          {boardRows.map((row) => (
                            <tr key={row.exitGateId} style={{ borderTop: '1px solid #F2F2F2' }}>
                              <td style={{ padding: '7px 12px', fontWeight: 600, color: '#111111' }}>
                                {row.exitGateName}
                              </td>
                              <td style={{ padding: '7px 10px', textAlign: 'right', color: '#111111' }}>
                                ₱{row.fares[0]}
                              </td>
                              <td style={{ padding: '7px 10px', textAlign: 'right', color: '#6B6B6B' }}>
                                ₱{row.fares[1]}
                              </td>
                              <td style={{ padding: '7px 12px', textAlign: 'right', color: '#6B6B6B' }}>
                                ₱{row.fares[2]}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === 'ambagan' && (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                      gap: '12px',
                      flex: 1,
                    }}
                  >
                    <div
                      style={{
                        background: TOLL_COLORS.petrol,
                        color: '#FFFFFF',
                        borderRadius: '14px',
                        padding: '16px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '12px', color: '#A3A3A3', fontWeight: 600 }}>
                          Ambagan Per Person ({passengers} {passengers === 1 ? 'rider' : 'riders'})
                        </div>
                        <div className="tabular" style={{ fontSize: '38px', fontWeight: 800, lineHeight: 1.05, marginTop: '6px' }}>
                          ₱{budget.costPerPerson.toLocaleString()}
                        </div>
                        <div className="tabular" style={{ fontSize: '12px', color: '#F5F5F5', marginTop: '8px' }}>
                          Grand Total: ₱{budget.grandTotal.toLocaleString()} · {budget.totalDistanceKm} km
                        </div>
                      </div>

                      <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: '#A3A3A3' }}>Tolls ({budget.tollSharePct}%)</span>
                          <span className="tabular" style={{ fontWeight: 700 }}>₱{budget.tollTotal.toLocaleString()}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: '#A3A3A3' }}>Est. Fuel ({budget.fuelLiters} L)</span>
                          <span className="tabular" style={{ fontWeight: 700 }}>₱{budget.fuelCost.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #E2E2E2',
                        borderRadius: '14px',
                        padding: '14px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: '#111111' }}>Trip Direction</span>
                        <div style={{ display: 'inline-flex', background: '#F2F2F2', padding: '3px', borderRadius: '999px' }}>
                          <button
                            type="button"
                            onClick={() => setIsRoundTrip(false)}
                            style={{
                              border: 0,
                              borderRadius: '999px',
                              padding: '4px 10px',
                              fontSize: '11.5px',
                              fontWeight: 600,
                              fontFamily: 'inherit',
                              cursor: 'pointer',
                              background: !isRoundTrip ? TOLL_COLORS.petrol : 'transparent',
                              color: !isRoundTrip ? '#FFFFFF' : '#6B6B6B',
                            }}
                          >
                            One-Way
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsRoundTrip(true)}
                            style={{
                              border: 0,
                              borderRadius: '999px',
                              padding: '4px 10px',
                              fontSize: '11.5px',
                              fontWeight: 600,
                              fontFamily: 'inherit',
                              cursor: 'pointer',
                              background: isRoundTrip ? TOLL_COLORS.petrol : 'transparent',
                              color: isRoundTrip ? '#FFFFFF' : '#6B6B6B',
                            }}
                          >
                            ×2 Round
                          </button>
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: '#111111' }}>Passengers</span>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                          <button
                            type="button"
                            aria-label="Decrease passengers"
                            onClick={() => setPassengers((p) => Math.max(1, p - 1))}
                            style={{
                              width: '26px',
                              height: '26px',
                              borderRadius: '8px',
                              border: '1px solid #B8B8B8',
                              background: '#FFFFFF',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            -
                          </button>
                          <span className="tabular" style={{ fontSize: '13px', fontWeight: 700, minWidth: '18px', textAlign: 'center' }}>
                            {passengers}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase passengers"
                            onClick={() => setPassengers((p) => Math.min(8, p + 1))}
                            style={{
                              width: '26px',
                              height: '26px',
                              borderRadius: '8px',
                              border: '1px solid #B8B8B8',
                              background: '#FFFFFF',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: '#111111', marginBottom: '6px' }}>
                          Vehicle Efficiency (Unleaded ₱62/L)
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                          {EFFICIENCY_PRESETS.map((eff, idx) => {
                            const active = idx === efficiencyIdx;
                            return (
                              <button
                                key={eff.label}
                                type="button"
                                onClick={() => setEfficiencyIdx(idx)}
                                style={{
                                  border: active ? `1px solid ${TOLL_COLORS.petrol}` : '1px solid #E2E2E2',
                                  background: active ? TOLL_COLORS.petrolSoft : '#FFFFFF',
                                  color: active ? TOLL_COLORS.petrol : '#6B6B6B',
                                  borderRadius: '999px',
                                  padding: '4px 9px',
                                  fontSize: '11px',
                                  fontWeight: 600,
                                  fontFamily: 'inherit',
                                  cursor: 'pointer',
                                }}
                              >
                                {eff.label} ({eff.kmPerL} km/L)
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleCopyBreakdown}
                        style={{
                          marginTop: 'auto',
                          border: 0,
                          borderRadius: '999px',
                          padding: '9px 14px',
                          background: '#0a0a0a',
                          color: '#f5f5f5',
                          fontSize: '12px',
                          fontWeight: 600,
                          fontFamily: 'inherit',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                        }}
                      >
                        {copiedBreakdown ? <Check size={14} /> : <Copy size={14} />}
                        {copiedBreakdown ? 'Copied to clipboard' : 'Copy Trip Breakdown'}
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === 'copilot' && (
                  <div
                    style={{
                      background: '#FFFFFF',
                      border: '1px solid #E2E2E2',
                      borderRadius: '14px',
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                      flex: 1,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div
                        style={{
                          position: 'relative',
                          width: '50px',
                          height: '50px',
                          flexShrink: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <LakbayMascot pose="awake" size={48} label="LakbayPass Co-Pilot" />
                      </div>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 700, color: '#111111' }}>
                          Lakbay Co-Pilot · {activePreset.label}
                        </div>
                        <div style={{ fontSize: '12px', color: '#6B6B6B' }}>
                          Live RFID &amp; interchange briefing for Class {vehicleClass}
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        background: TOLL_COLORS.petrolSoft,
                        borderRadius: '11px',
                        padding: '12px',
                        fontSize: '13px',
                        color: TOLL_COLORS.petrol,
                        lineHeight: 1.5,
                      }}
                    >
                      {route.rfidSplit.autosweep > 0 && route.rfidSplit.easytrip > 0 ? (
                        <>
                          <strong>Mixed-RFID Corridor:</strong> You will cross both{' '}
                          <strong>Easytrip (₱{route.rfidSplit.easytrip.toLocaleString()})</strong> and{' '}
                          <strong>Autosweep (₱{route.rfidSplit.autosweep.toLocaleString()})</strong> barriers.
                          Keep both accounts loaded before entering {route.entryGate.shortName}.
                        </>
                      ) : (
                        <>
                          <strong>Single-Network Corridor:</strong> This route runs purely on{' '}
                          <strong>
                            {route.rfidSplit.cclex > 0
                              ? 'CCLEX'
                              : route.rfidSplit.autosweep > 0
                              ? 'Autosweep'
                              : 'Easytrip'}
                          </strong>{' '}
                          (₱{route.totalToll.toLocaleString()} one-way).
                        </>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {route.segments.map((seg, i) => (
                        <div
                          key={seg.expresswayId}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '12px',
                            padding: '7px 10px',
                            borderRadius: '8px',
                            background: '#FAFAFA',
                            border: '1px solid #E2E2E2',
                          }}
                        >
                          <span style={{ color: '#2E2E2E', fontWeight: 600 }}>
                            {i + 1}. {seg.expresswayCode}: {seg.entryGate.shortName} → {seg.exitGate.shortName}
                          </span>
                          <span className="tabular" style={{ fontWeight: 700, color: '#111111' }}>
                            ₱{seg.fare.toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="device-lip" aria-hidden="true" />

          <div className="pointer-cue" style={{ width: '100%', maxWidth: '640px' }}>
            <LakbayBotTip label={`Lakbay Bot · ${activePreset.label}`}>
              {activeTab === 'map' &&
                (route.rfidSplit.easytrip > 0 && route.rfidSplit.autosweep > 0
                  ? `Try switching Class 1–3 above or picking another route on the right — this trip mixes Easytrip (₱${route.rfidSplit.easytrip.toLocaleString()}) and Autosweep (₱${route.rfidSplit.autosweep.toLocaleString()}).`
                  : 'Click any plaza pin on the map to inspect its segment share, or try Ambagan to split tolls and fuel with your riders.')}
              {activeTab === 'boards' &&
                `Pick any of the ${EXPRESSWAYS.length} expressways above to inspect official 2026 TRB Class 1–3 fares from your origin plaza.`}
              {activeTab === 'ambagan' &&
                'Flip ×2 Round-Trip and adjust riders to calculate each person’s share, then hit Copy Trip Breakdown for your group chat.'}
              {activeTab === 'copilot' &&
                'Inside the full Web App (/app), tap my avatar anytime for RFID lane reminders and vehicle class rules.'}
            </LakbayBotTip>
            <div className="pointer-actions-row">
              <button
                type="button"
                onClick={toggleFullscreen}
                className="pointer-action"
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 size={13} aria-hidden="true" />
                    Exit full screen
                  </>
                ) : (
                  <>
                    <Maximize2 size={13} aria-hidden="true" />
                    Try full screen
                  </>
                )}
              </button>
              <Link href="/app" className="pointer-action">
                <span>Open full map in Web App</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right Rail: Presets & Quick Actions */}
        <aside className="try" aria-label="Try LakbayPass corridors">
          <div>
            <h2 className="try-group-title">Routes</h2>
            <ul className="try-list">
              {TRIP_PRESETS.map((preset) => {
                const active = preset.id === presetId;
                return (
                  <li key={preset.id}>
                    <button
                      type="button"
                      className="try-btn"
                      data-active={active ? 'true' : 'false'}
                      onClick={() => selectPreset(preset.id)}
                    >
                      <span className="try-dot" aria-hidden="true" />
                      <span>{preset.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <h2 className="try-group-title">Try</h2>
            <ul className="try-list">
              <li>
                <button
                  type="button"
                  className="try-btn"
                  onClick={() =>
                    setVehicleClass((c) => (c === 3 ? 1 : ((c + 1) as VehicleClass)))
                  }
                >
                  <span className="try-dot" aria-hidden="true" />
                  <span>Cycle Class ({vehicleClass} → {vehicleClass === 3 ? 1 : vehicleClass + 1})</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="try-btn"
                  data-active={activeTab === 'ambagan' ? 'true' : 'false'}
                  onClick={() => {
                    setPassengers(4);
                    setActiveTab('ambagan');
                  }}
                >
                  <span className="try-dot" aria-hidden="true" />
                  <span>Split with 4 friends</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="try-btn"
                  data-active={activeTab === 'boards' ? 'true' : 'false'}
                  onClick={() => setActiveTab('boards')}
                >
                  <span className="try-dot" aria-hidden="true" />
                  <span>Browse Toll Boards</span>
                </button>
              </li>
              {isDirty && (
                <li>
                  <button
                    type="button"
                    className="try-btn"
                    onClick={resetDemo}
                    style={{ color: '#111111' }}
                  >
                    <RotateCcw size={12} aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                </li>
              )}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}
