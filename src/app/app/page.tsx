import type { Metadata } from 'next';
import { Suspense } from 'react';
import './app.css';
import { LakbayWebApp } from '@/components/webapp/LakbayWebApp';

export const metadata: Metadata = {
  title: 'Interactive Philippine Toll Map & RFID Split App',
  description:
    'Plan Philippine expressway routes, inspect Autosweep & Easytrip splits on a live interactive map, browse 2026 TRB toll boards, and split Ambagan trip budgets free in your browser.',
  alternates: {
    canonical: '/app',
  },
  openGraph: {
    title: 'LakbayPass Web App — Philippine Expressway Toll & Trip Planner',
    description:
      'Live Philippine highway map with 13 expressways, 98 toll plazas, 2026 TRB toll boards, and Ambagan fuel + toll splitting.',
    type: 'website',
  },
};

export default function AppPage() {
  return (
    <Suspense
      fallback={
        <div
          style={{
            minHeight: '100dvh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#F6F8FA',
            color: '#063B4D',
            fontWeight: 700,
          }}
        >
          Loading LakbayPass Web App…
        </div>
      }
    >
      <LakbayWebApp />
    </Suspense>
  );
}
