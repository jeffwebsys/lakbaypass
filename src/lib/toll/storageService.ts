import { FuelPrefs, SavedRoute, TripHistoryItem } from './types';

const FAVORITES_KEY = 'lakbaypass_favorites_v1';
const HISTORY_KEY = 'lakbaypass_history_v1';
const FUEL_PREFS_KEY = 'lakbaypass_fuel_prefs_v1';

export const DEFAULT_FUEL_PREFS: FuelPrefs = {
  fuelType: 'unleaded',
  fuelPricePerLiter: 62,
  fuelEfficiencyKmPerL: 11,
  passengers: 4,
};

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadFavorites(): SavedRoute[] {
  if (!canUseStorage()) return [];
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavorites(items: SavedRoute[]): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadHistory(): TripHistoryItem[] {
  if (!canUseStorage()) return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function logTripHistory(item: TripHistoryItem): TripHistoryItem[] {
  const existing = loadHistory();
  const top = existing[0];
  if (
    top &&
    top.entryGateId === item.entryGateId &&
    top.exitGateId === item.exitGateId &&
    top.vehicleClass === item.vehicleClass
  ) {
    return existing;
  }
  const updated = [item, ...existing].slice(0, 25);
  if (canUseStorage()) {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  }
  return updated;
}

export function clearHistory(): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore
  }
}

export function loadFuelPrefs(): FuelPrefs {
  if (!canUseStorage()) return DEFAULT_FUEL_PREFS;
  try {
    const raw = window.localStorage.getItem(FUEL_PREFS_KEY);
    if (!raw) return DEFAULT_FUEL_PREFS;
    return { ...DEFAULT_FUEL_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_FUEL_PREFS;
  }
}

export function saveFuelPrefs(prefs: FuelPrefs): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(FUEL_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore
  }
}
