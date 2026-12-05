import { useSyncExternalStore } from 'react';

/** Matches Tailwind's `md` breakpoint: below it the UI uses the phone layout. */
export const MOBILE_MEDIA_QUERY = '(max-width: 767px)';
export const COARSE_POINTER_MEDIA_QUERY = '(pointer: coarse)';

function getMatch(query: string): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(query).matches;
}

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        return () => {};
      }
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    () => getMatch(query),
    () => false,
  );
}

export function useIsMobile(): boolean {
  return useMediaQuery(MOBILE_MEDIA_QUERY);
}

/** True on touch-first devices, where keyboard shortcuts and hover hints don't apply. */
export function useIsCoarsePointer(): boolean {
  return useMediaQuery(COARSE_POINTER_MEDIA_QUERY);
}
