export type VehicleClass = 1 | 2 | 3;

export type RfidProvider = 'autosweep' | 'easytrip' | 'cclex';

/** [Class 1 (Car/SUV/Van), Class 2 (Bus/Light Truck), Class 3 (Heavy Truck)] in PHP */
export type FareTuple = [number, number, number];

export interface TollGate {
  id: string;
  name: string;
  shortName: string;
  expresswayId: string;
  lat: number;
  lng: number;
  kmMarker: number;
  isOpenSystem?: boolean;
  isInterchange?: boolean;
  province?: string;
}

export interface InterchangeLink {
  fromGateId: string;
  toGateId: string;
  transferDistanceKm: number;
  label: string;
}

export interface Expressway {
  id: string;
  code: string;
  name: string;
  operator: string;
  rfid: RfidProvider;
  pricingModel: 'matrix' | 'open_flat' | 'hybrid';
  color: string;
  lastVerified: string;
  notes: string;
  gates: TollGate[];
}

export interface RouteSegment {
  expresswayId: string;
  expresswayCode: string;
  expresswayName: string;
  rfid: RfidProvider;
  color: string;
  entryGate: TollGate;
  exitGate: TollGate;
  fare: number;
  faresByClass: FareTuple;
  distanceKm: number;
  expenseSharePct: number;
  cumulativeFare: number;
  intermediateGates: TollGate[];
}

export interface TollMapPointer {
  id: string;
  gate: TollGate;
  role: 'entry' | 'interchange' | 'exit' | 'barrier';
  expresswayCode: string;
  rfid: RfidProvider;
  segmentFare: number;
  cumulativeFare: number;
  expenseSharePct: number;
  label: string;
}

export interface RfidSplit {
  autosweep: number;
  easytrip: number;
  cclex: number;
}

export interface CalculatedRoute {
  entryGate: TollGate;
  exitGate: TollGate;
  vehicleClass: VehicleClass;
  segments: RouteSegment[];
  pointers: TollMapPointer[];
  totalToll: number;
  rfidSplit: RfidSplit;
  totalDistanceKm: number;
  estimatedMinutes: number;
  isMultiExpressway: boolean;
}

export type FuelType = 'unleaded' | 'premium' | 'diesel';

export interface BudgetInput {
  oneWayToll: number;
  oneWayDistanceKm: number;
  isRoundTrip: boolean;
  fuelPricePerLiter: number;
  fuelEfficiencyKmPerL: number;
  passengers: number;
}

export interface BudgetResult {
  tollTotal: number;
  totalDistanceKm: number;
  fuelLiters: number;
  fuelCost: number;
  grandTotal: number;
  costPerPerson: number;
  tollSharePct: number;
  fuelSharePct: number;
}

export interface SegmentGeometry {
  expresswayId: string;
  color: string;
  rfid: RfidProvider;
  coordinates: [number, number][]; // [lat, lng]
  distanceKm: number;
  durationMin: number;
  isFallback: boolean;
}

export interface SavedRoute {
  id: string;
  title: string;
  entryGateId: string;
  exitGateId: string;
  vehicleClass: VehicleClass;
  createdAt: string;
}

export interface TripHistoryItem {
  id: string;
  title: string;
  entryGateId: string;
  exitGateId: string;
  vehicleClass: VehicleClass;
  totalToll: number;
  distanceKm: number;
  timestamp: string;
}

export interface FuelPrefs {
  fuelType: FuelType;
  fuelPricePerLiter: number;
  fuelEfficiencyKmPerL: number;
  passengers: number;
}

