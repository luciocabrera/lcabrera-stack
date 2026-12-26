import type { PersistCookieEntry } from '#ui/routing/actions/routing.types';

export type CookieSave = {
  readonly entries: readonly PersistCookieEntry[];
  readonly page: string;
  readonly send: (request: CookieSaveRequest) => Promise<void>;
  readonly shouldRevalidate: boolean;
};

export type CookieSaveRequest = {
  readonly entries: readonly PersistCookieEntry[];
  readonly isRepeat: boolean;
  readonly shouldRevalidate: boolean;
};

export type CookieSaveRun = CookieSave & {
  readonly hasOverlap: boolean;
  readonly inFlight: number;
};
