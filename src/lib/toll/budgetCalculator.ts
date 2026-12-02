import { BudgetInput, BudgetResult, RfidSplit } from './types';

export function calculateTripBudget(input: BudgetInput): BudgetResult {
  const multiplier = input.isRoundTrip ? 2 : 1;
  const tollTotal = Math.max(0, Math.round(input.oneWayToll * multiplier));
  const totalDistanceKm =
    Math.round(Math.max(0, input.oneWayDistanceKm * multiplier) * 10) / 10;

  const safeEfficiency = Math.max(1, input.fuelEfficiencyKmPerL);
  const safePrice = Math.max(0, input.fuelPricePerLiter);
  const safePassengers = Math.max(1, Math.round(input.passengers));

  const fuelLiters =
    Math.round((totalDistanceKm / safeEfficiency) * 10) / 10;
  const fuelCost = Math.round(fuelLiters * safePrice);
  const grandTotal = tollTotal + fuelCost;
  const costPerPerson = Math.ceil(grandTotal / safePassengers);

  const tollSharePct =
    grandTotal > 0 ? Math.round((tollTotal / grandTotal) * 100) : 0;
  const fuelSharePct = grandTotal > 0 ? 100 - tollSharePct : 0;

  return {
    tollTotal,
    totalDistanceKm,
    fuelLiters,
    fuelCost,
    grandTotal,
    costPerPerson,
    tollSharePct,
    fuelSharePct,
  };
}

export function formatShareableBreakdown(
  routeTitle: string,
  budget: BudgetResult,
  rfidSplit: RfidSplit,
  isRoundTrip: boolean,
  passengers: number
): string {
  const mult = isRoundTrip ? 2 : 1;
  const lines = [
    `LakbayPass Trip Breakdown (${isRoundTrip ? 'Round-Trip' : 'One-Way'})`,
    `Route: ${routeTitle}`,
    `Distance: ${budget.totalDistanceKm} km`,
    `────────────────────`,
    `• Total Tolls: ₱${budget.tollTotal.toLocaleString()}`,
  ];

  if (rfidSplit.autosweep > 0) {
    lines.push(`   - Autosweep: ₱${(rfidSplit.autosweep * mult).toLocaleString()}`);
  }
  if (rfidSplit.easytrip > 0) {
    lines.push(`   - Easytrip: ₱${(rfidSplit.easytrip * mult).toLocaleString()}`);
  }
  if (rfidSplit.cclex > 0) {
    lines.push(`   - CCLEX: ₱${(rfidSplit.cclex * mult).toLocaleString()}`);
  }

  lines.push(
    `• Est. Fuel (${budget.fuelLiters} L): ₱${budget.fuelCost.toLocaleString()}`,
    `• Grand Total: ₱${budget.grandTotal.toLocaleString()}`,
    `────────────────────`,
    `Split (${passengers} ${passengers === 1 ? 'person' : 'people'}): ₱${budget.costPerPerson.toLocaleString()} each`
  );

  return lines.join('\n');
}
