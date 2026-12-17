import { useState } from 'react';
import { Monitor, BookOpen, Compass, MessageSquare } from 'lucide-react';
import { endpoints } from '../lib/api.js';
import { MSI_DOWNLOAD_URL, RELEASE_TAG_URL, RELEASE_VERSION } from '../lib/release.js';
import { navigate } from '../lib/router.js';
import { useDownloadCount } from '../hooks/useDownloadCount.js';
import { websiteAnalytics } from '../lib/analytics.js';
import './Download.css';

const resourceCards = [
  {
    icon: Monitor,
    label: 'Windows 10 / 11 (x64)',
    tag: `v${RELEASE_VERSION} available now · .exe & .msi`,
    href: null,
  },
  {
    icon: BookOpen,
    label: 'Documentation & Setup',
    tag: 'Features, backups, privacy & SmartScreen',
    href: '/docs',
  },
  {
    icon: Compass,
    label: 'Public Roadmap',
    tag: 'Post-1.0 stability & feedback priorities',
    href: '/roadmap',
  },
  {
    icon: MessageSquare,
    label: 'Feedback & Bug Reports',
    tag: 'Report bugs or suggestions publicly',
    href: '/feedback',
  },
];

export default function Download() {
  const { count } = useDownloadCount();
  const [hover, setHover] = useState(false);

  return (
    <section className="download" id="download" aria-label="Download FlowState">
      <div className="download__glow" aria-hidden="true" />

      <div className="container download__inner">
        <h2 className="download__heading font-serif reveal">
          Ready to get in the <span className="download__heading-secondary">flow?</span>
        </h2>

        <div className="download__layout reveal reveal-delay-1">
          {/* Product Card */}
          <div className="download__card">
            <div className="download__card-header font-mono">
              FLOWSTATE v{RELEASE_VERSION} · WINDOWS X64
            </div>

            <div className="download__card-body">
              <p className="download__card-desc">
                Windows desktop productivity workspace
              </p>

              <ul className="download__features">
                <li><span className="check">✓</span> Local SQLite storage + JSON backups</li>
                <li><span className="check">✓</span> No account or subscription</li>
                <li><span className="check">✓</span> Telemetry opt-out in Settings</li>
                <li><span className="check">✓</span> Free signed in-app updates</li>
              </ul>

              <a
                href={endpoints.downloadWindows}
                className="btn btn-primary download__cta"
                onClick={() => websiteAnalytics.handleInstallerLinkClick('exe', 'download')}
                onMouseEnter={() => setHover(true)}
                onMouseLeave={() => setHover(false)}
                aria-label={`Download FlowState v${RELEASE_VERSION} Windows installer`}
              >
                <span className="cta-icon">✦</span>
                <span className="cta-text" style={{ marginLeft: '8px' }}>
                  {hover ? 'Download Windows (.exe)' : `Download FlowState v${RELEASE_VERSION}`}
                </span>
              </a>

              <div className="download__alt-links font-mono">
                <a
                  href={MSI_DOWNLOAD_URL}
                  className="download__alt-link"
                  onClick={() => websiteAnalytics.handleInstallerLinkClick('msi', 'download')}
                >
                  Windows Installer (.msi)
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href={RELEASE_TAG_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="download__alt-link"
                >
                  Release Assets
                </a>
              </div>

              {count !== null && (
                <p
                  className="download__count font-mono"
                  title="Recorded Windows (.exe) installer downloads via FlowState API"
                >
                  {count.toLocaleString()} Windows (.exe) downloads
                </p>
              )}

              <p className="download__smartscreen">
                Unsigned Windows v1.0.0 installer — if SmartScreen prompts, select{' '}
                <strong>More info → Run anyway</strong>.{' '}
                <a
                  href="/docs/installation"
                  className="download__inline-link"
                  onClick={(e) => navigate('/docs/installation', e)}
                >
                  Install guide
                </a>
              </p>
            </div>
          </div>

          {/* Resources & Platform Panel */}
          <div className="download__platforms">
            {resourceCards.map(({ icon: Icon, label, tag, href }) => {
              const content = (
                <>
                  <div className="platform-item__icon">
                    <Icon size={18} strokeWidth={1.5} />
                  </div>
                  <div className="platform-item__text">
                    <span className="platform-item__label">{label}</span>
                    <span className="platform-item__tag font-mono">{tag}</span>
                  </div>
                </>
              );

              if (!href) {
                return (
                  <div key={label} className="platform-item platform-item--active">
                    {content}
                  </div>
                );
              }

              return (
                <a
                  key={label}
                  href={href}
                  onClick={(e) => navigate(href, e)}
                  className="platform-item platform-item--link"
                >
                  {content}
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
