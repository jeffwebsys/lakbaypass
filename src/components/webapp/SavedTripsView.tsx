'use client';

import { useState } from 'react';
import { Bookmark, Clock, Trash2 } from 'lucide-react';
import { calculateTollRoute } from '@/lib/toll/routeEngine';
import { getRfidMeta } from '@/lib/toll/colors';
import { SavedRoute, TripHistoryItem, VehicleClass } from '@/lib/toll/types';
import { LakbayMascot } from '../LakbayMascot';

interface SavedTripsViewProps {
  favorites: SavedRoute[];
  history: TripHistoryItem[];
  onLoadRoute: (entryGateId: string, exitGateId: string, vehicleClass: VehicleClass) => void;
  onRemoveFavorite: (id: string) => void;
  onClearHistory: () => void;
}

export function SavedTripsView({
  favorites,
  history,
  onLoadRoute,
  onRemoveFavorite,
  onClearHistory,
}: SavedTripsViewProps) {
  const [subTab, setSubTab] = useState<'favorites' | 'history'>('favorites');

  return (
    <div className="subview-container" style={{ maxWidth: '860px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="ed-head">
        <h1 className="ed-title">
          Saved &amp; <em>History.</em>
        </h1>
      </div>

      <div
        style={{
          display: 'inline-flex',
          background: '#F2F2F2',
          padding: '4px',
          borderRadius: '999px',
          alignSelf: 'flex-start',
          gap: '4px',
        }}
      >
        <button
          type="button"
          onClick={() => setSubTab('favorites')}
          style={{
            border: 0,
            borderRadius: '999px',
            padding: '7px 14px',
            fontSize: '13px',
            fontWeight: 600,
            fontFamily: 'inherit',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: subTab === 'favorites' ? '#0A0A0A' : 'transparent',
            color: subTab === 'favorites' ? '#F5F5F5' : '#6B6B6B',
          }}
        >
          <Bookmark size={14} />
          Saved ({favorites.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('history')}
          style={{
            border: 0,
            borderRadius: '999px',
            padding: '7px 14px',
            fontSize: '13px',
            fontWeight: 600,
            fontFamily: 'inherit',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: subTab === 'history' ? '#0A0A0A' : 'transparent',
            color: subTab === 'history' ? '#F5F5F5' : '#6B6B6B',
          }}
        >
          <Clock size={14} />
          History ({history.length})
        </button>
      </div>

      {subTab === 'favorites' ? (
        favorites.length === 0 ? (
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E2E2',
              borderRadius: '18px',
              padding: '40px 24px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <LakbayMascot pose="coasting" size={92} label="Lakbay resting" />
            <div style={{ fontSize: '17px', fontWeight: 600, color: '#111111' }}>
              No Saved Routes Yet
            </div>
            <p style={{ margin: 0, maxWidth: '42ch', fontSize: '13.5px', color: '#6B6B6B' }}>
              Tap the star icon in the corridor bar on Map &amp; Fare to pin frequent expressway
              commutes or weekend road trips.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {favorites.map((fav) => {
              const live = calculateTollRoute(fav.entryGateId, fav.exitGateId, fav.vehicleClass);
              const meta = getRfidMeta(live?.segments[0]?.rfid ?? 'autosweep');
              return (
                <div
                  key={fav.id}
                  style={{
                    background: '#FFFFFF',
                    border: '1px solid #E2E2E2',
                    borderRadius: '14px',
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onLoadRoute(fav.entryGateId, fav.exitGateId, fav.vehicleClass)}
                    style={{
                      flex: 1,
                      textAlign: 'left',
                      border: 0,
                      background: 'transparent',
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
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
                        Class {fav.vehicleClass}
                      </span>
                      <span className="tabular" style={{ fontSize: '12px', color: '#6B6B6B' }}>
                        {live ? `${live.totalDistanceKm} km` : 'Saved route'}
                      </span>
                    </div>
                    <div style={{ fontSize: '15px', fontWeight: 600, color: '#111111' }}>
                      {fav.title}
                    </div>
                  </button>

                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                    {live && (
                      <span className="tabular" style={{ fontSize: '16px', fontWeight: 700, color: '#111111' }}>
                        ₱{live.totalToll.toLocaleString()}
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={`Remove ${fav.title}`}
                      onClick={() => onRemoveFavorite(fav.id)}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '999px',
                        border: '1px solid #FECACA',
                        background: '#FEF2F2',
                        color: '#B42318',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : history.length === 0 ? (
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E2E2',
            borderRadius: '18px',
            padding: '40px 24px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <LakbayMascot pose="coasting" size={92} label="Lakbay resting" />
          <div style={{ fontSize: '17px', fontWeight: 600, color: '#111111' }}>
            No Recent Trips Logged
          </div>
          <p style={{ margin: 0, maxWidth: '42ch', fontSize: '13.5px', color: '#6B6B6B' }}>
            Routes you calculate on Map &amp; Fare appear here automatically for one-tap reload.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={onClearHistory}
              style={{
                border: '1px solid #FECACA',
                background: '#FEF2F2',
                color: '#B42318',
                borderRadius: '999px',
                padding: '6px 12px',
                fontSize: '12px',
                fontWeight: 600,
                fontFamily: 'inherit',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <Trash2 size={13} />
              Clear History
            </button>
          </div>
          {history.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onLoadRoute(item.entryGateId, item.exitGateId, item.vehicleClass)}
              style={{
                textAlign: 'left',
                fontFamily: 'inherit',
                background: '#FFFFFF',
                border: '1px solid #E2E2E2',
                borderRadius: '14px',
                padding: '12px 16px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
              }}
            >
              <div>
                <div style={{ fontSize: '14.5px', fontWeight: 600, color: '#111111' }}>
                  {item.title}
                </div>
                <div className="tabular" style={{ fontSize: '12px', color: '#6B6B6B' }}>
                  Class {item.vehicleClass} · {item.distanceKm} km
                </div>
              </div>
              <span className="tabular" style={{ fontSize: '16px', fontWeight: 700, color: '#111111' }}>
                ₱{item.totalToll.toLocaleString()}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
