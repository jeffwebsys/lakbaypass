'use client';

import { useEffect, useMemo, useState } from 'react';
import { Minus } from 'lucide-react';
import { EXPRESSWAY_MAP } from '@/lib/toll/expressways';
import { CalculatedRoute, TollGate } from '@/lib/toll/types';
import { LakbayMascot } from '../LakbayMascot';

interface MapMascotTweetProps {
  route: CalculatedRoute | null;
  activeSegmentIndex: number | null;
  tappedGate: TollGate | null;
  onOpenCoPilot: () => void;
}

const EXTRA_CHIRPS = [
  'Tap any of the 98 gate dots on the map to set Origin or Exit.',
  'Switch Class 1, 2, or 3 on the left rail for SUV, bus, or truck rates.',
  'Head to Budget to split round-trip tolls + fuel with your barkada.',
];

export function MapMascotTweet({
  route,
  activeSegmentIndex,
  tappedGate,
  onOpenCoPilot,
}: MapMascotTweetProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [extraIdx, setExtraIdx] = useState<number | null>(null);
  const [hopCount, setHopCount] = useState(0);

  // Reset back to the live route-aware tweet whenever route, leg, or tapped gate changes
  useEffect(() => {
    setExtraIdx(null);
  }, [route?.entryGate.id, route?.exitGate.id, route?.vehicleClass, activeSegmentIndex, tappedGate?.id]);

  const liveChirp = useMemo(() => {
    if (tappedGate) {
      const code = EXPRESSWAY_MAP[tappedGate.expresswayId]?.code ?? '';
      return `${code ? `${code} · ` : ''}${tappedGate.shortName} tapped! Set it as Origin or Exit below.`;
    }

    if (route && activeSegmentIndex !== null && route.segments[activeSegmentIndex]) {
      const seg = route.segments[activeSegmentIndex];
      const rfidLabel =
        seg.rfid === 'easytrip'
          ? 'Easytrip'
          : seg.rfid === 'cclex'
          ? 'CCLEX'
          : 'Autosweep';
      return `Zoomed to ${seg.expresswayCode} · ${seg.exitGate.shortName} — ₱${seg.fare.toLocaleString()} ${rfidLabel} (${seg.expenseSharePct}% of trip).`;
    }

    if (route) {
      const { easytrip, autosweep, cclex } = route.rfidSplit;
      const activeCount = [easytrip > 0, autosweep > 0, cclex > 0].filter(Boolean).length;
      const firstExp = route.segments[0]?.expresswayCode ?? 'your first plaza';

      if (activeCount > 1 && easytrip > 0 && autosweep > 0) {
        return `Mixed corridor! Load ₱${easytrip.toLocaleString()} Easytrip + ₱${autosweep.toLocaleString()} Autosweep before ${firstExp}.`;
      }

      const singleLabel =
        easytrip > 0 ? 'Easytrip' : cclex > 0 ? 'CCLEX' : 'Autosweep';
      const expWord = route.segments.length === 1 ? 'expressway' : 'expressways';
      return `Smooth cruise — ${singleLabel} route (₱${route.totalToll.toLocaleString()} across ${route.segments.length} ${expWord}).`;
    }

    return 'Tap any of the 98 toll plaza dots to plot your Philippine expressway route.';
  }, [tappedGate, route, activeSegmentIndex]);

  const displayedText =
    extraIdx !== null ? EXTRA_CHIRPS[extraIdx % EXTRA_CHIRPS.length] : liveChirp;

  const handleMascotTap = () => {
    setHopCount((c) => c + 1);
    if (collapsed) {
      setCollapsed(false);
      return;
    }
    setExtraIdx((prev) => (prev === null ? 0 : (prev + 1) % (EXTRA_CHIRPS.length + 1) === EXTRA_CHIRPS.length ? null : (prev + 1) % EXTRA_CHIRPS.length));
  };

  if (collapsed) {
    return (
      <div className="map-tweet-wrap" data-raised={tappedGate ? 'true' : 'false'}>
        <button
          type="button"
          className="map-tweet-collapsed"
          aria-label="Show Lakbay Tweet co-pilot tip"
          onClick={handleMascotTap}
        >
          <LakbayMascot pose="awake" size={34} />
          <span>Lakbay Tweet</span>
        </button>
      </div>
    );
  }

  return (
    <div
      className="map-tweet-wrap"
      data-raised={tappedGate ? 'true' : 'false'}
      aria-live="polite"
    >
      <button
        type="button"
        className="map-tweet-mascot-btn"
        aria-label="Tap Lakbay mascot for another tip"
        onClick={handleMascotTap}
      >
        <span key={hopCount} className={hopCount > 0 ? 'mascot-hop-wrap' : ''}>
          <LakbayMascot
            pose={tappedGate ? 'pointing' : activeSegmentIndex !== null ? 'cruising' : 'awake'}
            size={60}
          />
        </span>
      </button>

      <div className="map-tweet-bubble">
        <div className="map-tweet-head">
          <span className="map-tweet-tag">
            <span className="map-tweet-dot" aria-hidden="true" />
            Lakbay Tweet
          </span>
          <div className="map-tweet-actions">
            <button
              type="button"
              className="map-tweet-guide"
              onClick={onOpenCoPilot}
            >
              Guide →
            </button>
            <button
              type="button"
              className="map-tweet-close"
              aria-label="Minimize Lakbay Tweet"
              onClick={() => setCollapsed(true)}
            >
              <Minus size={12} />
            </button>
          </div>
        </div>
        <p className="map-tweet-text">{displayedText}</p>
      </div>
    </div>
  );
}
