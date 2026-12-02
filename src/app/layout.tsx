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
  title: 'LakbayPass — Every peso before the toll gate.',
  description:
    'Multi-expressway Philippine toll routes, Autosweep & Easytrip load splits, and Ambagan budgets, all in one live map.',
  openGraph: {
    title: 'LakbayPass — Every peso before the toll gate.',
    description:
      'Multi-expressway Philippine toll routes, Autosweep & Easytrip load splits, and Ambagan budgets, all in one live map.',
    url: SITE_URL,
    siteName: 'LakbayPass',
    type: 'website',
  },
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
