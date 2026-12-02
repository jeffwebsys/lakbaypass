'use client';

import Link from 'next/link';
import { BUY_ME_A_COFFEE_URL, SITE_DOMAIN, SITE_EMAIL } from '@/lib/siteConfig';
import { LakbayWordmark } from './SiteHeader';

export function SiteFooter() {
  return (
    <footer className="on-black site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <a
              href="#top"
              className="brand-link"
              aria-label="LakbayPass home"
              style={{ color: 'var(--on-black)' }}
            >
              <LakbayWordmark inverted size="md" />
            </a>
            <p>
              Every peso before the toll gate — free Philippine expressway
              routing, RFID splits, and Ambagan budgets on the web.
            </p>
          </div>

          <div className="footer-col">
            <h4>Product</h4>
            <ul>
              <li>
                <Link href="/app">Web App</Link>
              </li>
              <li>
                <Link href="/app?tab=boards">Toll Boards</Link>
              </li>
              <li>
                <Link href="/app?tab=budget">Ambagan Budget</Link>
              </li>
              <li>
                <a href="#features">Features</a>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Popular Routes</h4>
            <ul>
              <li>
                <Link href="/routes/manila-to-baguio">Manila → Baguio</Link>
              </li>
              <li>
                <Link href="/routes/manila-to-batangas">Manila → Batangas</Link>
              </li>
              <li>
                <Link href="/routes/alabang-to-tagaytay">Alabang → Tagaytay</Link>
              </li>
              <li>
                <Link href="/routes/cebu-to-mactan">Cebu → Mactan</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Networks</h4>
            <ul>
              <li>
                <Link href="/#corridors">Autosweep (SMC)</Link>
              </li>
              <li>
                <Link href="/#corridors">Easytrip (MPTC)</Link>
              </li>
              <li>
                <Link href="/#corridors">CCLEX (Cebu)</Link>
              </li>
              <li>
                <Link href="/#faq">2026 TRB FAQ</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Support</h4>
            <ul>
              <li>
                <a
                  href={BUY_ME_A_COFFEE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Buy Me a Coffee
                </a>
              </li>
              <li>
                <Link href="/#waitlist">Sponsor &amp; Roadmap</Link>
              </li>
              <li>
                <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 LakbayPass · {SITE_DOMAIN}</span>
          <span>
            Toll figures use curated 2026 TRB reference matrices for trip planning.
            Not affiliated with SMC Infrastructure, MPTC, or TRB.
          </span>
        </div>
      </div>
    </footer>
  );
}
