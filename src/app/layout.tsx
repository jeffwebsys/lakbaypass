import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { SITE_URL } from '@/lib/siteConfig';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'LakbayPass — Philippine Expressway Toll & RFID Calculator (2026)',
    template: '%s | LakbayPass',
  },
  description:
    'Free 2026 Philippine expressway toll calculator for NLEX, SCTEX, TPLEX, Skyway, SLEX, CALAX, STAR, and CCLEX. Check exact Autosweep vs. Easytrip RFID splits and Ambagan budgets.',
  keywords: [
    'Philippines toll fee calculator',
    'Philippine expressway toll calculator 2026',
    'TRB toll matrix 2026',
    'Autosweep Easytrip RFID calculator',
    'NLEX SCTEX TPLEX toll fee',
    'Skyway SLEX STAR CALAX toll',
    'Manila to Baguio toll fee 2026',
    'Ambagan road trip calculator Philippines',
    'CCLEX Cebu toll fee',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'LakbayPass — Philippine Expressway Toll & RFID Calculator (2026)',
    description:
      'Multi-expressway Philippine toll routes, Autosweep & Easytrip load splits, and Ambagan budgets, all in one live map.',
    url: SITE_URL,
    siteName: 'LakbayPass',
    locale: 'en_PH',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LakbayPass — Philippine Expressway Toll & RFID Calculator (2026)',
    description:
      'Plan NLEX, SCTEX, TPLEX, Skyway, SLEX, CALAX, and CCLEX in seconds with exact Autosweep vs. Easytrip splits.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION }
    : undefined,
};

export const viewport: Viewport = {
  themeColor: '#fafafa',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
