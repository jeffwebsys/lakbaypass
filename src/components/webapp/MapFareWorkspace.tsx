'use client';

import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Crosshair,
  Star,
  X,
} from 'lucide-react';
import { ALL_GATES, EXPRESSWAY_MAP, GATE_MAP } from '@/lib/toll/expressways';
import { TRIP_PRESETS } from '@/lib/toll/presets';
import { getRfidMeta, TOLL_COLORS } from '@/lib/toll/colors';
import { CalculatedRoute, SegmentGeometry, VehicleClass } from '@/lib/toll/types';
import { BUY_ME_A_COFFEE_URL } from '@/lib/siteConfig';
import { GatePickerModal } from './GatePickerModal';
import type { MapFocusTarget } from './LeafletTollMap';
import { MapMascotTweet } from './MapMascotTweet';

const LeafletTollMap = dynamic(() => import('./LeafletTollMap'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        width: '100%',
        height: '100%',
        minHeight: '420px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#E8E8E8',
        color: '#2E2E2E',
        fontSize: '13px',
        fontWeight: 600,
      }}
    >
      Loading interactive highway map…
    </div>
  ),
});

interface MapFareWorkspaceProps {
  entryGateId: string;
  exitGateId: string;
  vehicleClass: VehicleClass;
  route: CalculatedRoute | null;
  geometries: SegmentGeometry[];
  isFavorite: boolean;
  onChangeEntry: (id: string) => void;
  onChangeExit: (id: string) => void;
  onSwapGates: () => void;
  onChangeVehicleClass: (v: VehicleClass) => void;
  onToggleFavorite: () => void;
  onOpenBudget: () => void;
  onOpenCoPilot?: () => void;
}

export function MapFareWorkspace({
  entryGateId,
  exitGateId,
  vehicleClass,
  route,
  geometries,
  isFavorite,
  onChangeEntry,
  onChangeExit,
  onSwapGates,
  onChangeVehicleClass,
  onToggleFavorite,
  onOpenBudget,
  onOpenCoPilot,
}: MapFareWorkspaceProps) {
  const [pickerMode, setPickerMode] = useState<'entry' | 'exit' | null>(null);
  const [activeSegmentIndex, setActiveSegmentIndex] = useState<number | null>(null);
  const [tappedGateId, setTappedGateId] = useState<string | null>(null);
  const [focusTarget, setFocusTarget] = useState<MapFocusTarget | null>(null);
  const [recenterNonce, setRecenterNonce] = useState(0);
  const [mobileView, setMobileView] = useState<'map' | 'sheet'>('map');
  const [invalidateNonce, setInvalidateNonce] = useState(0);
  const [mapStyle, setMapStyle] = useState<'light' | 'terrain'>('light');

  const entryGate = GATE_MAP[entryGateId];
  const exitGate = GATE_MAP[exitGateId];
  const tappedGate = tappedGateId ? GATE_MAP[tappedGateId] : null;

  const isFallbackRoute = useMemo(
    () => geometries.length > 0 && geometries.every((g) => g.isFallback),
    [geometries]
  );

  const displayDistanceKm = useMemo(() => {
    if (geometries.length > 0 && !isFallbackRoute) {
      return Math.round(geometries.reduce((s, g) => s + g.distanceKm, 0) * 10) / 10;
    }
    return route?.totalDistanceKm ?? 0;
  }, [geometries, isFallbackRoute, route]);

  const displayDurationMin = useMemo(() => {
    if (geometries.length > 0 && !isFallbackRoute) {
      return geometries.reduce((s, g) => s + g.durationMin, 0);
    }
    return route?.estimatedMinutes ?? 0;
  }, [geometries, isFallbackRoute, route]);

  const handleSelectSegment = (idx: number) => {
    if (!route || idx < 0 || idx >= route.segments.length) return;
    setActiveSegmentIndex(idx);
    const seg = route.segments[idx];
    setFocusTarget({
      lat: seg.exitGate.lat,
      lng: seg.exitGate.lng,
      zoom: 12,
      nonce: Date.now(),
    });
  };

  const handleStepSegment = (delta: number) => {
    if (!route || route.segments.length === 0) return;
    const current = activeSegmentIndex ?? -1;
    const next = Math.max(0, Math.min(route.segments.length - 1, current + delta));
    handleSelectSegment(next);
  };

  const totalRfid =
    (route?.rfidSplit.autosweep ?? 0) +
    (route?.rfidSplit.easytrip ?? 0) +
    (route?.rfidSplit.cclex ?? 0);
  const autosweepPct =
    totalRfid > 0 ? Math.round(((route?.rfidSplit.autosweep ?? 0) / totalRfid) * 100) : 0;
  const easytripPct =
    totalRfid > 0 ? Math.round(((route?.rfidSplit.easytrip ?? 0) / totalRfid) * 100) : 0;
  const cclexPct =
    totalRfid > 0 ? Math.max(0, 100 - autosweepPct - easytripPct) : 0;

  return (
    <div className="map-workspace" data-mobile-view={mobileView}>
      {/* Left Control & Ledger Rail */}
      <aside className="map-rail" aria-label="Route & toll fare calculator">
        {/* Corridor Selector Card (flat Paper-2 editorial surface) */}
        <div
          style={{
            background: '#F2F2F2',
            borderRadius: '16px',
            padding: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <button
            type="button"
            onClick={() => setPickerMode('entry')}
            style={{
              flex: 1,
              minWidth: 0,
              textAlign: 'left',
              border: 0,
              background: '#FFFFFF',
              borderRadius: '11px',
              padding: '8px 10px',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <div style={{ fontSize: '10px', fontWeight: 700, color: '#6B6B6B' }}>
              FROM
            </div>
            <div
              style={{
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#111111',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {entryGate
                ? `${EXPRESSWAY_MAP[entryGate.expresswayId]?.code} • ${entryGate.shortName}`
                : 'Origin'}
            </div>
          </button>

          <button
            type="button"
            aria-label="Swap origin and exit"
            onClick={() => {
              onSwapGates();
              setActiveSegmentIndex(null);
            }}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '999px',
              border: 0,
              background: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
              color: '#111111',
            }}
          >
            <ArrowLeftRight size={14} />
          </button>

          <button
            type="button"
            onClick={() => setPickerMode('exit')}
            style={{
              flex: 1,
              minWidth: 0,
              textAlign: 'left',
              border: 0,
              background: '#FFFFFF',
              borderRadius: '11px',
              padding: '8px 10px',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            <div style={{ fontSize: '10px', fontWeight: 700, color: '#6B6B6B' }}>
              TO
            </div>
            <div
              style={{
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#111111',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {exitGate
                ? `${EXPRESSWAY_MAP[exitGate.expresswayId]?.code} • ${exitGate.shortName}`
                : 'Exit'}
            </div>
          </button>

          <button
            type="button"
            aria-label={isFavorite ? 'Remove from saved routes' : 'Save route'}
            onClick={onToggleFavorite}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '999px',
              border: isFavorite ? '1px solid #111111' : '1px solid transparent',
              background: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <Star
              size={14}
              color={isFavorite ? '#111111' : '#6B6B6B'}
              fill={isFavorite ? '#111111' : 'none'}
            />
          </button>

          <button
            type="button"
            aria-label="Recenter map to route"
            onClick={() => {
              setActiveSegmentIndex(null);
              setRecenterNonce((n) => n + 1);
            }}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '999px',
              border: 0,
              background: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
              color: '#111111',
            }}
          >
            <Crosshair size={14} />
          </button>
        </div>

        {/* Quick Preset Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {TRIP_PRESETS.map((preset) => {
            const active =
              preset.entryGateId === entryGateId && preset.exitGateId === exitGateId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  onChangeEntry(preset.entryGateId);
                  onChangeExit(preset.exitGateId);
                  setActiveSegmentIndex(null);
                }}
                style={{
                  border: active ? '1px solid #0A0A0A' : '1px solid #E2E2E2',
                  background: active ? '#0A0A0A' : '#FFFFFF',
                  color: active ? '#F5F5F5' : '#2E2E2E',
                  borderRadius: '999px',
                  padding: '5px 10px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                }}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Obsidian Hero Fare Card */}
        {route ? (
          <div
            style={{
              background: '#0A0A0A',
              color: '#F5F5F5',
              borderRadius: '16px',
              padding: '16px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <div
                role="group"
                aria-label="Vehicle class"
                style={{
                  display: 'inline-flex',
                  background: 'rgb(255 255 255 / 0.12)',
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
                      aria-pressed={active}
                      onClick={() => onChangeVehicleClass(cls)}
                      style={{
                        border: 0,
                        borderRadius: '999px',
                        padding: '4px 10px',
                        fontSize: '11px',
                        fontWeight: 600,
                        fontFamily: 'inherit',
                        cursor: 'pointer',
                        background: active ? '#F5F5F5' : 'transparent',
                        color: active ? '#0A0A0A' : '#A3A3A3',
                      }}
                    >
                      Class {cls}
                    </button>
                  );
                })}
              </div>

              <span className="tabular" style={{ fontSize: '12px', color: '#A3A3A3', fontWeight: 500 }}>
                {displayDistanceKm} km · ~{displayDurationMin} min
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                gap: '10px',
                marginTop: '12px',
              }}
            >
              <div>
                <div style={{ fontSize: '11.5px', color: '#A3A3A3', fontWeight: 500 }}>
                  One-Way Toll Fare
                </div>
                <div
                  className="tabular"
                  style={{
                    fontSize: '36px',
                    fontWeight: 600,
                    letterSpacing: '-0.03em',
                    lineHeight: 1.05,
                    color: '#F5F5F5',
                  }}
                >
                  ₱{route.totalToll.toLocaleString()}
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenBudget}
                style={{
                  border: '1px solid rgb(255 255 255 / 0.2)',
                  borderRadius: '999px',
                  padding: '8px 13px',
                  background: 'rgb(255 255 255 / 0.1)',
                  color: '#F5F5F5',
                  fontSize: '12px',
                  fontWeight: 600,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Calculator size={13} />
                Plan Budget
              </button>
            </div>

            {/* RFID Load Needed Bar */}
            <div style={{ marginTop: '14px' }}>
              <div
                style={{
                  height: '7px',
                  borderRadius: '999px',
                  overflow: 'hidden',
                  background: 'rgb(255 255 255 / 0.14)',
                  display: 'flex',
                }}
              >
                {autosweepPct > 0 && (
                  <div style={{ width: `${autosweepPct}%`, background: TOLL_COLORS.autosweep }} />
                )}
                {easytripPct > 0 && (
                  <div style={{ width: `${easytripPct}%`, background: TOLL_COLORS.easytrip }} />
                )}
                {cclexPct > 0 && (
                  <div style={{ width: `${cclexPct}%`, background: TOLL_COLORS.cclex }} />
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
                  <span>Easytrip ₱{route.rfidSplit.easytrip.toLocaleString()}</span>
                )}
                {route.rfidSplit.autosweep > 0 && (
                  <span>Autosweep ₱{route.rfidSplit.autosweep.toLocaleString()}</span>
                )}
                {route.rfidSplit.cclex > 0 && (
                  <span>CCLEX ₱{route.rfidSplit.cclex.toLocaleString()}</span>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E2E2',
              borderRadius: '14px',
              padding: '16px',
              fontSize: '13px',
              color: '#6B6B6B',
            }}
          >
            Select different Origin and Exit toll plazas to compute your expressway route.
          </div>
        )}

        {/* Segment Ledger + Prev/Next Scrubbing */}
        {route && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#2E2E2E' }}>
                Expressway Legs ({route.segments.length})
              </span>
              <div style={{ display: 'inline-flex', gap: '4px' }}>
                <button
                  type="button"
                  aria-label="Previous expressway leg"
                  onClick={() => handleStepSegment(-1)}
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '8px',
                    border: '1px solid #E2E2E2',
                    background: '#FFFFFF',
                    color: '#111111',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  aria-label="Next expressway leg"
                  onClick={() => handleStepSegment(1)}
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '8px',
                    border: '1px solid #E2E2E2',
                    background: '#FFFFFF',
                    color: '#111111',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            {route.segments.map((seg, idx) => {
              const meta = getRfidMeta(seg.rfid);
              const active = idx === activeSegmentIndex;
              return (
                <button
                  key={`${seg.expresswayId}-${idx}`}
                  type="button"
                  onClick={() => handleSelectSegment(idx)}
                  className="ed-row"
                  style={{
                    textAlign: 'left',
                    fontFamily: 'inherit',
                    background: active ? '#F2F2F2' : 'transparent',
                    borderRadius: active ? '12px' : '0',
                    padding: '11px 10px',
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
                    <div style={{ marginTop: '4px', fontSize: '12.5px', fontWeight: 600, color: '#111111' }}>
                      {seg.entryGate.shortName} → {seg.exitGate.shortName}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div className="tabular" style={{ fontSize: '14.5px', fontWeight: 700, color: '#111111' }}>
                      ₱{seg.fare.toLocaleString()}
                    </div>
                    <div className="tabular" style={{ fontSize: '10.5px', color: '#6B6B6B' }}>
                      {seg.expenseSharePct}% · Cum ₱{seg.cumulativeFare.toLocaleString()}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Quiet Sidebar Sponsor + Mobile Coming Soon Note */}
        <div
          style={{
            marginTop: 'auto',
            paddingTop: '10px',
            borderTop: '1px solid #E2E2E2',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            fontSize: '11.5px',
            color: '#6B6B6B',
          }}
        >
          <span>iOS &amp; Android coming soon</span>
          <a
            href={BUY_ME_A_COFFEE_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              color: '#111111',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            <Coffee size={13} />
            Buy Me a Coffee
          </a>
        </div>
      </aside>

      {/* Full-Bleed Interactive Leaflet Map with Seamless White Edge Blend */}
      <div className="map-canvas-wrap">
        <LeafletTollMap
          gates={ALL_GATES}
          route={route}
          geometries={geometries}
          vehicleClass={vehicleClass}
          activeSegmentIndex={activeSegmentIndex}
          selectedGateId={tappedGateId}
          focusTarget={focusTarget}
          recenterNonce={recenterNonce}
          invalidateNonce={invalidateNonce}
          mapStyle={mapStyle}
          onGateTapped={(id) => setTappedGateId(id)}
          onPointerTapped={(segIdx) => {
            setActiveSegmentIndex(segIdx);
          }}
        />

        <div className="map-blend-left" aria-hidden="true" />
        <div className="map-blend-top" aria-hidden="true" />

        {/* Top-Left Routing Mode + Map Style Switcher Pill */}
        <div
          style={{
            position: 'absolute',
            top: '14px',
            left: '16px',
            zIndex: 500,
            background: 'rgb(250 250 250 / 0.94)',
            backdropFilter: 'blur(8px)',
            border: '1px solid #E2E2E2',
            borderRadius: '999px',
            padding: '4px 6px 4px 12px',
            fontSize: '11.5px',
            fontWeight: 500,
            color: '#2E2E2E',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 12px rgb(0 0 0 / 0.06)',
          }}
        >
          <span>{isFallbackRoute ? 'Offline Corridor' : 'Live OSRM'}</span>
          <div
            role="group"
            aria-label="Map style"
            style={{
              display: 'inline-flex',
              background: '#F2F2F2',
              padding: '2px',
              borderRadius: '999px',
              gap: '2px',
            }}
          >
            <button
              type="button"
              aria-pressed={mapStyle === 'light'}
              onClick={() => setMapStyle('light')}
              style={{
                border: 0,
                borderRadius: '999px',
                padding: '3px 8px',
                fontSize: '11px',
                fontWeight: 600,
                fontFamily: 'inherit',
                cursor: 'pointer',
                background: mapStyle === 'light' ? '#0A0A0A' : 'transparent',
                color: mapStyle === 'light' ? '#F5F5F5' : '#6B6B6B',
              }}
            >
              Clean
            </button>
            <button
              type="button"
              aria-pressed={mapStyle === 'terrain'}
              onClick={() => setMapStyle('terrain')}
              style={{
                border: 0,
                borderRadius: '999px',
                padding: '3px 8px',
                fontSize: '11px',
                fontWeight: 600,
                fontFamily: 'inherit',
                cursor: 'pointer',
                background: mapStyle === 'terrain' ? '#0A0A0A' : 'transparent',
                color: mapStyle === 'terrain' ? '#F5F5F5' : '#6B6B6B',
              }}
            >
              Terrain
            </button>
          </div>
        </div>

        {/* Live Route-Aware Lakbay Tweet Companion */}
        <MapMascotTweet
          route={route}
          activeSegmentIndex={activeSegmentIndex}
          tappedGate={tappedGate}
          onOpenCoPilot={onOpenCoPilot ?? (() => {})}
        />

        {/* Direct Gate Tap Action Bar */}
        {tappedGate && (
          <div
            style={{
              position: 'absolute',
              left: '16px',
              right: '16px',
              bottom: '18px',
              zIndex: 600,
              maxWidth: '540px',
              marginInline: 'auto',
              background: '#FFFFFF',
              border: '1px solid #B8B8B8',
              borderRadius: '14px',
              padding: '10px 14px',
              boxShadow: '0 12px 32px rgb(0 0 0 / 0.16)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#111111' }}>
                {EXPRESSWAY_MAP[tappedGate.expresswayId]?.code} • {tappedGate.name}
              </div>
              <div className="tabular" style={{ fontSize: '11.5px', color: '#6B6B6B' }}>
                KM {tappedGate.kmMarker}
                {tappedGate.province ? ` • ${tappedGate.province}` : ''}
              </div>
            </div>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <button
                type="button"
                onClick={() => {
                  onChangeEntry(tappedGate.id);
                  setTappedGateId(null);
                  setActiveSegmentIndex(null);
                }}
                style={{
                  border: 0,
                  borderRadius: '999px',
                  padding: '7px 12px',
                  background: '#0A0A0A',
                  color: '#F5F5F5',
                  fontSize: '12px',
                  fontWeight: 600,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                }}
              >
                Set Origin
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeExit(tappedGate.id);
                  setTappedGateId(null);
                  setActiveSegmentIndex(null);
                }}
                style={{
                  border: '1px solid #B8B8B8',
                  borderRadius: '999px',
                  padding: '7px 12px',
                  background: '#FAFAFA',
                  color: '#111111',
                  fontSize: '12px',
                  fontWeight: 600,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                }}
              >
                Set Exit
              </button>
              <button
                type="button"
                aria-label="Dismiss selected gate"
                onClick={() => setTappedGateId(null)}
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '999px',
                  border: '1px solid #E2E2E2',
                  background: '#F2F2F2',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <X size={14} color="#6B6B6B" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Map Focus / Route Sheet Toggle */}
      <div className="mobile-view-switch" role="group" aria-label="Mobile view mode">
        <button
          type="button"
          className="mobile-view-btn"
          aria-pressed={mobileView === 'map'}
          onClick={() => {
            setMobileView('map');
            setInvalidateNonce((n) => n + 1);
          }}
        >
          Map Focus
        </button>
        <button
          type="button"
          className="mobile-view-btn"
          aria-pressed={mobileView === 'sheet'}
          onClick={() => setMobileView('sheet')}
        >
          Route Sheet {route ? `· ₱${route.totalToll}` : ''}
        </button>
      </div>

      <GatePickerModal
        mode={pickerMode}
        selectedGateId={pickerMode === 'entry' ? entryGateId : exitGateId}
        onSelect={(id) => {
          if (pickerMode === 'entry') onChangeEntry(id);
          else if (pickerMode === 'exit') onChangeExit(id);
          setActiveSegmentIndex(null);
        }}
        onClose={() => setPickerMode(null)}
      />
    </div>
  );
}
