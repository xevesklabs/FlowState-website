import { useState, useEffect, useRef } from 'react';
import { endpoints } from '../lib/api.js';
import { navigate, useLocationState } from '../lib/router.js';
import { websiteAnalytics } from '../lib/analytics.js';
import './Navbar.css';

const navLinks = [
  { label: 'Features', href: '/#features', match: null },
  { label: 'Showcase', href: '/#showcase', match: null },
  { label: 'Docs', href: '/docs', match: '/docs' },
  { label: 'Roadmap', href: '/roadmap', match: '/roadmap' },
  { label: 'Feedback', href: '/feedback', match: '/feedback' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const hamburgerRef = useRef(null);
  const { pathname } = useLocationState();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        hamburgerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const isRouteActive = (match) => {
    if (!match) return false;
    return pathname === match || pathname.startsWith(`${match}/`);
  };

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar__inner container">
        {/* Logo */}
        <a
          href="/"
          className="navbar__logo"
          aria-label="FlowState home"
          onClick={(e) => navigate('/', e)}
        >
          <img src="/logo.png" alt="FlowState Icon" className="navbar__logo-icon" />
          <span className="navbar__logo-text">Flow<span className="navbar__logo-accent">State.</span></span>
        </a>

        {/* Desktop nav links */}
        <nav className="navbar__links" aria-label="Main navigation">
          {navLinks.map(({ label, href, match }) => {
            const active = isRouteActive(match);
            return (
              <a
                key={label}
                href={href}
                className={`navbar__link ${active ? 'navbar__link--active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={(e) => navigate(href, e)}
              >
                {label}
              </a>
            );
          })}
        </nav>

        {/* CTA */}
        <a
          href={endpoints.downloadWindows}
          className="btn btn-primary navbar__cta"
          onClick={() => websiteAnalytics.handleInstallerLinkClick('exe', 'navbar')}
          aria-label="Download FlowState v1.0.0 for Windows"
        >
          ✦ Download v1.0
        </a>

        {/* Mobile hamburger */}
        <button
          ref={hamburgerRef}
          type="button"
          className={`navbar__hamburger ${menuOpen ? 'is-open' : ''}`}
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          aria-controls="navbar-mobile-drawer"
        >
          <span /><span /><span />
        </button>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div id="navbar-mobile-drawer" className="navbar__mobile-menu">
          {navLinks.map(({ label, href, match }) => {
            const active = isRouteActive(match);
            return (
              <a
                key={label}
                href={href}
                className={`navbar__mobile-link ${active ? 'navbar__mobile-link--active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={(e) => {
                  setMenuOpen(false);
                  navigate(href, e);
                }}
              >
                {label}
              </a>
            );
          })}
          <a
            href={endpoints.downloadWindows}
            className="btn btn-primary"
            style={{ marginTop: '1rem', justifyContent: 'center' }}
            onClick={() => {
              websiteAnalytics.handleInstallerLinkClick('exe', 'navbar_mobile');
              setMenuOpen(false);
            }}
          >
            ✦ Download for Windows
          </a>
        </div>
      )}
    </header>
  );
}
