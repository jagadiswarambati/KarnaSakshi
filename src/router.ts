import { useEffect, useState } from 'react';

export type AppRoute = '/' | '/demo';

/**
 * Normalize a pathname to one of the two supported routes.
 */
export function normalizeRoute(pathname: string): AppRoute {
  return pathname === '/demo' ? '/demo' : '/';
}

/**
 * Navigate using the browser History API. Uses document.startViewTransition
 * when available and motion is enabled, falling back cleanly without blocking.
 */
export function navigate(to: AppRoute, options?: { calm?: boolean }): void {
  if (window.location.pathname === to) return;

  const updateHistory = () => {
    window.history.pushState({}, '', to);
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo(0, 0);
  };

  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };
  const reduced =
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  if (!options?.calm && !reduced && typeof doc.startViewTransition === 'function') {
    doc.startViewTransition(updateHistory);
  } else {
    updateHistory();
  }
}

/**
 * Subscribe to History API route changes for '/' and '/demo'.
 */
export function useRoute(): [
  AppRoute,
  (to: AppRoute, options?: { calm?: boolean }) => void
] {
  const [route, setRoute] = useState<AppRoute>(() =>
    normalizeRoute(window.location.pathname)
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  return [route, navigate];
}
