'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { EXPRESSWAYS } from '@/lib/toll/expressways';
import { getRfidMeta } from '@/lib/toll/colors';

interface GatePickerModalProps {
  mode: 'entry' | 'exit' | null;
  selectedGateId: string;
  onSelect: (gateId: string) => void;
  onClose: () => void;
}

export function GatePickerModal({
  mode,
  selectedGateId,
  onSelect,
  onClose,
}: GatePickerModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!mode) {
      setQuery('');
      return;
    }
    const t = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [mode, onClose]);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXPRESSWAYS.map((exp) => {
      const gates = exp.gates.filter((g) => {
        if (!q) return true;
        return (
          g.name.toLowerCase().includes(q) ||
          g.shortName.toLowerCase().includes(q) ||
          (g.province ?? '').toLowerCase().includes(q) ||
          exp.code.toLowerCase().includes(q) ||
          exp.name.toLowerCase().includes(q)
        );
      });
      return { exp, gates };
    }).filter((group) => group.gates.length > 0);
  }, [query]);

  if (!mode) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'entry' ? 'Select Origin Toll Gate' : 'Select Exit Toll Gate'}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        background: 'rgb(10 10 10 / 0.45)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '520px',
          maxHeight: '82vh',
          background: '#FFFFFF',
          borderRadius: '18px',
          border: '1px solid #E2E2E2',
          boxShadow: '0 24px 48px rgb(0 0 0 / 0.2)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '14px 16px',
            borderBottom: '1px solid #E2E2E2',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '15px', fontWeight: 700, color: '#111111' }}>
              {mode === 'entry' ? 'Select Origin Plaza' : 'Select Exit Plaza'}
            </div>
            <div style={{ fontSize: '12px', color: '#6B6B6B' }}>
              Search across all {EXPRESSWAYS.length} Philippine expressways
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close gate picker"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '999px',
              border: '1px solid #E2E2E2',
              background: '#FAFAFA',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#111111',
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: '12px 16px', borderBottom: '1px solid #E2E2E2', background: '#FAFAFA' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: '#FFFFFF',
              border: '1px solid #B8B8B8',
              borderRadius: '11px',
              padding: '0 12px',
              height: '40px',
            }}
          >
            <Search size={15} color="#6B6B6B" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search gate, province, or expressway (e.g. Rosario, Calamba, NLEX)..."
              style={{
                border: 0,
                outline: 'none',
                width: '100%',
                fontFamily: 'inherit',
                fontSize: '13.5px',
                color: '#111111',
                background: 'transparent',
              }}
            />
          </div>
        </div>

        <div style={{ overflowY: 'auto', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredGroups.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 12px', color: '#6B6B6B', fontSize: '13.5px' }}>
              No toll plazas matched “{query}”.
            </div>
          ) : (
            filteredGroups.map(({ exp, gates }) => {
              const meta = getRfidMeta(exp.rfid);
              return (
                <div key={exp.id}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '6px',
                      paddingInline: '2px',
                    }}
                  >
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#111111' }}>
                      {exp.code} · {exp.name}
                    </span>
                    <span
                      style={{
                        fontSize: '10.5px',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '999px',
                        background: meta.soft,
                        color: meta.main,
                      }}
                    >
                      {meta.label}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {gates.map((g) => {
                      const active = g.id === selectedGateId;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => {
                            onSelect(g.id);
                            onClose();
                          }}
                          style={{
                            textAlign: 'left',
                            fontFamily: 'inherit',
                            border: active ? '1.5px solid #0A0A0A' : '1px solid #E2E2E2',
                            background: active ? '#F2F2F2' : '#FFFFFF',
                            borderRadius: '10px',
                            padding: '9px 12px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '8px',
                            cursor: 'pointer',
                          }}
                        >
                          <div>
                            <div style={{ fontSize: '13px', fontWeight: 600, color: '#111111' }}>
                              {g.name}
                            </div>
                            <div style={{ fontSize: '11px', color: '#6B6B6B' }}>
                              {g.province ?? exp.code}
                              {g.isOpenSystem ? ' · Open System' : ''}
                              {g.isInterchange ? ' · Interchange' : ''}
                            </div>
                          </div>
                          <span className="tabular" style={{ fontSize: '11.5px', fontWeight: 600, color: '#6B6B6B' }}>
                            KM {g.kmMarker}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
