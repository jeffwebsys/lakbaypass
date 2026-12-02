'use client';

import { useMemo } from 'react';
import { CalculatedRoute } from '@/lib/toll/types';
import { getRfidMeta } from '@/lib/toll/colors';

interface CorridorMapSvgProps {
  route: CalculatedRoute;
  selectedSegmentIdx: number;
  onSelectSegment: (idx: number) => void;
}

export function CorridorMapSvg({
  route,
  selectedSegmentIdx,
  onSelectSegment,
}: CorridorMapSvgProps) {
  const projection = useMemo(() => {
    const allGates = route.segments.flatMap((s) => s.intermediateGates);
    const lats = allGates.map((g) => g.lat);
    const lngs = allGates.map((g) => g.lng);

    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    const latSpan = Math.max(0.04, maxLat - minLat);
    const lngSpan = Math.max(0.04, maxLng - minLng);

    const padX = 74;
    const padY = 48;
    const width = 520;
    const height = 360;
    const drawW = width - padX * 2;
    const drawH = height - padY * 2;

    const scale = Math.min(drawW / lngSpan, drawH / latSpan);
    const offsetX = padX + (drawW - lngSpan * scale) / 2;
    const offsetY = padY + (drawH - latSpan * scale) / 2;

    const project = (lat: number, lng: number) => ({
      x: offsetX + (lng - minLng) * scale,
      y: offsetY + (maxLat - lat) * scale,
    });

    const segmentPaths = route.segments.map((seg) => {
      const pts = seg.intermediateGates.map((g) => project(g.lat, g.lng));
      const d = pts
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' ');
      const mid = pts[Math.floor(pts.length / 2)] ?? pts[0];
      return { seg, pts, d, mid };
    });

    const pointerCoords = route.pointers.map((ptr, idx) => {
      const p = project(ptr.gate.lat, ptr.gate.lng);
      // Alternate label side cleanly so stacked interchanges don't collide
      const side = idx % 2 === 0 ? 1 : -1;
      return { ptr, ...p, side };
    });

    return { width, height, segmentPaths, pointerCoords };
  }, [route]);

  return (
    <svg
      viewBox={`0 0 ${projection.width} ${projection.height}`}
      role="img"
      aria-label={`Expressway route map from ${route.entryGate.shortName} to ${route.exitGate.shortName}`}
      style={{
        width: '100%',
        height: '100%',
        minHeight: '280px',
        display: 'block',
        background: '#FAFAFA',
      }}
    >
      <defs>
        <pattern id="lp-grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path
            d="M 32 0 L 0 0 0 32"
            fill="none"
            stroke="#EBEBEB"
            strokeWidth="1"
          />
        </pattern>
      </defs>

      <rect width={projection.width} height={projection.height} fill="url(#lp-grid)" />

      {/* Subtle highway corridor halo & color-coded RFID polylines */}
      {projection.segmentPaths.map(({ seg, d }, idx) => {
        const isSelected = idx === selectedSegmentIdx;
        return (
          <g
            key={seg.expresswayId}
            onClick={() => onSelectSegment(idx)}
            style={{ cursor: 'pointer' }}
          >
            <path
              d={d}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={isSelected ? 10 : 8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={d}
              fill="none"
              stroke={seg.color}
              strokeWidth={isSelected ? 5.5 : 4}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={isSelected ? 1 : 0.72}
            />
          </g>
        );
      })}

      {/* Intermediate toll gate dots */}
      {projection.segmentPaths.map(({ seg, pts }) =>
        pts.slice(1, -1).map((pt, i) => (
          <circle
            key={`${seg.expresswayId}-dot-${i}`}
            cx={pt.x}
            cy={pt.y}
            r={2.8}
            fill="#FFFFFF"
            stroke={seg.color}
            strokeWidth={1.6}
          />
        ))
      )}

      {/* Interactive ₱ Expense Pointers */}
      {projection.pointerCoords.map(({ ptr, x, y, side }, idx) => {
        const meta = getRfidMeta(ptr.rfid);
        const isEntry = ptr.role === 'entry';
        const isExit = ptr.role === 'exit';
        const segIdx = Math.max(0, idx - 1);
        const isActive = !isEntry && segIdx === selectedSegmentIdx;

        const pillW = isEntry ? 114 : 136;
        const pillH = isEntry ? 24 : 30;
        const clampedX = Math.max(8, Math.min(projection.width - pillW - 8, x + (side > 0 ? 12 : -pillW - 12)));
        const clampedY = Math.max(8, Math.min(projection.height - pillH - 8, y - pillH / 2));

        return (
          <g
            key={ptr.id}
            onClick={() => {
              if (!isEntry) onSelectSegment(segIdx);
            }}
            style={{ cursor: isEntry ? 'default' : 'pointer' }}
          >
            <line
              x1={x}
              y1={y}
              x2={side > 0 ? clampedX : clampedX + pillW}
              y2={clampedY + pillH / 2}
              stroke={isActive ? '#0A0A0A' : '#B8B8B8'}
              strokeWidth={1.2}
              strokeDasharray="2 2"
            />

            <circle
              cx={x}
              cy={y}
              r={isEntry || isExit ? 7 : 5.5}
              fill={isEntry ? '#0A0A0A' : meta.main}
              stroke="#FFFFFF"
              strokeWidth={2.2}
            />

            <g transform={`translate(${clampedX}, ${clampedY})`}>
              <rect
                width={pillW}
                height={pillH}
                rx={8}
                fill={isActive ? '#0A0A0A' : '#FFFFFF'}
                stroke={isActive ? '#0A0A0A' : '#E2E2E2'}
                strokeWidth={1}
              />
              <text
                x={8}
                y={isEntry ? 15.5 : 13}
                fontSize="9.5"
                fontWeight="700"
                fill={isActive ? '#F5F5F5' : '#111111'}
                fontFamily="var(--font-jakarta), sans-serif"
              >
                {isEntry ? `START · ${ptr.gate.shortName}` : ptr.gate.shortName}
              </text>
              {!isEntry && (
                <text
                  x={8}
                  y={24}
                  fontSize="9.5"
                  fontWeight="700"
                  fill={isActive ? '#A3A3A3' : meta.main}
                  fontFamily="var(--font-jakarta), sans-serif"
                >
                  {isExit
                    ? `Total ₱${ptr.cumulativeFare.toLocaleString()}`
                    : `${ptr.expresswayCode} ₱${ptr.segmentFare} (${ptr.expenseSharePct}%)`}
                </text>
              )}
            </g>
          </g>
        );
      })}
    </svg>
  );
}
