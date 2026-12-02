import { EXPRESSWAY_MAP, GATE_MAP } from './expressways';
import { FareTuple } from './types';

const EXACT_PAIR_FARES: Record<string, FareTuple> = {
  'nlex_balintawak|nlex_marilao': [85, 211, 254],
  'nlex_balintawak|nlex_bocaue': [105, 263, 315],
  'nlex_balintawak|nlex_balagtas': [135, 338, 405],
  'nlex_balintawak|nlex_sta_rita': [172, 430, 516],
  'nlex_balintawak|nlex_pulilan': [210, 525, 630],
  'nlex_balintawak|nlex_san_simon': [268, 670, 804],
  'nlex_balintawak|nlex_san_fernando': [314, 786, 943],
  'nlex_balintawak|nlex_angeles': [384, 960, 1152],
  'nlex_balintawak|nlex_dau': [411, 1026, 1232],
  'nlex_balintawak|nlex_sta_ines': [440, 1099, 1319],

  'sctex_clark_south|sctex_mabalacat': [11, 22, 33],
  'sctex_clark_north|sctex_mabalacat': [27, 54, 81],
  'sctex_mabalacat|sctex_tipo': [417, 857, 1250],
  'sctex_mabalacat|sctex_tarlac': [230, 460, 689],
  'sctex_clark_north|sctex_clark_south': [38, 76, 114],
  'sctex_clark_south|sctex_tipo': [406, 835, 1217],
  'sctex_clark_south|sctex_tarlac': [241, 482, 722],
  'sctex_clark_north|sctex_tipo': [444, 910, 1335],
  'sctex_clark_north|sctex_tarlac': [203, 406, 609],
  'sctex_tarlac|sctex_tipo': [647, 1317, 1940],

  'skyway_s3_balintawak|skyway_s3_quezon_ave': [129, 258, 387],
  'skyway_s3_balintawak|skyway_s3_sta_mesa': [129, 258, 387],
  'skyway_s3_buendia|skyway_s3_quirino': [105, 210, 315],
  'skyway_s3_buendia|skyway_s3_sta_mesa': [105, 210, 315],
  'skyway_s3_balintawak|skyway_s3_buendia': [264, 528, 792],

  'skyway_s12_alabang|skyway_s12_buendia': [164, 328, 492],
  'skyway_s12_alabang|skyway_s12_magallanes': [156, 312, 468],
  'skyway_s12_alabang|skyway_s12_bicutan': [88, 176, 264],

  'slex_alabang|slex_filinvest': [6, 12, 18],
  'slex_alabang|slex_susana': [23, 46, 69],
  'slex_alabang|slex_san_pedro': [30, 60, 90],
  'slex_alabang|slex_mamplasan': [64, 128, 192],
  'slex_alabang|slex_sta_rosa': [81, 161, 242],
  'slex_alabang|slex_cabuyao': [103, 206, 309],
  'slex_alabang|slex_calamba': [137, 274, 411],
  'slex_alabang|slex_sto_tomas': [174, 348, 522],

  'star_sto_tomas|star_tanauan': [14, 29, 43],
  'star_lipa|star_sto_tomas': [64, 128, 192],
  'star_batangas|star_lipa': [57, 114, 171],
  'star_batangas|star_sto_tomas': [121, 242, 363],

  'calax_laguna_blvd|calax_mamplasan': [30, 60, 91],
  'calax_mamplasan|calax_technopark': [36, 72, 108],
  'calax_mamplasan|calax_sta_rosa_tagaytay': [44, 89, 134],
  'calax_mamplasan|calax_silang_east': [64, 128, 192],
  'calax_mamplasan|calax_silang_aguinaldo': [81, 163, 244],
  'calax_governors_drive|calax_mamplasan': [117, 234, 351],
};

const DISTANCE_RATES: Record<
  string,
  { basePerKm: number; minFare: number; c2Ratio: number; c3Ratio: number }
> = {
  nlex: { basePerKm: 4.85, minFare: 35, c2Ratio: 2.5, c3Ratio: 3.0 },
  sctex: { basePerKm: 6.8, minFare: 11, c2Ratio: 2.0, c3Ratio: 3.0 },
  tplex: { basePerKm: 3.5, minFare: 35, c2Ratio: 2.5, c3Ratio: 3.0 },
  skyway_s3: { basePerKm: 18.8, minFare: 105, c2Ratio: 2.0, c3Ratio: 3.0 },
  skyway_s12: { basePerKm: 9.6, minFare: 55, c2Ratio: 2.0, c3Ratio: 3.0 },
  slex: { basePerKm: 4.6, minFare: 6, c2Ratio: 2.0, c3Ratio: 3.0 },
  star: { basePerKm: 2.88, minFare: 14, c2Ratio: 2.0, c3Ratio: 3.0 },
  calax: { basePerKm: 4.8, minFare: 25, c2Ratio: 2.0, c3Ratio: 3.0 },
};

const OPEN_FLAT_FARES: Record<string, FareTuple> = {
  naiax: [45, 90, 134],
  mcx: [19, 39, 58],
  nlex_connector: [119, 299, 418],
  cclex: [90, 180, 270],
};

const TPLEX_FROM_LA_PAZ: Record<string, FareTuple> = {
  tplex_tarlac: [0, 0, 0],
  tplex_victoria: [30, 75, 90],
  tplex_gerona: [58, 145, 174],
  tplex_pura: [66, 165, 198],
  tplex_paniqui: [79, 198, 238],
  tplex_ramos: [99, 247, 297],
  tplex_anao: [109, 273, 327],
  tplex_moncada: [122, 305, 366],
  tplex_carmen: [164, 410, 492],
  tplex_urdaneta: [216, 540, 648],
  tplex_binalonan: [235, 588, 705],
  tplex_pozorrubio: [270, 675, 810],
  tplex_sison: [290, 726, 871],
  tplex_rosario: [311, 778, 933],
};

function makePairKey(a: string, b: string): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

export function getExpresswayFare(
  expresswayId: string,
  entryGateId: string,
  exitGateId: string
): FareTuple {
  if (entryGateId === exitGateId) {
    return [0, 0, 0];
  }

  const expressway = EXPRESSWAY_MAP[expresswayId];
  const entry = GATE_MAP[entryGateId];
  const exit = GATE_MAP[exitGateId];
  if (!expressway || !entry || !exit) {
    return [0, 0, 0];
  }

  if (expressway.pricingModel === 'open_flat') {
    if (expresswayId === 'cavitex') {
      const pair = makePairKey(entryGateId, exitGateId);
      if (pair === 'cavitex_kawit|cavitex_paranaque' || entryGateId === 'cavitex_kawit' || exitGateId === 'cavitex_kawit') {
        return [127, 254, 381];
      }
      if (pair === 'cavitex_c5_link|cavitex_zapote') {
        return [97, 194, 291];
      }
      if (pair === 'cavitex_c5_link|cavitex_paranaque' || entryGateId === 'cavitex_c5_link' || exitGateId === 'cavitex_c5_link') {
        return [38, 76, 114];
      }
      return [39, 78, 117];
    }
    return OPEN_FLAT_FARES[expresswayId] ?? [0, 0, 0];
  }

  if (expresswayId === 'nlex' && entry.isOpenSystem && exit.isOpenSystem) {
    return [85, 211, 254];
  }

  if (expresswayId === 'tplex') {
    const a = TPLEX_FROM_LA_PAZ[entryGateId];
    const b = TPLEX_FROM_LA_PAZ[exitGateId];
    if (a && b) {
      return [
        Math.abs(b[0] - a[0]),
        Math.abs(b[1] - a[1]),
        Math.abs(b[2] - a[2]),
      ];
    }
  }

  const exact = EXACT_PAIR_FARES[makePairKey(entryGateId, exitGateId)];
  if (exact) {
    return exact;
  }

  const profile = DISTANCE_RATES[expresswayId] ?? {
    basePerKm: 4.5,
    minFare: 25,
    c2Ratio: 2.0,
    c3Ratio: 3.0,
  };

  let kmDiff = Math.abs(exit.kmMarker - entry.kmMarker);

  if (expresswayId === 'nlex' && (entry.isOpenSystem || exit.isOpenSystem)) {
    const closedGate = entry.isOpenSystem ? exit : entry;
    kmDiff = Math.abs(closedGate.kmMarker - 10);
  }

  const c1 = Math.max(profile.minFare, Math.round(kmDiff * profile.basePerKm));
  const c2 = Math.round(c1 * profile.c2Ratio);
  const c3 = Math.round(c1 * profile.c3Ratio);
  return [c1, c2, c3];
}

export interface TollBoardRow {
  exitGateId: string;
  exitGateName: string;
  kmMarker: number;
  fares: FareTuple;
}

export function getExpresswayMatrixTable(
  expresswayId: string,
  entryGateId: string
): TollBoardRow[] {
  const expressway = EXPRESSWAY_MAP[expresswayId];
  if (!expressway) return [];

  return expressway.gates
    .filter((gate) => gate.id !== entryGateId)
    .map((gate) => ({
      exitGateId: gate.id,
      exitGateName: gate.name,
      kmMarker: gate.kmMarker,
      fares: getExpresswayFare(expresswayId, entryGateId, gate.id),
    }));
}
