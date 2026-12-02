import { SiteHeader } from '@/components/SiteHeader';
import { HeroStage } from '@/components/HeroStage';
import { MascotGuideStrip } from '@/components/MascotGuideStrip';
import { FeatureScenes } from '@/components/FeatureScenes';
import { EverydayGrid } from '@/components/EverydayGrid';
import { FaqSection } from '@/components/FaqSection';
import { WaitlistSection } from '@/components/WaitlistSection';
import { SiteFooter } from '@/components/SiteFooter';
import { RevealObserver } from '@/components/RevealObserver';
import { FloatingMascotGuide } from '@/components/FloatingMascotGuide';
import { JsonLd } from '@/components/JsonLd';
import { SITE_EMAIL, SITE_URL } from '@/lib/siteConfig';

export default function HomePage() {
  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'LakbayPass',
    url: `${SITE_URL}/app`,
    applicationCategory: 'TravelApplication',
    operatingSystem: 'Any (Web Browser)',
    inLanguage: 'en-PH',
    areaServed: {
      '@type': 'Country',
      name: 'Philippines',
    },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'PHP',
    },
    description:
      'Free Philippine expressway toll calculator and live route map covering 13 expressways and 98 toll plazas with Autosweep & Easytrip RFID load splits and Ambagan trip budgeting.',
  };

  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'LakbayPass',
    url: SITE_URL,
    email: SITE_EMAIL,
    logo: `${SITE_URL}/icon.svg`,
  };

  return (
    <>
      <JsonLd data={webAppSchema} />
      <JsonLd data={orgSchema} />
      <SiteHeader />
      <main id="main-content">
        <HeroStage />
        <MascotGuideStrip />
        <section id="features" className="features">
          <div className="wrap">
            <FeatureScenes />
            <EverydayGrid />
          </div>
        </section>
        <FaqSection />
        <WaitlistSection />
      </main>
      <SiteFooter />
      <FloatingMascotGuide />
      <RevealObserver />
    </>
  );
}
