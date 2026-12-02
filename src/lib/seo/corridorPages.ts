import { calculateTollRoute } from '@/lib/toll/routeEngine';
import { TRIP_PRESETS } from '@/lib/toll/presets';

export interface CorridorSeoPage {
  slug: string;
  presetId: string;
  entryGateId: string;
  exitGateId: string;
  title: string;
  shortTitle: string;
  description: string;
  keywords: string[];
  corridorSummary: string;
}

const CORRIDOR_META: Record<
  string,
  {
    slug: string;
    title: string;
    corridorSummary: string;
    keywords: string[];
  }
> = {
  manila_baguio: {
    slug: 'manila-to-baguio',
    title: 'Manila to Baguio Toll Fee 2026 (NLEX, SCTEX, TPLEX)',
    corridorSummary:
      'Travels north from Balintawak through NLEX and SCTEX (Easytrip) into TPLEX up to Rosario, La Union (Autosweep). After Rosario, Kennon Road, Marcos Highway, and Naguilian Road are toll-free.',
    keywords: [
      'Manila to Baguio toll fee 2026',
      'NLEX SCTEX TPLEX toll fee',
      'Balintawak to Rosario toll',
      'Baguio road trip RFID load',
    ],
  },
  manila_batangas: {
    slug: 'manila-to-batangas',
    title: 'Manila to Batangas Toll Fee 2026 (Skyway, SLEX, STAR)',
    corridorSummary:
      'Connects Buendia/Makati via Skyway, SLEX, and STAR Tollway straight to Batangas City Port. All three expressways run on Autosweep RFID (SMC).',
    keywords: [
      'Manila to Batangas toll fee 2026',
      'Skyway SLEX STAR toll fee',
      'Buendia to Batangas Port toll',
      'Autosweep Batangas toll rate',
    ],
  },
  alabang_tagaytay: {
    slug: 'alabang-to-tagaytay',
    title: 'Alabang to Tagaytay Toll Fee 2026 (SLEX & CALAX)',
    corridorSummary:
      'Crosses SLEX (Autosweep) from Alabang to Mamplasan/Greenfield and switches onto CALAX (Easytrip) exiting at Silang Aguinaldo Highway toward Tagaytay.',
    keywords: [
      'Alabang to Tagaytay toll fee 2026',
      'SLEX CALAX toll fee',
      'CALAX Silang Aguinaldo toll',
      'Tagaytay RFID load',
    ],
  },
  alabang_gen_trias: {
    slug: 'alabang-to-gen-trias',
    title: 'Alabang to General Trias Toll Fee 2026 (SLEX & CALAX)',
    corridorSummary:
      'Fastest Cavite bypass connecting SLEX Alabang (Autosweep) through CALAX (Easytrip) to Governor’s Drive in General Trias.',
    keywords: [
      'Alabang to General Trias toll fee',
      'SLEX to CALAX Governors Drive toll',
      'CALAX 2026 toll matrix',
    ],
  },
  qc_alabang: {
    slug: 'qc-to-alabang',
    title: 'QC to Alabang Skyway Stage 3 Toll Fee 2026',
    corridorSummary:
      'Elevated north-to-south Metro Manila expressway crossing Skyway Stage 3 and Skyway 1–2 from Balintawak/QC to Alabang on a single Autosweep wallet.',
    keywords: [
      'QC to Alabang Skyway 3 toll fee 2026',
      'Balintawak to Alabang Skyway toll',
      'Skyway Stage 3 toll rates 2026',
    ],
  },
  subic_clark: {
    slug: 'subic-to-clark',
    title: 'Subic to Clark SCTEX Toll Fee 2026 (Easytrip)',
    corridorSummary:
      'Direct SCTEX corridor linking Subic Bay Freeport (Tipo) to Clark South/Mabalacat entirely on Easytrip RFID (MPTC).',
    keywords: [
      'Subic to Clark toll fee 2026',
      'SCTEX Tipo to Clark South toll',
      'SCTEX 2026 toll matrix',
    ],
  },
  balintawak_calamba: {
    slug: 'balintawak-to-calamba',
    title: 'Balintawak to Calamba Toll Fee 2026 (Skyway & SLEX)',
    corridorSummary:
      'Full Metro Manila Skyway Stage 3 + Skyway 1–2 + SLEX transit from Balintawak to Calamba, Laguna on Autosweep RFID.',
    keywords: [
      'Balintawak to Calamba toll fee 2026',
      'Skyway SLEX Calamba toll',
      'NLEX to SLEX Skyway 3 toll fee',
    ],
  },
  cebu_mactan: {
    slug: 'cebu-to-mactan',
    title: 'Cebu to Mactan CCLEX Toll Fee 2026 (Cebu–Cordova Link)',
    corridorSummary:
      'Iconic Cebu–Cordova Link Expressway crossing connecting Cebu South Coastal Road to Cordova/Mactan on CCLEX RFID.',
    keywords: [
      'CCLEX toll fee 2026',
      'Cebu to Mactan CCLEX rate',
      'Cebu Cordova Link Expressway toll',
    ],
  },
};

export const CORRIDOR_SEO_PAGES: CorridorSeoPage[] = TRIP_PRESETS.map((preset) => {
  const meta = CORRIDOR_META[preset.id];
  const r = calculateTollRoute(preset.entryGateId, preset.exitGateId, 1);
  const fareText = r ? `₱${r.totalToll.toLocaleString()}` : '';
  const distText = r ? `${r.totalDistanceKm} km` : '';

  return {
    slug: meta.slug,
    presetId: preset.id,
    entryGateId: preset.entryGateId,
    exitGateId: preset.exitGateId,
    title: meta.title,
    shortTitle: preset.label,
    description: `Check exact 2026 TRB toll fees for ${preset.label} (${preset.subtitle}): Class 1 ${fareText} one-way (${distText}) with Autosweep & Easytrip RFID splits and Ambagan calculator.`,
    keywords: meta.keywords,
    corridorSummary: meta.corridorSummary,
  };
});

export function getCorridorBySlug(slug: string): CorridorSeoPage | undefined {
  return CORRIDOR_SEO_PAGES.find((c) => c.slug === slug);
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function getHomepageFaqs(): FaqItem[] {
  const baguio1 = calculateTollRoute('nlex_balintawak', 'tplex_rosario', 1);
  const baguio2 = calculateTollRoute('nlex_balintawak', 'tplex_rosario', 2);
  const baguio3 = calculateTollRoute('nlex_balintawak', 'tplex_rosario', 3);
  const tagaytay1 = calculateTollRoute('slex_alabang', 'calax_silang_aguinaldo', 1);
  const batangas1 = calculateTollRoute('skyway_s12_buendia', 'star_batangas', 1);

  return [
    {
      question: 'How much is the toll fee from Manila to Baguio in 2026?',
      answer: `From Balintawak to Rosario (NLEX + SCTEX + TPLEX), 2026 TRB one-way tolls are ₱${
        baguio1?.totalToll.toLocaleString() ?? 981
      } for Class 1 (cars/SUVs), ₱${
        baguio2?.totalToll.toLocaleString() ?? '2,337'
      } for Class 2 (buses/light trucks), and ₱${
        baguio3?.totalToll.toLocaleString() ?? '2,941'
      } for Class 3. For Class 1, load ₱${
        baguio1?.rfidSplit.easytrip ?? 670
      } on Easytrip (NLEX + SCTEX) and ₱${
        baguio1?.rfidSplit.autosweep ?? 311
      } on Autosweep (TPLEX).`,
    },
    {
      question: 'Which Philippine expressways use Autosweep vs. Easytrip RFID?',
      answer:
        'Autosweep (SMC) covers SLEX, Skyway 1–3, TPLEX, STAR Tollway, NAIAX, and MCX. Easytrip (MPTC) covers NLEX, SCTEX, CALAX, CAVITEX, and NLEX Connector. CCLEX in Cebu uses CCLEX RFID.',
    },
    {
      question: 'Do I need both Autosweep and Easytrip for NLEX to TPLEX or SLEX to CALAX?',
      answer:
        'Yes—unless you have enrolled in the unified One RFID interoperability program, mixed corridors deduct separately from each operator wallet. LakbayPass splits your exact Easytrip and Autosweep amounts before you leave the driveway.',
    },
    {
      question: 'How much is the toll from Alabang to Tagaytay and Manila to Batangas?',
      answer: `Under 2026 TRB matrices, Class 1 one-way toll from Alabang to Tagaytay (SLEX + CALAX Silang Aguinaldo) is ₱${
        tagaytay1?.totalToll.toLocaleString() ?? 145
      } (₱${tagaytay1?.rfidSplit.autosweep ?? 64} Autosweep + ₱${
        tagaytay1?.rfidSplit.easytrip ?? 81
      } Easytrip). Manila (Buendia) to Batangas City via Skyway, SLEX, and STAR is ₱${
        batangas1?.totalToll.toLocaleString() ?? 459
      } one-way entirely on Autosweep.`,
    },
    {
      question: 'What vehicles fall under Class 1, Class 2, and Class 3 on Philippine expressways?',
      answer:
        'Class 1 includes standard cars, sedans, SUVs, vans, and 400cc+ motorcycles. Class 2 covers buses and 2-axle light commercial trucks over 7 feet tall. Class 3 covers heavy 3-axle or larger trucks and trailers.',
    },
    {
      question: 'Is LakbayPass free and does it work offline?',
      answer:
        'Yes. LakbayPass is 100% free on the web with zero ads and zero logins. All 13 Philippine expressway matrices and 98 toll plazas live directly in your browser so fare lookups work even in dead zones.',
    },
  ];
}
