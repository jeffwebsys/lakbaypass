import { RfidProvider } from './types';

export const TOLL_COLORS = {
  // Unified Swiss-Editorial Monochrome Tokens (matching landing page)
  black: '#0A0A0A',
  blackSoft: '#1F1F1F',
  paper: '#FAFAFA',
  paper2: '#F2F2F2',
  paper3: '#E8E8E8',
  ink: '#111111',
  ink2: '#2E2E2E',
  muted: '#6B6B6B',
  rule: '#E2E8F0',
  ruleHairline: '#E2E2E2',
  ruleStrong: '#B8B8B8',
  onBlack: '#F5F5F5',
  onBlackMuted: '#A3A3A3',

  // Backwards-compatible brand aliases mapped to Obsidian / Paper2
  petrol: '#0A0A0A',
  petrolLight: '#1F1F1F',
  petrolSoft: '#F2F2F2',

  // Preserved RFID Network Accents
  autosweep: '#1677B8',
  autosweepSoft: '#EBF5FC',
  autosweepBorder: '#BAE0F7',

  easytrip: '#168052',
  easytripSoft: '#E8F6EF',
  easytripBorder: '#B7E4CE',

  cclex: '#6D28D9',
  cclexSoft: '#F3EEFE',
  cclexBorder: '#D4C2FC',
} as const;

export function getRfidMeta(rfid: RfidProvider) {
  switch (rfid) {
    case 'autosweep':
      return {
        id: 'autosweep' as const,
        main: TOLL_COLORS.autosweep,
        soft: TOLL_COLORS.autosweepSoft,
        border: TOLL_COLORS.autosweepBorder,
        label: 'Autosweep',
        operator: 'SMC Infrastructure',
      };
    case 'easytrip':
      return {
        id: 'easytrip' as const,
        main: TOLL_COLORS.easytrip,
        soft: TOLL_COLORS.easytripSoft,
        border: TOLL_COLORS.easytripBorder,
        label: 'Easytrip',
        operator: 'MPTC',
      };
    case 'cclex':
      return {
        id: 'cclex' as const,
        main: TOLL_COLORS.cclex,
        soft: TOLL_COLORS.cclexSoft,
        border: TOLL_COLORS.cclexBorder,
        label: 'CCLEX',
        operator: 'CCLEC (MPTC)',
      };
  }
}
