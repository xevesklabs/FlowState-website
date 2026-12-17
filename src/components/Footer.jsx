import { useState } from 'react';
import { navigate } from '../lib/router.js';
import { RELEASE_TAG_URL } from '../lib/release.js';
import { websiteAnalytics } from '../lib/analytics.js';
import './Footer.css';

const navLinks = [
  { label: 'Features', href: '/#features' },
  { label: 'Download', href: '/#download' },
  { label: 'Docs', href: '/docs' },
  { label: 'Roadmap', href: '/roadmap' },
  { label: 'Feedback', href: '/feedback' },
  { label: 'Releases', href: RELEASE_TAG_URL, external: true },
];

export default function Footer() {
  const [optedOut, setOptedOut] = useState(() => websiteAnalytics.isOptedOut());
  const browserSignalBlocked = websiteAnalytics.isBlockedByBrowserSignal();

  const handleToggleOptOut = () => {
    const next = !optedOut;
    websiteAnalytics.setOptOut(next);
    setOptedOut(next);
  };

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <a
            href="/"
            className="footer__logo font-serif"
            onClick={(e) => navigate('/', e)}
          >
            <img src="/logo.png" alt="" width="18" height="27" />
            Flow<span style={{ color: 'var(--accent-primary)', fontStyle: 'italic' }}>State.</span>
          </a>
          <p className="footer__tagline">
            Local-first Windows productivity.<br />
            SQLite storage on your device, with user-controlled telemetry opt-out.
          </p>
          <div className="footer__privacy font-mono">
            {browserSignalBlocked ? (
              <span>Website analytics: Paused (DNT / GPC active)</span>
            ) : (
              <button
                type="button"
                className="footer__privacy-toggle"
                onClick={handleToggleOptOut}
                aria-pressed={optedOut}
              >
                {optedOut
                  ? 'Website analytics: Off (Re-enable)'
                  : 'Website analytics: Session-only (Opt out)'}
              </button>
            )}
            <span aria-hidden="true">·</span>
            <a
              href="/docs/privacy-and-backups"
              className="footer__privacy-link"
              onClick={(e) => navigate('/docs/privacy-and-backups', e)}
            >
              Privacy details
            </a>
          </div>
        </div>

        <nav className="footer__nav font-mono" aria-label="Footer navigation">
          {navLinks.map(({ label, href, external }) => (
            <a
              key={label}
              href={href}
              className="footer__link"
              {...(external
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : { onClick: (e) => navigate(href, e) })}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
