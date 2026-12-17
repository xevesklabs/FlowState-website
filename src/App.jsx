import { useEffect, lazy, Suspense } from 'react';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Hero from './sections/Hero.jsx';
import Stats from './sections/Stats.jsx';
import Features from './sections/Features.jsx';
import Philosophy from './sections/Philosophy.jsx';
import Showcase from './sections/Showcase.jsx';
import Download from './sections/Download.jsx';
import Starfield from './components/Starfield.jsx';
import { useLocationState } from './lib/router.js';
import { websiteAnalytics } from './lib/analytics.js';

const DocsPage = lazy(() => import('./pages/DocsPage.jsx'));
const RoadmapPage = lazy(() => import('./pages/RoadmapPage.jsx'));
const FeedbackPage = lazy(() => import('./pages/FeedbackPage.jsx'));

function useScrollReveal(routeKey) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -50px 0px' },
    );

    const targets = document.querySelectorAll('.reveal:not(.visible)');
    targets.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [routeKey]);
}

function CursorAtmosphere() {
  useEffect(() => {
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia('(hover: hover)').matches
    ) {
      return;
    }

    const el = document.getElementById('cursor-glow');
    if (!el) return;

    let rafId;
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let currentX = mouseX;
    let currentY = mouseY;
    const ease = 0.06;

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const animate = () => {
      currentX += (mouseX - currentX) * ease;
      currentY += (mouseY - currentY) * ease;
      el.style.transform = `translate3d(calc(${currentX}px - 50vw), calc(${currentY}px - 50vh), 0)`;
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return <div id="cursor-glow" aria-hidden="true" />;
}

export default function App() {
  const { pathname, hash } = useLocationState();
  useScrollReveal(pathname);

  useEffect(() => {
    websiteAnalytics.trackPageView(pathname);
  }, [pathname]);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (pathname === '/' && hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        requestAnimationFrame(() =>
          target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' }),
        );
      }
      return;
    }
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname, hash]);

  let page = (
    <>
      <Hero />
      <Stats />
      <Features />
      <Philosophy />
      <Showcase />
      <Download />
    </>
  );

  if (pathname === '/docs') {
    page = <DocsPage slug="overview" />;
  } else if (pathname.startsWith('/docs/')) {
    const slug = pathname.slice('/docs/'.length);
    page = <DocsPage slug={slug} />;
  } else if (pathname === '/roadmap') {
    page = <RoadmapPage />;
  } else if (pathname === '/feedback') {
    page = <FeedbackPage />;
  }

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="grain-overlay" aria-hidden="true" />
      <CursorAtmosphere />
      <Starfield />

      <Navbar />

      <main id="main-content" tabIndex={-1}>
        <Suspense fallback={<div className="subpage-loading font-mono">Loading...</div>}>
          {page}
        </Suspense>
      </main>

      <Footer />
    </>
  );
}
