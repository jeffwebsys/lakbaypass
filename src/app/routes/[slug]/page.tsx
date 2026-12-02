import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Calculator, MapPin } from 'lucide-react';
import {
  CORRIDOR_SEO_PAGES,
  getCorridorBySlug,
} from '@/lib/seo/corridorPages';
import { calculateTollRoute } from '@/lib/toll/routeEngine';
import { calculateTripBudget } from '@/lib/toll/budgetCalculator';
import { getRfidMeta } from '@/lib/toll/colors';
import { SITE_URL } from '@/lib/siteConfig';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { JsonLd } from '@/components/JsonLd';

export function generateStaticParams() {
  return CORRIDOR_SEO_PAGES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const corridor = getCorridorBySlug(slug);
  if (!corridor) return {};

  return {
    title: corridor.title,
    description: corridor.description,
    keywords: corridor.keywords,
    alternates: {
      canonical: `/routes/${corridor.slug}`,
    },
    openGraph: {
      title: `${corridor.title} | LakbayPass`,
      description: corridor.description,
      url: `${SITE_URL}/routes/${corridor.slug}`,
      type: 'article',
    },
  };
}

export default async function CorridorRoutePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const corridor = getCorridorBySlug(slug);
  if (!corridor) notFound();

  const route1 = calculateTollRoute(corridor.entryGateId, corridor.exitGateId, 1);
  const route2 = calculateTollRoute(corridor.entryGateId, corridor.exitGateId, 2);
  const route3 = calculateTollRoute(corridor.entryGateId, corridor.exitGateId, 3);

  if (!route1 || !route2 || !route3) notFound();

  const budget4 = calculateTripBudget({
    oneWayToll: route1.totalToll,
    oneWayDistanceKm: route1.totalDistanceKm,
    isRoundTrip: true,
    fuelPricePerLiter: 62,
    fuelEfficiencyKmPerL: 11,
    passengers: 4,
  });

  const appHref = `/app?from=${corridor.entryGateId}&to=${corridor.exitGateId}&class=1`;
  const budgetHref = `/app?tab=budget&from=${corridor.entryGateId}&to=${corridor.exitGateId}&class=1`;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      {
        '@type': 'ListItem',
        position: 2,
        name: corridor.shortTitle,
        item: `${SITE_URL}/routes/${corridor.slug}`,
      },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `How much is the 2026 toll fee for ${corridor.shortTitle}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `One-way 2026 TRB toll fees for ${corridor.shortTitle} (${route1.totalDistanceKm} km) are ₱${route1.totalToll.toLocaleString()} for Class 1, ₱${route2.totalToll.toLocaleString()} for Class 2, and ₱${route3.totalToll.toLocaleString()} for Class 3.`,
        },
      },
      {
        '@type': 'Question',
        name: `Which RFID do I need for ${corridor.shortTitle}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `For Class 1 one-way: ${
            route1.rfidSplit.easytrip > 0 ? `Easytrip ₱${route1.rfidSplit.easytrip}` : ''
          }${route1.rfidSplit.easytrip > 0 && route1.rfidSplit.autosweep > 0 ? ' and ' : ''}${
            route1.rfidSplit.autosweep > 0 ? `Autosweep ₱${route1.rfidSplit.autosweep}` : ''
          }${route1.rfidSplit.cclex > 0 ? `CCLEX ₱${route1.rfidSplit.cclex}` : ''}.`,
        },
      },
    ],
  };

  const otherCorridors = CORRIDOR_SEO_PAGES.filter((c) => c.slug !== corridor.slug);

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={faqSchema} />
      <SiteHeader />
      <main id="main-content" className="corridor-page">
        <div className="wrap">
          <nav className="corridor-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>Routes</span>
            <span aria-hidden="true">/</span>
            <span>{corridor.shortTitle}</span>
          </nav>

          <header className="corridor-hero">
            <span className="section-label">2026 TRB Matrix Guide</span>
            <h1 className="corridor-title">{corridor.title}</h1>
            <p className="corridor-lead">{corridor.corridorSummary}</p>

            <div className="corridor-cta-row">
              <Link href={appHref} className="notch">
                <MapPin size={15} aria-hidden="true" />
                <span>Open Route on Live Map</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link href={budgetHref} className="notch-outline">
                <Calculator size={15} aria-hidden="true" />
                <span>Split Ambagan Budget</span>
              </Link>
            </div>
          </header>

          {/* Class 1 / 2 / 3 Summary Cards */}
          <section className="corridor-cards" aria-label="2026 Toll Summary by Vehicle Class">
            {[
              { label: 'Class 1 · Car / SUV', route: route1 },
              { label: 'Class 2 · Bus / Light Truck', route: route2 },
              { label: 'Class 3 · Heavy 3+ Axle', route: route3 },
            ].map((item) => (
              <div key={item.label} className="corridor-stat-card">
                <span className="corridor-stat-label">{item.label}</span>
                <strong className="corridor-stat-price tabular">
                  ₱{item.route.totalToll.toLocaleString()}
                </strong>
                <span className="corridor-stat-sub tabular">
                  ×2 Round-Trip: ₱{(item.route.totalToll * 2).toLocaleString()} · {item.route.totalDistanceKm} km
                </span>
              </div>
            ))}
          </section>

          {/* Segment-by-Segment RFID Breakdown */}
          <section className="corridor-section" aria-label="Expressway leg breakdown">
            <h2 className="h-md">Expressway &amp; RFID Breakdown</h2>
            <p className="corridor-sub">
              Exact segment totals and RFID wallet splits from {route1.entryGate.name} to{' '}
              {route1.exitGate.name}.
            </p>

            <div className="corridor-table-wrap">
              <table className="corridor-table tabular">
                <thead>
                  <tr>
                    <th>Expressway</th>
                    <th>Segment</th>
                    <th>RFID</th>
                    <th style={{ textAlign: 'right' }}>Class 1</th>
                    <th style={{ textAlign: 'right' }}>Class 2</th>
                    <th style={{ textAlign: 'right' }}>Class 3</th>
                  </tr>
                </thead>
                <tbody>
                  {route1.segments.map((seg, i) => {
                    const meta = getRfidMeta(seg.rfid);
                    const s2 = route2.segments[i];
                    const s3 = route3.segments[i];
                    return (
                      <tr key={seg.expresswayId}>
                        <td style={{ fontWeight: 600 }}>{seg.expresswayCode}</td>
                        <td>
                          {seg.entryGate.shortName} → {seg.exitGate.shortName}
                        </td>
                        <td>
                          <span
                            className="corridor-rfid-pill"
                            style={{ background: meta.soft, color: meta.main }}
                          >
                            {meta.label}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 700 }}>
                          ₱{seg.fare.toLocaleString()}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          ₱{s2?.fare.toLocaleString() ?? '—'}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          ₱{s3?.fare.toLocaleString() ?? '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Ambagan Estimate */}
          <section className="corridor-ambagan-card">
            <div>
              <span className="section-label">Sample 4-Rider Round-Trip Ambagan</span>
              <h3>
                ₱{budget4.costPerPerson.toLocaleString()} per person
              </h3>
              <p>
                Includes ×2 round-trip tolls (₱{budget4.tollTotal.toLocaleString()}) plus estimated
                fuel ({budget4.fuelLiters} L at ₱62/L, 11 km/L = ₱{budget4.fuelCost.toLocaleString()}).
              </p>
            </div>
            <Link href={budgetHref} className="notch">
              Customize in Ambagan Calculator
            </Link>
          </section>

          {/* Other Popular Corridors */}
          <section className="corridor-section" aria-label="More Philippine expressway guides">
            <h2 className="h-md">More 2026 Philippine Toll Guides</h2>
            <div className="corridor-more-grid">
              {otherCorridors.map((c) => (
                <Link key={c.slug} href={`/routes/${c.slug}`} className="corridor-more-card">
                  <strong>{c.shortTitle}</strong>
                  <span>{c.title} →</span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
