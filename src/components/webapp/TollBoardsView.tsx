'use client';

import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { EXPRESSWAYS, EXPRESSWAY_MAP } from '@/lib/toll/expressways';
import { getExpresswayMatrixTable } from '@/lib/toll/tollMatrices';
import { getRfidMeta } from '@/lib/toll/colors';

interface TollBoardsViewProps {
  onSelectRouteOnMap: (entryGateId: string, exitGateId: string) => void;
}

export function TollBoardsView({ onSelectRouteOnMap }: TollBoardsViewProps) {
  const [expId, setExpId] = useState<string>('nlex');
  const [originId, setOriginId] = useState<string>('nlex_balintawak');
  const [search, setSearch] = useState<string>('');

  const exp = EXPRESSWAY_MAP[expId] ?? EXPRESSWAYS[0];
  const meta = getRfidMeta(exp.rfid);

  const rows = useMemo(() => {
    const all = getExpresswayMatrixTable(exp.id, originId);
    const q = search.trim().toLowerCase();
    if (!q) return all;
    return all.filter((r) => r.exitGateName.toLowerCase().includes(q));
  }, [exp.id, originId, search]);

  const handleChangeExp = (nextId: string) => {
    const target = EXPRESSWAY_MAP[nextId];
    if (!target) return;
    setExpId(nextId);
    setOriginId(target.gates[0].id);
    setSearch('');
  };

  return (
    <div className="subview-container" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="ed-head">
        <h1 className="ed-title">
          2026 TRB <em>Toll Boards.</em>
        </h1>
      </div>

      {/* Expressway Pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {EXPRESSWAYS.map((item) => {
          const active = item.id === exp.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleChangeExp(item.id)}
              style={{
                border: active ? `1px solid ${item.color}` : '1px solid #E2E2E2',
                background: active ? item.color : '#FFFFFF',
                color: active ? '#FFFFFF' : '#2E2E2E',
                borderRadius: '999px',
                padding: '6px 13px',
                fontSize: '12.5px',
                fontWeight: 600,
                fontFamily: 'inherit',
                cursor: 'pointer',
              }}
            >
              {item.code}
            </button>
          );
        })}
      </div>

      {/* Obsidian Expressway Summary Card */}
      <div
        style={{
          background: '#0A0A0A',
          color: '#F5F5F5',
          borderRadius: '18px',
          padding: '20px 22px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '14px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                padding: '3px 9px',
                borderRadius: '999px',
                background: meta.soft,
                color: meta.main,
              }}
            >
              {meta.label}
            </span>
            <span style={{ fontSize: '12px', color: '#A3A3A3', fontWeight: 500 }}>
              {exp.lastVerified}
            </span>
          </div>
          <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 600, letterSpacing: '-0.02em' }}>
            {exp.name}
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#A3A3A3', maxWidth: '64ch' }}>
            {exp.notes}
          </p>
        </div>

        <div style={{ fontSize: '12px', color: '#A3A3A3', fontWeight: 500 }}>
          {exp.operator}
        </div>
      </div>

      {/* Origin Selector & Exit Filter (flat Paper-2 surface) */}
      <div
        className="ed-card"
        style={{
          padding: '14px 18px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <label style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600, color: '#111111', maxWidth: '100%' }}>
          Origin Plaza:
          <select
            value={originId}
            onChange={(e) => setOriginId(e.target.value)}
            style={{
              border: '1px solid #E2E2E2',
              borderRadius: '10px',
              padding: '7px 10px',
              fontFamily: 'inherit',
              fontSize: '13px',
              background: '#FFFFFF',
              color: '#111111',
              maxWidth: '100%',
            }}
          >
            {exp.gates.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} (KM {g.kmMarker})
              </option>
            ))}
          </select>
        </label>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            border: '1px solid #E2E2E2',
            borderRadius: '10px',
            padding: '0 10px',
            height: '36px',
            background: '#FFFFFF',
            flex: '1 1 200px',
            minWidth: 0,
            maxWidth: '100%',
          }}
        >
          <Search size={14} color="#6B6B6B" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter exit plaza…"
            style={{
              border: 0,
              outline: 'none',
              background: 'transparent',
              fontFamily: 'inherit',
              fontSize: '13px',
              color: '#111111',
              width: '100%',
            }}
          />
        </div>
      </div>

      {/* Matrix Table */}
      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid #E2E2E2',
          borderRadius: '16px',
          overflowX: 'auto',
        }}
      >
        <table className="tabular boards-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
          <thead>
            <tr style={{ background: '#F2F2F2', color: '#2E2E2E', textAlign: 'left' }}>
              <th style={{ padding: '12px 16px', fontWeight: 600 }}>Exit Toll Plaza</th>
              <th className="boards-col-km boards-num" style={{ padding: '12px 12px', fontWeight: 600, textAlign: 'right' }}>KM</th>
              <th className="boards-num" style={{ padding: '12px 12px', fontWeight: 600, textAlign: 'right' }}>Class 1</th>
              <th className="boards-num" style={{ padding: '12px 12px', fontWeight: 600, textAlign: 'right' }}>Class 2</th>
              <th className="boards-num" style={{ padding: '12px 12px', fontWeight: 600, textAlign: 'right' }}>Class 3</th>
              <th className="boards-action" style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>Map</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.exitGateId} style={{ borderTop: '1px solid #E2E2E2' }}>
                <td style={{ padding: '11px 16px', fontWeight: 600, color: '#111111' }}>
                  {row.exitGateName}
                </td>
                <td className="boards-col-km boards-num" style={{ padding: '11px 12px', textAlign: 'right', color: '#6B6B6B' }}>
                  {row.kmMarker}
                </td>
                <td className="boards-num" style={{ padding: '11px 12px', textAlign: 'right', fontWeight: 700, color: '#111111' }}>
                  ₱{row.fares[0].toLocaleString()}
                </td>
                <td className="boards-num" style={{ padding: '11px 12px', textAlign: 'right', color: '#2E2E2E' }}>
                  ₱{row.fares[1].toLocaleString()}
                </td>
                <td className="boards-num" style={{ padding: '11px 12px', textAlign: 'right', color: '#2E2E2E' }}>
                  ₱{row.fares[2].toLocaleString()}
                </td>
                <td className="boards-action" style={{ padding: '11px 16px', textAlign: 'right' }}>
                  <button
                    type="button"
                    className="boards-route-btn"
                    onClick={() => onSelectRouteOnMap(originId, row.exitGateId)}
                    style={{
                      border: '1px solid #B8B8B8',
                      background: '#FAFAFA',
                      color: '#111111',
                      borderRadius: '999px',
                      padding: '4px 10px',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    Route
                    <ArrowRight size={12} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
