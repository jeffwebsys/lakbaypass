'use client';

import Link from 'next/link';
import { ArrowUpRight, Coffee } from 'lucide-react';
import { ALL_GATES, EXPRESSWAYS } from '@/lib/toll/expressways';
import { BUY_ME_A_COFFEE_URL } from '@/lib/siteConfig';
import { LakbayMascot } from './LakbayMascot';

const ROADMAP_ITEMS = [
  {
    title: '2026 TRB Fare Matrix Maintenance',
    status: 'LIVE',
    tone: 'live',
  },
  {
    title: 'Free Web App + PH OSRM Map',
    status: 'LIVE',
    tone: 'live',
  },
  {
    title: 'Native iOS & Android Apps',
    status: 'IN PROGRESS',
    tone: 'progress',
  },
  {
    title: 'Service Stop & Fuel Price Tracker',
    status: 'NEXT UP',
    tone: 'next',
  },
] as const;

export function WaitlistSection() {
  return (
    <section id="waitlist" className="on-black get-section">
      <div className="wrap sponsor-grid">
        {/* Left: Authentic Indie Story + Mascot Medallion */}
        <div className="sponsor-copy" data-reveal data-reveal-order="0">
          <div className="sponsor-badge-row">
            <LakbayMascot
              pose="cruising"
              size={84}
              onDark
              label="Lakbay Bot cruising"
              className="sponsor-mascot-cutout"
            />
            <span className="sponsor-kicker">
              Independent · Ad-Free · PH Motorist Built
            </span>
          </div>

          <h2 className="sponsor-title">
            Keep the barriers <em>smooth for everyone.</em>
          </h2>

          <p className="get-lead">
            LakbayPass is built and maintained independently — zero ads, zero
            paywalls, zero logins. If it saved you time or a toll-lane headache,
            buying a coffee directly funds TRB fare updates, map hosting, and
            upcoming native iOS &amp; Android apps.
          </p>

          <div className="sponsor-actions">
            <a
              href={BUY_ME_A_COFFEE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="notch"
            >
              <Coffee size={15} aria-hidden="true" />
              <span>Sponsor on Buy Me a Coffee</span>
            </a>
            <Link href="/app" className="notch-dark-outline">
              Open Free Web App
            </Link>
          </div>
        </div>

        {/* Right: Sculptural Expressway Sponsor Pass Ticket */}
        <div className="sponsor-ticket-col" data-reveal data-reveal-order="1">
          <div className="sponsor-ticket">
            {/* 3-Network RFID Color Micro-Stripe */}
            <div className="sponsor-rfid-stripe" aria-hidden="true">
              <span style={{ background: '#168052' }} />
              <span style={{ background: '#1677B8' }} />
              <span style={{ background: '#6D28D9' }} />
            </div>

            <div className="sponsor-ticket-body">
              <div className="sponsor-ticket-head">
                <span>LAKBAYPASS · SUPPORTER PASS</span>
                <span className="tabular">2026 ROADMAP</span>
              </div>

              <div className="sponsor-roadmap-label">What your coffee funds</div>

              <ul className="sponsor-roadmap-list">
                {ROADMAP_ITEMS.map((item) => (
                  <li key={item.title} className="sponsor-roadmap-row">
                    <span className="sponsor-roadmap-title">{item.title}</span>
                    <span className={`sponsor-status sponsor-status-${item.tone}`}>
                      {item.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Perforated Ticket Stub */}
            <div className="sponsor-perf" aria-hidden="true">
              <span className="sponsor-notch-left" />
              <span className="sponsor-perf-line" />
              <span className="sponsor-notch-right" />
            </div>

            <div className="sponsor-ticket-stub">
              <span className="tabular">
                {EXPRESSWAYS.length} Expressways · {ALL_GATES.length} Plazas · Free Forever
              </span>
              <a
                href={BUY_ME_A_COFFEE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="sponsor-stub-link"
              >
                <span>Buy Me a Coffee</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
