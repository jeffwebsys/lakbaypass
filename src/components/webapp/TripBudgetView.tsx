'use client';

import { useMemo, useState } from 'react';
import { Check, Copy, Fuel, Minus, Plus, RotateCcw, Users } from 'lucide-react';
import { EFFICIENCY_PRESETS, FUEL_PRESETS } from '@/lib/toll/presets';
import { calculateTripBudget, formatShareableBreakdown } from '@/lib/toll/budgetCalculator';
import { TOLL_COLORS } from '@/lib/toll/colors';
import { CalculatedRoute, FuelPrefs, FuelType } from '@/lib/toll/types';

interface TripBudgetViewProps {
  route: CalculatedRoute | null;
  fuelPrefs: FuelPrefs;
  onChangeFuelPrefs: (prefs: FuelPrefs) => void;
}

export function TripBudgetView({
  route,
  fuelPrefs,
  onChangeFuelPrefs,
}: TripBudgetViewProps) {
  const [isRoundTrip, setIsRoundTrip] = useState(false);
  const [manualToll, setManualToll] = useState('');
  const [manualDist, setManualDist] = useState('');
  const [copied, setCopied] = useState(false);

  const oneWayToll =
    manualToll.trim() !== '' && !Number.isNaN(Number(manualToll))
      ? Number(manualToll)
      : route?.totalToll ?? 0;

  const oneWayDist =
    manualDist.trim() !== '' && !Number.isNaN(Number(manualDist))
      ? Number(manualDist)
      : route?.totalDistanceKm ?? 0;

  const budget = useMemo(
    () =>
      calculateTripBudget({
        oneWayToll,
        oneWayDistanceKm: oneWayDist,
        isRoundTrip,
        fuelPricePerLiter: fuelPrefs.fuelPricePerLiter,
        fuelEfficiencyKmPerL: fuelPrefs.fuelEfficiencyKmPerL,
        passengers: fuelPrefs.passengers,
      }),
    [oneWayToll, oneWayDist, isRoundTrip, fuelPrefs]
  );

  const routeTitle = route
    ? `${route.entryGate.shortName} → ${route.exitGate.shortName}`
    : 'Custom Trip';

  const handleCopy = async () => {
    const text = formatShareableBreakdown(
      routeTitle,
      budget,
      route?.rfidSplit ?? { autosweep: 0, easytrip: 0, cclex: 0 },
      isRoundTrip,
      fuelPrefs.passengers
    );
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard permission errors
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="subview-container" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="ed-head">
        <h1 className="ed-title">
          Fuel &amp; <em>Ambagan.</em>
        </h1>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 310px), 1fr))',
          gap: '18px',
          alignItems: 'start',
        }}
      >
      {/* Left Column: Hero Budget Card + Ambagan Split */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0 }}>
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E2E2',
            borderRadius: '18px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              background: '#0A0A0A',
              color: '#F5F5F5',
              padding: '18px 20px',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <div>
              <div style={{ fontSize: '16px', fontWeight: 600 }}>{routeTitle}</div>
              <div className="tabular" style={{ fontSize: '12px', color: '#A3A3A3' }}>
                {budget.totalDistanceKm} km total · {isRoundTrip ? 'Round-Trip (×2)' : 'One-Way'}
              </div>
            </div>

            <div
              style={{
                display: 'inline-flex',
                background: 'rgb(255 255 255 / 0.12)',
                padding: '3px',
                borderRadius: '999px',
              }}
            >
              <button
                type="button"
                onClick={() => setIsRoundTrip(false)}
                style={{
                  border: 0,
                  borderRadius: '999px',
                  padding: '5px 12px',
                  fontSize: '12px',
                  fontWeight: 600,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  background: !isRoundTrip ? '#F5F5F5' : 'transparent',
                  color: !isRoundTrip ? '#0A0A0A' : '#A3A3A3',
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
                  padding: '5px 12px',
                  fontSize: '12px',
                  fontWeight: 600,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  background: isRoundTrip ? '#F5F5F5' : 'transparent',
                  color: isRoundTrip ? '#0A0A0A' : '#A3A3A3',
                }}
              >
                ×2 Round
              </button>
            </div>
          </div>

          <div
            className="tabular"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              padding: '16px 14px',
            }}
          >
            <div>
              <div style={{ fontSize: '11.5px', color: '#6B6B6B', fontWeight: 500 }}>Tolls</div>
              <div style={{ fontSize: '20px', fontWeight: 600, color: '#111111' }}>
                ₱{budget.tollTotal.toLocaleString()}
              </div>
              <div style={{ fontSize: '11px', color: '#6B6B6B' }}>{budget.tollSharePct}%</div>
            </div>
            <div style={{ borderLeft: '1px solid #E2E2E2', paddingLeft: '14px' }}>
              <div style={{ fontSize: '11.5px', color: '#6B6B6B', fontWeight: 500 }}>Est. Fuel</div>
              <div style={{ fontSize: '20px', fontWeight: 600, color: '#111111' }}>
                ₱{budget.fuelCost.toLocaleString()}
              </div>
              <div style={{ fontSize: '11px', color: '#6B6B6B' }}>
                {budget.fuelLiters} L ({budget.fuelSharePct}%)
              </div>
            </div>
            <div style={{ borderLeft: '1px solid #E2E2E2', paddingLeft: '14px' }}>
              <div style={{ fontSize: '11.5px', color: '#6B6B6B', fontWeight: 500 }}>Grand Total</div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: '#111111' }}>
                ₱{budget.grandTotal.toLocaleString()}
              </div>
              <div style={{ fontSize: '11px', color: '#6B6B6B' }}>{budget.totalDistanceKm} km</div>
            </div>
          </div>
        </div>

        {/* Ambagan Card */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E2E2',
            borderRadius: '18px',
            padding: '18px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14.5px', fontWeight: 600, color: '#111111' }}>
            <Users size={16} color="#111111" />
            <span>Ambagan (Split Per Person)</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                aria-label="Decrease riders"
                onClick={() =>
                  onChangeFuelPrefs({
                    ...fuelPrefs,
                    passengers: Math.max(1, fuelPrefs.passengers - 1),
                  })
                }
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '10px',
                  border: '1px solid #B8B8B8',
                  background: '#FAFAFA',
                  color: '#111111',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <Minus size={15} />
              </button>
              <span className="tabular" style={{ fontSize: '15px', fontWeight: 600, minWidth: '84px', textAlign: 'center', color: '#111111' }}>
                {fuelPrefs.passengers} {fuelPrefs.passengers === 1 ? 'person' : 'people'}
              </span>
              <button
                type="button"
                aria-label="Increase riders"
                onClick={() =>
                  onChangeFuelPrefs({
                    ...fuelPrefs,
                    passengers: Math.min(12, fuelPrefs.passengers + 1),
                  })
                }
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '10px',
                  border: '1px solid #B8B8B8',
                  background: '#FAFAFA',
                  color: '#111111',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <Plus size={15} />
              </button>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '11px', color: '#6B6B6B', fontWeight: 600 }}>Each Pays</div>
              <div className="tabular" style={{ fontSize: '36px', fontWeight: 300, color: '#111111', lineHeight: 0.95, letterSpacing: '-0.035em' }}>
                ₱{budget.costPerPerson.toLocaleString()}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            style={{
              border: 0,
              borderRadius: '999px',
              padding: '11px 16px',
              background: copied ? TOLL_COLORS.easytrip : '#0A0A0A',
              color: '#F5F5F5',
              fontSize: '13.5px',
              fontWeight: 600,
              fontFamily: 'inherit',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '7px',
            }}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'Copied Breakdown to Clipboard!' : 'Copy Trip Breakdown'}
          </button>
        </div>
      </div>

      {/* Right Column: Fuel & Efficiency + Optional Manual Override */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0 }}>
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E2E2',
            borderRadius: '18px',
            padding: '18px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14.5px', fontWeight: 600, color: '#111111' }}>
            <Fuel size={16} color="#111111" />
            <span>Fuel &amp; Vehicle Efficiency</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {(Object.keys(FUEL_PRESETS) as FuelType[]).map((ft) => {
              const active = fuelPrefs.fuelType === ft;
              return (
                <button
                  key={ft}
                  type="button"
                  onClick={() =>
                    onChangeFuelPrefs({
                      ...fuelPrefs,
                      fuelType: ft,
                      fuelPricePerLiter: FUEL_PRESETS[ft].defaultPrice,
                    })
                  }
                  style={{
                    border: active ? '1px solid #0A0A0A' : '1px solid #E2E2E2',
                    background: active ? '#0A0A0A' : '#FAFAFA',
                    color: active ? '#F5F5F5' : '#2E2E2E',
                    borderRadius: '999px',
                    padding: '6px 12px',
                    fontSize: '12px',
                    fontWeight: 600,
                    fontFamily: 'inherit',
                    cursor: 'pointer',
                  }}
                >
                  {FUEL_PRESETS[ft].label} · ₱{FUEL_PRESETS[ft].defaultPrice}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '12px', fontWeight: 600, color: '#2E2E2E', minWidth: 0 }}>
              Fuel Price (₱/L)
              <input
                type="number"
                min={1}
                step={0.5}
                value={fuelPrefs.fuelPricePerLiter}
                onChange={(e) =>
                  onChangeFuelPrefs({
                    ...fuelPrefs,
                    fuelPricePerLiter: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                style={{
                  width: '100%',
                  minWidth: 0,
                  boxSizing: 'border-box',
                  border: '1px solid #B8B8B8',
                  borderRadius: '10px',
                  padding: '8px 10px',
                  fontFamily: 'inherit',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#111111',
                }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '12px', fontWeight: 600, color: '#2E2E2E', minWidth: 0 }}>
              Efficiency (km/L)
              <input
                type="number"
                min={1}
                step={0.5}
                value={fuelPrefs.fuelEfficiencyKmPerL}
                onChange={(e) =>
                  onChangeFuelPrefs({
                    ...fuelPrefs,
                    fuelEfficiencyKmPerL: Math.max(1, Number(e.target.value) || 1),
                  })
                }
                style={{
                  width: '100%',
                  minWidth: 0,
                  boxSizing: 'border-box',
                  border: '1px solid #B8B8B8',
                  borderRadius: '10px',
                  padding: '8px 10px',
                  fontFamily: 'inherit',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#111111',
                }}
              />
            </label>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {EFFICIENCY_PRESETS.map((eff) => {
              const active = fuelPrefs.fuelEfficiencyKmPerL === eff.kmPerL;
              return (
                <button
                  key={eff.label}
                  type="button"
                  onClick={() =>
                    onChangeFuelPrefs({
                      ...fuelPrefs,
                      fuelEfficiencyKmPerL: eff.kmPerL,
                    })
                  }
                  style={{
                    border: active ? '1px solid #0A0A0A' : '1px solid #E2E2E2',
                    background: active ? '#F2F2F2' : '#FFFFFF',
                    color: active ? '#111111' : '#6B6B6B',
                    borderRadius: '999px',
                    padding: '5px 10px',
                    fontSize: '11.5px',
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

        {/* Optional Manual Override Card (Swiss Paper-2 Flat Card) */}
        <div
          className="ed-card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '13.5px', fontWeight: 600, color: '#111111' }}>
              Optional Manual Override
            </span>
            {(manualToll || manualDist) && (
              <button
                type="button"
                onClick={() => {
                  setManualToll('');
                  setManualDist('');
                }}
                style={{
                  border: 0,
                  background: 'transparent',
                  color: '#111111',
                  fontSize: '12px',
                  fontWeight: 600,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <RotateCcw size={12} />
                Reset
              </button>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11.5px', fontWeight: 600, color: '#6B6B6B', minWidth: 0 }}>
              One-Way Toll (₱)
              <input
                type="number"
                placeholder={String(route?.totalToll ?? 0)}
                value={manualToll}
                onChange={(e) => setManualToll(e.target.value)}
                style={{
                  width: '100%',
                  minWidth: 0,
                  boxSizing: 'border-box',
                  border: '1px solid #B8B8B8',
                  borderRadius: '9px',
                  padding: '7px 10px',
                  background: '#FFFFFF',
                  fontFamily: 'inherit',
                  fontSize: '13px',
                  color: '#111111',
                }}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11.5px', fontWeight: 600, color: '#6B6B6B', minWidth: 0 }}>
              Distance (km)
              <input
                type="number"
                placeholder={String(route?.totalDistanceKm ?? 0)}
                value={manualDist}
                onChange={(e) => setManualDist(e.target.value)}
                style={{
                  width: '100%',
                  minWidth: 0,
                  boxSizing: 'border-box',
                  border: '1px solid #B8B8B8',
                  borderRadius: '9px',
                  padding: '7px 10px',
                  background: '#FFFFFF',
                  fontFamily: 'inherit',
                  fontSize: '13px',
                  color: '#111111',
                }}
              />
            </label>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}
