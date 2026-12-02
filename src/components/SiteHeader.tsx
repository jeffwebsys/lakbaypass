'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Coffee } from 'lucide-react';
import { BUY_ME_A_COFFEE_URL } from '@/lib/siteConfig';

export function BrandMark({
  inverted = false,
  size = 30,
}: {
  inverted?: boolean;
  size?: number;
}) {
  const strokeColor = inverted ? 'none' : '#D4D4D8';

  return (
    <svg
      width={size}
      height={Math.round(size * (38 / 40))}
      viewBox="0 0 40 38"
      fill="none"
      aria-hidden="true"
    >
      {/* Dual-color Philippine RFID crest */}
      <path
        d="M16 7C16 3.5 18.5 1.5 20.5 3.2C21.6 4.1 21.2 6.5 19.6 8.2H16V7Z"
        fill="#168052"
      />
      <path
        d="M19.5 8C20.7 4.5 24 3.6 25.3 5.6C26.2 7 24.6 9.1 22.5 9.8H19.5V8Z"
        fill="#1677B8"
      />

      {/* Cute rounded amber feet for perching */}
      <ellipse cx="14.5" cy="34.2" rx="3.4" ry="2.2" fill="#E9A92A" />
      <ellipse cx="25.5" cy="34.2" rx="3.4" ry="2.2" fill="#E9A92A" />

      {/* Chubby paper-white bird body */}
      <rect
        x="6.5"
        y="8"
        width="27"
        height="26"
        rx="13"
        fill="#FFFFFF"
        stroke={strokeColor}
        strokeWidth={inverted ? 0 : 1.2}
      />
      {/* Warm-grey cel-shaded lower belly */}
      <path
        d="M7.2 23.5C9.5 29.2 14.4 32.2 20 32.2C25.6 32.2 30.5 29.2 32.8 23.5C32.2 29.6 26.8 33.8 20 33.8C13.2 33.8 7.8 29.6 7.2 23.5Z"
        fill="#DDE0E6"
      />

      {/* Oversized driving goggle frames */}
      <circle cx="14" cy="18.6" r="7.2" fill="#CFCFD4" />
      <circle cx="26" cy="18.6" r="7.2" fill="#CFCFD4" />
      <rect x="17.8" y="16.8" width="4.4" height="3" rx="1.5" fill="#CFCFD4" />

      {/* White lenses */}
      <circle cx="14" cy="18.6" r="5.3" fill="#FFFFFF" />
      <circle cx="26" cy="18.6" r="5.3" fill="#FFFFFF" />

      {/* Alert dark eyes + catchlights */}
      <circle cx="15" cy="18.6" r="2" fill="#111111" />
      <circle cx="25" cy="18.6" r="2" fill="#111111" />
      <circle cx="14.4" cy="17.8" r="0.7" fill="#FFFFFF" />
      <circle cx="24.4" cy="17.8" r="0.7" fill="#FFFFFF" />

      {/* Warm amber beak */}
      <path
        d="M17.4 23.8C17.4 22.1 18.6 21 20 21C21.4 21 22.6 22.1 22.6 23.8C22.6 25.5 21.4 27.2 20 27.2C18.6 27.2 17.4 25.5 17.4 23.8Z"
        fill="#E9A92A"
      />
    </svg>
  );
}

export function LakbayWordmark({
  inverted = false,
  size = 'md',
}: {
  inverted?: boolean;
  size?: 'md' | 'sm';
}) {
  return (
    <span
      className="lakbay-logo-lockup"
      data-inverted={inverted ? 'true' : 'false'}
      data-size={size}
    >
      <span className="lakbay-logo-main">Lakbay</span>
      <span className="lakbay-logo-pass-wrap">
        <span className="lakbay-logo-bird" aria-hidden="true">
          <BrandMark inverted={inverted} size={size === 'sm' ? 22 : 25} />
        </span>
        <span className="lakbay-logo-pass-pill">Pass</span>
      </span>
    </span>
  );
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <div className="wrap header-inner">
          <Link href="/" className="brand-link" aria-label="LakbayPass home">
            <LakbayWordmark />
          </Link>

          <nav className="nav" aria-label="Main">
            <Link href="/#features">Features</Link>
            <Link href="/#corridors">Corridors</Link>
            <Link href="/app">Web App</Link>
            <a
              href={BUY_ME_A_COFFEE_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Sponsor
            </a>
          </nav>

          <div className="header-actions">
            <Link href="/app" className="notch notch-sm header-desktop-cta">
              Open Web App
            </Link>

            <button
              type="button"
              className="menu-button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <svg width="18" height="12" viewBox="0 0 18 12" fill="none" aria-hidden="true">
                {menuOpen ? (
                  <>
                    <path d="M2 1L16 11" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                    <path d="M16 1L2 11" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                  </>
                ) : (
                  <>
                    <path d="M1 2.5H17" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                    <path d="M1 9.5H17" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div className="mobile-nav" data-open={menuOpen ? 'true' : 'false'}>
        <a
          href="#features"
          className="mobile-nav-link"
          onClick={() => setMenuOpen(false)}
        >
          <span>Features</span>
          <ArrowRight size={16} />
        </a>
        <a
          href="#corridors"
          className="mobile-nav-link"
          onClick={() => setMenuOpen(false)}
        >
          <span>Corridors</span>
          <ArrowRight size={16} />
        </a>
        <Link
          href="/app"
          className="mobile-nav-link"
          onClick={() => setMenuOpen(false)}
        >
          <span>Web App (Free)</span>
          <ArrowRight size={16} />
        </Link>
        <a
          href={BUY_ME_A_COFFEE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mobile-nav-link"
          onClick={() => setMenuOpen(false)}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
            <Coffee size={15} />
            Buy Me a Coffee
          </span>
          <ArrowRight size={16} />
        </a>
        <Link
          href="/app"
          className="notch mobile-nav-cta"
          onClick={() => setMenuOpen(false)}
        >
          Open LakbayPass Web
        </Link>
      </div>
    </>
  );
}
