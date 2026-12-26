import type { CookieSave, CookieSaveRun } from './cookieSaves.types';

import { dropSearchParams } from './dropSearchParams.util';

type AddCookieSaveArgs = {
  readonly run: CookieSaveRun | undefined;
  readonly save: CookieSave;
};

export const addCookieSave = ({ run, save }: AddCookieSaveArgs) => {
  if (run === undefined) {
    return { ...save, hasOverlap: false, inFlight: 1 };
  }

  const earlier =
    run.page === save.page ? run.entries : dropSearchParams(run.entries);
  const kept = earlier.filter((entry) =>
    save.entries.every(
      ({ key, searchParamKey }) =>
        !(key === entry.key && searchParamKey === entry.searchParamKey),
    ),
  );

  return {
    ...save,
    entries: [...kept, ...save.entries],
    hasOverlap: true,
    inFlight: run.inFlight + 1,
    shouldRevalidate: run.shouldRevalidate || save.shouldRevalidate,
  };
};
