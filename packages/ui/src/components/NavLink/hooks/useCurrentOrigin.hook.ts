import { useIsHydrated } from '#ui/hooks/useIsHydrated.hook';

export const useCurrentOrigin = () =>
  useIsHydrated() ? globalThis.location.origin : undefined;
