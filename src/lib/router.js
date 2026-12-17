import { useEffect, useState } from 'react';

function normalizePathname(raw) {
  if (!raw || raw === '/') return '/';
  const cleaned = raw.replace(/\/+$/, '');
  return cleaned || '/';
}

export function getCurrentLocationState() {
  if (typeof window === 'undefined') {
    return { pathname: '/', hash: '' };
  }
  return {
    pathname: normalizePathname(window.location.pathname),
    hash: window.location.hash || '',
  };
}

export function navigate(to, event) {
  if (
    event &&
    (event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey)
  ) {
    return;
  }

  if (typeof window === 'undefined') return;
  if (event) event.preventDefault();

  const url = new URL(to, window.location.origin);
  const nextPath = normalizePathname(url.pathname);
  const nextHash = url.hash || '';
  const currentPath = normalizePathname(window.location.pathname);

  if (nextPath !== currentPath || nextHash !== (window.location.hash || '')) {
    window.history.pushState({}, '', `${nextPath}${nextHash}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }

  if (nextHash) {
    const id = nextHash.slice(1);
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  } else {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

export function useLocationState() {
  const [loc, setLoc] = useState(getCurrentLocationState);

  useEffect(() => {
    const sync = () => setLoc(getCurrentLocationState());
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  return loc;
}
