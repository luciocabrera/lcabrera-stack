/**
 * The key of the theme a reader picked since the page loaded, for `<html>` and the providers alike.
 * `AppDocument` renders outside the providers, so no context reaches both. Only a pick writes it,
 * and a pick happens in a browser, so a server never holds one reader's theme for the next.
 */

const listeners = new Set<() => void>();

const picked = new Map<'theme', string>();

const notify = () => {
  for (const listener of listeners) listener();
};

export const pickedThemeStore = {
  clear: () => {
    picked.clear();
    notify();
  },
  get: () => picked.get('theme'),
  getServerSnapshot: (): string | undefined => undefined,
  set: (themeKey: string) => {
    picked.set('theme', themeKey);
    notify();
  },
  subscribe: (listener: () => void) => {
    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  },
};
