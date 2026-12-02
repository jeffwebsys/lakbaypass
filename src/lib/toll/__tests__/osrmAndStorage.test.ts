import { afterEach, describe, expect, it, vi } from 'vitest';
import { calculateTollRoute } from '../routeEngine';
import { fetchRouteGeometry } from '../osrmService';
import { DEFAULT_FUEL_PREFS, loadFavorites, loadFuelPrefs, loadHistory } from '../storageService';

describe('OSRM & Storage Services', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('falls back cleanly to ordered gate coordinates when OSRM is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));

    const route = calculateTollRoute('slex_alabang', 'calax_silang_aguinaldo', 1);
    expect(route).not.toBeNull();

    const geometries = await fetchRouteGeometry(route!.segments);
    expect(geometries.length).toBe(route!.segments.length);
    for (const seg of geometries) {
      expect(seg.isFallback).toBe(true);
      expect(seg.coordinates.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('returns SSR-safe defaults from storageService when window is undefined', () => {
    expect(loadFavorites()).toEqual([]);
    expect(loadHistory()).toEqual([]);
    expect(loadFuelPrefs()).toEqual(DEFAULT_FUEL_PREFS);
  });
});
