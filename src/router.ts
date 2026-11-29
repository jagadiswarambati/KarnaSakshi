import { useEffect, useState } from 'react';

export type AppRoute = '/' | '/demo';

/**
 * Normalize a pathname to one of the two supported routes.
 */
export function normalizeRoute(pathname: string): AppRoute {
  return pathname === '/demo' ? '/demo' : '/';
}

/**
 * Navigate using the browser History API without reloading the document.
 */
export function navigate(to: AppRoute): void {
  if (window.location.pathname === to) return;
  window.history.pushState({}, '', to);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

/**
 * Subscribe to History API route changes for '/' and '/demo'.
 */
export function useRoute(): [AppRoute, (to: AppRoute) => void] {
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
