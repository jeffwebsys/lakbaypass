import { FuelType } from './types';

export interface TripPreset {
  id: string;
  label: string;
  subtitle: string;
  entryGateId: string;
  exitGateId: string;
}

export const TRIP_PRESETS: TripPreset[] = [
  {
    id: 'manila_baguio',
    label: 'Manila → Baguio',
    subtitle: 'NLEX + SCTEX + TPLEX',
    entryGateId: 'nlex_balintawak',
    exitGateId: 'tplex_rosario',
  },
  {
    id: 'manila_batangas',
    label: 'Manila → Batangas',
    subtitle: 'Skyway 1–2 + SLEX + STAR',
    entryGateId: 'skyway_s12_buendia',
    exitGateId: 'star_batangas',
  },
  {
    id: 'alabang_tagaytay',
    label: 'Alabang → Tagaytay',
    subtitle: 'SLEX + CALAX',
    entryGateId: 'slex_alabang',
    exitGateId: 'calax_silang_aguinaldo',
  },
  {
    id: 'alabang_gen_trias',
    label: 'Alabang → Gen. Trias',
    subtitle: "SLEX + CALAX Gov's Drive",
    entryGateId: 'slex_alabang',
    exitGateId: 'calax_governors_drive',
  },
  {
    id: 'qc_alabang',
    label: 'QC → Alabang',
    subtitle: 'Skyway 3 + Skyway 1–2',
    entryGateId: 'skyway_s3_balintawak',
    exitGateId: 'skyway_s12_alabang',
  },
  {
    id: 'subic_clark',
    label: 'Subic → Clark',
    subtitle: 'SCTEX',
    entryGateId: 'sctex_tipo',
    exitGateId: 'sctex_clark_north',
  },
  {
    id: 'balintawak_calamba',
    label: 'Balintawak → Calamba',
    subtitle: 'Skyway 3 + 1–2 + SLEX',
    entryGateId: 'skyway_s3_balintawak',
    exitGateId: 'slex_calamba',
  },
  {
    id: 'cebu_mactan',
    label: 'Cebu → Mactan',
    subtitle: 'CCLEX',
    entryGateId: 'cclex_cscr',
    exitGateId: 'cclex_cordova',
  },
];

export const FUEL_PRESETS: Record<FuelType, { label: string; defaultPrice: number }> = {
  unleaded: { label: 'Unleaded 91', defaultPrice: 62 },
  premium: { label: 'Premium 95', defaultPrice: 66 },
  diesel: { label: 'Diesel', defaultPrice: 57 },
};

export const EFFICIENCY_PRESETS = [
  { label: 'Compact', kmPerL: 14 },
  { label: 'Sedan', kmPerL: 11 },
  { label: 'SUV / MPV', kmPerL: 8.5 },
  { label: 'Hybrid', kmPerL: 20 },
];
