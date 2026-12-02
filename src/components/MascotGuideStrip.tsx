import Link from 'next/link';
import { ALL_GATES } from '@/lib/toll/expressways';
import { LakbayMascot } from './LakbayMascot';

const STEPS = [
  {
    num: '01',
    title: 'Pick Entry & Exit',
    desc: `Tap any of the ${ALL_GATES.length} toll plaza dots directly on the Philippine map, or search by expressway name.`,
    href: '/app',
    cta: 'Open Map & Fare →',
  },
  {
    num: '02',
    title: 'Load the Right RFID',
    desc: 'Check exact peso splits for Autosweep (blue), Easytrip (green), and CCLEX (violet) before leaving the gas stop.',
    href: '/app?tab=boards',
    cta: 'Browse Toll Boards →',
  },
  {
    num: '03',
    title: 'Split Tolls + Fuel',
    desc: 'Toggle ×2 Round-Trip, set your car’s km/L and rider count, and copy a group-chat Ambagan receipt.',
    href: '/app?tab=budget',
    cta: 'Try Ambagan →',
  },
];

export function MascotGuideStrip() {
  return (
    <section className="guide-section" aria-label="How LakbayPass works">
      <div className="wrap">
        <div className="guide-head" data-reveal data-reveal-order="0">
          <div className="guide-mascot-cutout">
            <LakbayMascot pose="pointing" size={88} label="Lakbay Bot guide" />
          </div>
          <div>
            <h2 className="h-md">
              New to LakbayPass? <em>Three taps before you roll out.</em>
            </h2>
            <p className="guide-sub">
              Lakbay Bot walks you through planning any Philippine expressway trip in under 15 seconds.
            </p>
          </div>
        </div>

        <div className="guide-steps">
          {STEPS.map((step, idx) => (
            <div
              key={step.num}
              className="guide-card"
              data-reveal
              data-reveal-order={idx}
            >
              <span className="guide-num tabular">{step.num}</span>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
              <Link href={step.href} className="guide-link">
                {step.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
