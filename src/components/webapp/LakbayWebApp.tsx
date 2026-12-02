'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Bookmark, Calculator, Coffee, Map as MapIcon, Table2 } from 'lucide-react';
import { GATE_MAP } from '@/lib/toll/expressways';
import { calculateTollRoute } from '@/lib/toll/routeEngine';
import { fetchRouteGeometry } from '@/lib/toll/osrmService';
import {
  clearHistory,
  DEFAULT_FUEL_PREFS,
  loadFavorites,
  loadFuelPrefs,
  loadHistory,
  logTripHistory,
  saveFavorites,
  saveFuelPrefs,
} from '@/lib/toll/storageService';
import {
  FuelPrefs,
  SavedRoute,
  SegmentGeometry,
  TripHistoryItem,
  VehicleClass,
} from '@/lib/toll/types';
import { BUY_ME_A_COFFEE_URL } from '@/lib/siteConfig';
import { MapFareWorkspace } from './MapFareWorkspace';
import { TollBoardsView } from './TollBoardsView';
import { TripBudgetView } from './TripBudgetView';
import { SavedTripsView } from './SavedTripsView';
import { CoPilotDrawer } from './CoPilotDrawer';
import { LakbayMascot } from '../LakbayMascot';
import { LakbayWordmark } from '../SiteHeader';

type WebAppTab = 'map' | 'boards' | 'budget' | 'trips';

const VALID_TABS = new Set<WebAppTab>(['map', 'boards', 'budget', 'trips']);

export function LakbayWebApp() {
  const searchParams = useSearchParams();

  const initialTab = (() => {
    const raw = searchParams.get('tab');
    return raw && VALID_TABS.has(raw as WebAppTab) ? (raw as WebAppTab) : 'map';
  })();

  const initialEntry = (() => {
    const from = searchParams.get('from');
    return from && GATE_MAP[from] ? from : 'nlex_balintawak';
  })();

  const initialExit = (() => {
    const to = searchParams.get('to');
    return to && GATE_MAP[to] ? to : 'tplex_rosario';
  })();

  const initialClass = (() => {
    const cls = Number(searchParams.get('class'));
    return cls === 2 || cls === 3 ? (cls as VehicleClass) : 1;
  })();

  const [activeTab, setActiveTab] = useState<WebAppTab>(initialTab);
  const [entryGateId, setEntryGateId] = useState<string>(initialEntry);
  const [exitGateId, setExitGateId] = useState<string>(initialExit);
  const [vehicleClass, setVehicleClass] = useState<VehicleClass>(initialClass);
  const [geometries, setGeometries] = useState<SegmentGeometry[]>([]);
  const [favorites, setFavorites] = useState<SavedRoute[]>([]);
  const [history, setHistory] = useState<TripHistoryItem[]>([]);
  const [fuelPrefs, setFuelPrefs] = useState<FuelPrefs>(DEFAULT_FUEL_PREFS);
  const [copilotOpen, setCopilotOpen] = useState(false);

  // Hydrate localStorage after mount
  useEffect(() => {
    setFavorites(loadFavorites());
    setHistory(loadHistory());
    setFuelPrefs(loadFuelPrefs());
  }, []);

  const route = useMemo(
    () => calculateTollRoute(entryGateId, exitGateId, vehicleClass),
    [entryGateId, exitGateId, vehicleClass]
  );

  // Fetch OSRM highway geometry + instant fallback coordinates
  useEffect(() => {
    if (!route) {
      setGeometries([]);
      return;
    }

    let cancelled = false;
    const instantFallback: SegmentGeometry[] = route.segments.map((seg) => ({
      expresswayId: seg.expresswayId,
      color: seg.color,
      rfid: seg.rfid,
      coordinates: seg.intermediateGates.map((g) => [g.lat, g.lng]),
      distanceKm: seg.distanceKm,
      durationMin: Math.max(3, Math.round((seg.distanceKm / 75) * 60)),
      isFallback: true,
    }));
    setGeometries(instantFallback);

    fetchRouteGeometry(route.segments).then((resolved) => {
      if (!cancelled) {
        setGeometries(resolved);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [route]);

  // Log trip history on valid route calculation
  useEffect(() => {
    if (!route) return;
    const updated = logTripHistory({
      id: `${route.entryGate.id}_${route.exitGate.id}_${route.vehicleClass}_${Date.now()}`,
      title: `${route.entryGate.shortName} → ${route.exitGate.shortName}`,
      entryGateId: route.entryGate.id,
      exitGateId: route.exitGate.id,
      vehicleClass: route.vehicleClass,
      totalToll: route.totalToll,
      distanceKm: route.totalDistanceKm,
      timestamp: new Date().toISOString(),
    });
    setHistory(updated);
  }, [route]);

  const isFavorite = useMemo(
    () =>
      favorites.some(
        (f) =>
          f.entryGateId === entryGateId &&
          f.exitGateId === exitGateId &&
          f.vehicleClass === vehicleClass
      ),
    [favorites, entryGateId, exitGateId, vehicleClass]
  );

  const handleToggleFavorite = () => {
    if (!route) return;
    if (isFavorite) {
      const next = favorites.filter(
        (f) =>
          !(
            f.entryGateId === entryGateId &&
            f.exitGateId === exitGateId &&
            f.vehicleClass === vehicleClass
          )
      );
      setFavorites(next);
      saveFavorites(next);
    } else {
      const next: SavedRoute[] = [
        {
          id: `${entryGateId}_${exitGateId}_${vehicleClass}_${Date.now()}`,
          title: `${route.entryGate.shortName} → ${route.exitGate.shortName}`,
          entryGateId,
          exitGateId,
          vehicleClass,
          createdAt: new Date().toISOString(),
        },
        ...favorites,
      ];
      setFavorites(next);
      saveFavorites(next);
    }
  };

  const handleChangeFuelPrefs = (next: FuelPrefs) => {
    setFuelPrefs(next);
    saveFuelPrefs(next);
  };

  const tabs: { id: WebAppTab; label: string; icon: typeof MapIcon }[] = [
    { id: 'map', label: 'Map & Fare', icon: MapIcon },
    { id: 'boards', label: 'Toll Boards', icon: Table2 },
    { id: 'budget', label: 'Budget', icon: Calculator },
    { id: 'trips', label: 'Saved', icon: Bookmark },
  ];

  return (
    <div className="webapp-shell">
      <header className="webapp-header">
        <div className="wrap header-inner webapp-header-inner">
          <Link href="/" className="webapp-brand" aria-label="Back to LakbayPass home">
            <LakbayWordmark size="md" />
          </Link>

          <nav className="webapp-tabs" role="tablist" aria-label="LakbayPass Web App sections">
            {tabs.map((t) => {
              const Icon = t.icon;
              const selected = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className="webapp-tab"
                  onClick={() => setActiveTab(t.id)}
                >
                  <Icon size={14} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="webapp-right">
            <a
              href={BUY_ME_A_COFFEE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="bmc-pill"
            >
              <Coffee size={14} />
              <span className="bmc-pill-label">Buy Me a Coffee</span>
            </a>

            <button
              type="button"
              className="mascot-btn"
              aria-label="Open Lakbay Co-Pilot Guide"
              onClick={() => setCopilotOpen(true)}
            >
              <LakbayMascot pose="mini" size={30} />
              <span className="mascot-dot" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {activeTab === 'map' && (
          <MapFareWorkspace
            entryGateId={entryGateId}
            exitGateId={exitGateId}
            vehicleClass={vehicleClass}
            route={route}
            geometries={geometries}
            isFavorite={isFavorite}
            onChangeEntry={setEntryGateId}
            onChangeExit={setExitGateId}
            onSwapGates={() => {
              setEntryGateId(exitGateId);
              setExitGateId(entryGateId);
            }}
            onChangeVehicleClass={setVehicleClass}
            onToggleFavorite={handleToggleFavorite}
            onOpenBudget={() => setActiveTab('budget')}
            onOpenCoPilot={() => setCopilotOpen(true)}
          />
        )}

        {activeTab === 'boards' && (
          <TollBoardsView
            onSelectRouteOnMap={(fromId, toId) => {
              setEntryGateId(fromId);
              setExitGateId(toId);
              setActiveTab('map');
            }}
          />
        )}

        {activeTab === 'budget' && (
          <TripBudgetView
            route={route}
            fuelPrefs={fuelPrefs}
            onChangeFuelPrefs={handleChangeFuelPrefs}
          />
        )}

        {activeTab === 'trips' && (
          <SavedTripsView
            favorites={favorites}
            history={history}
            onLoadRoute={(fromId, toId, cls) => {
              setEntryGateId(fromId);
              setExitGateId(toId);
              setVehicleClass(cls);
              setActiveTab('map');
            }}
            onRemoveFavorite={(id) => {
              const next = favorites.filter((f) => f.id !== id);
              setFavorites(next);
              saveFavorites(next);
            }}
            onClearHistory={() => {
              clearHistory();
              setHistory([]);
            }}
          />
        )}
      </main>

      {/* Mobile Bottom App Navigation */}
      <nav className="webapp-bottom-nav" role="tablist" aria-label="Mobile sections">
        {tabs.map((t) => {
          const Icon = t.icon;
          const selected = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={selected}
              className="webapp-bottom-btn"
              onClick={() => setActiveTab(t.id)}
            >
              <Icon size={17} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>

      <CoPilotDrawer open={copilotOpen} onClose={() => setCopilotOpen(false)} />
    </div>
  );
}
