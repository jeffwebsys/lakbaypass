import { SiteHeader } from '@/components/SiteHeader';
import { HeroStage } from '@/components/HeroStage';
import { MascotGuideStrip } from '@/components/MascotGuideStrip';
import { FeatureScenes } from '@/components/FeatureScenes';
import { EverydayGrid } from '@/components/EverydayGrid';
import { WaitlistSection } from '@/components/WaitlistSection';
import { SiteFooter } from '@/components/SiteFooter';
import { RevealObserver } from '@/components/RevealObserver';
import { FloatingMascotGuide } from '@/components/FloatingMascotGuide';

export default function HomePage() {
  return (
    <>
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
        <WaitlistSection />
      </main>
      <SiteFooter />
      <FloatingMascotGuide />
      <RevealObserver />
    </>
  );
}
