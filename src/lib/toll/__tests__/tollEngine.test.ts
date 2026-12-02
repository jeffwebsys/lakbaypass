import { describe, expect, it } from 'vitest';
import { EXPRESSWAYS } from '../expressways';
import { calculateTollRoute } from '../routeEngine';
import { calculateTripBudget } from '../budgetCalculator';
import { TRIP_PRESETS } from '../presets';

describe('LakbayPass Toll Engine', () => {
  it('stitches Manila -> Baguio across NLEX, SCTEX, and TPLEX', () => {
    const route = calculateTollRoute('nlex_balintawak', 'tplex_rosario', 1);
    expect(route).not.toBeNull();
    expect(route!.isMultiExpressway).toBe(true);
    expect(route!.segments.map((s) => s.expresswayCode)).toEqual([
      'NLEX',
      'SCTEX',
      'TPLEX',
    ]);
    expect(route!.totalToll).toBe(981);
    expect(route!.rfidSplit).toEqual({
      easytrip: 670,
      autosweep: 311,
      cclex: 0,
    });
  });

  it('stitches Manila -> Batangas across Skyway 1–2, SLEX, and STAR', () => {
    const route = calculateTollRoute('skyway_s12_buendia', 'star_batangas', 1);
    expect(route).not.toBeNull();
    expect(route!.totalToll).toBe(459);
    expect(route!.rfidSplit.autosweep).toBe(459);
    expect(route!.rfidSplit.easytrip).toBe(0);
  });

  it('splits Alabang -> Tagaytay between Autosweep (SLEX) and Easytrip (CALAX)', () => {
    const route = calculateTollRoute('slex_alabang', 'calax_silang_aguinaldo', 1);
    expect(route).not.toBeNull();
    expect(route!.totalToll).toBe(145);
    expect(route!.rfidSplit).toEqual({
      autosweep: 64,
      easytrip: 81,
      cclex: 0,
    });
  });

  it('computes Cebu -> Mactan on CCLEX', () => {
    const route = calculateTollRoute('cclex_cscr', 'cclex_cordova', 1);
    expect(route).not.toBeNull();
    expect(route!.totalToll).toBe(90);
    expect(route!.rfidSplit.cclex).toBe(90);
  });

  it('resolves all 8 presets cleanly', () => {
    for (const preset of TRIP_PRESETS) {
      const route = calculateTollRoute(preset.entryGateId, preset.exitGateId, 1);
      expect(route, `Preset ${preset.id} should resolve`).not.toBeNull();
      expect(route!.totalToll).toBeGreaterThan(0);
    }
    expect(EXPRESSWAYS.length).toBe(13);
  });

  it('computes round-trip Ambagan budget accurately', () => {
    const budget = calculateTripBudget({
      oneWayToll: 981,
      oneWayDistanceKm: 270,
      isRoundTrip: true,
      fuelPricePerLiter: 62,
      fuelEfficiencyKmPerL: 11,
      passengers: 4,
    });
    expect(budget.tollTotal).toBe(1962);
    expect(budget.totalDistanceKm).toBe(540);
    expect(budget.grandTotal).toBe(budget.tollTotal + budget.fuelCost);
    expect(budget.costPerPerson).toBe(Math.ceil(budget.grandTotal / 4));
  });
});
