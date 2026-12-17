import { useState, useRef, useEffect } from 'react';
import { BookOpen } from 'lucide-react';
import { endpoints } from '../lib/api.js';
import { navigate } from '../lib/router.js';
import { websiteAnalytics } from '../lib/analytics.js';
import { FlowStateWindow } from '../components/showcase/FlowStateWindow.jsx';
import './Hero.css';

export default function Hero() {
  const mockupRef = useRef(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [isInteracting, setIsInteracting] = useState(false);
  const [activeScreen, setActiveScreen] = useState('dashboard');

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (
        isInteracting ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        !window.matchMedia('(hover: hover)').matches
      ) {
        return;
      }
      if (!mockupRef.current) return;

      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 3;
      const y = (e.clientY / innerHeight - 0.5) * -3;

      setRotation({ x: y, y: x });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isInteracting]);

  const effectiveRotation = isInteracting ? { x: 0, y: 0 } : rotation;

  return (
    <section className="hero" id="hero" aria-label="Hero">
      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="hero__eyebrow font-mono reveal">
            FlowState v1.0.0 · Local-first productivity for Windows
          </p>

          <h1 className="hero__headline font-serif reveal reveal-delay-1">
            Your focus,<br />
            <span className="hero__headline-secondary">uninterrupted.</span>
          </h1>

          <p className="hero__subheadline reveal reveal-delay-2">
            FlowState is a local-first desktop productivity workspace.<br />
            Plan tasks, track habits, connect notes, and run focused sessions — stored in local SQLite on your device.
          </p>

          <div className="hero__cta-group reveal reveal-delay-3">
            <a
              href={endpoints.downloadWindows}
              className="btn btn-primary hero__cta-download"
              onClick={() => websiteAnalytics.handleInstallerLinkClick('exe', 'hero')}
              aria-label="Download FlowState v1.0.0 for Windows"
            >
              <span className="cta-icon">✦</span>
              <span className="cta-text">Download for Windows</span>
            </a>
            <a
              href="/docs"
              className="btn btn-ghost"
              onClick={(e) => navigate('/docs', e)}
              aria-label="Read FlowState v1.0.0 documentation"
            >
              <span className="cta-text">Read Documentation</span>
              <BookOpen size={14} strokeWidth={1.5} className="cta-icon-secondary" />
            </a>
          </div>

          <div className="hero__trust reveal reveal-delay-4 font-mono">
            <span>Windows 10/11 (x64)</span>
            <span className="hero__trust-dot" />
            <span>Local SQLite</span>
            <span className="hero__trust-dot" />
            <span>No Account Required</span>
            <span className="hero__trust-dot" />
            <span>Free</span>
          </div>
        </div>

        <div
          className="hero__mockup-wrapper reveal reveal-delay-3"
          aria-label="Interactive FlowState v1.0.0 workspace preview"
          onMouseEnter={() => setIsInteracting(true)}
          onMouseLeave={() => setIsInteracting(false)}
          onFocusCapture={() => setIsInteracting(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) {
              setIsInteracting(false);
            }
          }}
        >
          <div
            className="hero__mockup-frame"
            ref={mockupRef}
            style={{
              transform: `perspective(1200px) rotateX(${effectiveRotation.x}deg) rotateY(${effectiveRotation.y}deg) translateY(${effectiveRotation.x * 1.5}px)`,
            }}
          >
            <FlowStateWindow
              activeScreen={activeScreen}
              onScreenChange={setActiveScreen}
              variant="hero"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
