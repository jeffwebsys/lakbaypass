import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'LakbayPass — Philippine Expressway Toll & RFID Planner',
    short_name: 'LakbayPass',
    description:
      'Free Philippine expressway toll calculator with 2026 TRB matrices, Autosweep & Easytrip RFID splits, and Ambagan road-trip budgeting.',
    start_url: '/app',
    display: 'standalone',
    background_color: '#fafafa',
    theme_color: '#0a0a0a',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
