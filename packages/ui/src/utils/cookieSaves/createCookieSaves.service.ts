import type { CookieSave, CookieSaveRun } from './cookieSaves.types';

import { addCookieSave } from './addCookieSave.util';
import { dropSearchParams } from './dropSearchParams.util';

type CreateCookieSavesArgs = {
  readonly readPage: () => string;
};

type SendCookieSaveArgs = {
  readonly isRepeat: boolean;
  readonly save: CookieSave;
};

export const createCookieSaves = ({ readPage }: CreateCookieSavesArgs) => {
  const current: { run: CookieSaveRun | undefined } = { run: undefined };

  const repeat = (run: CookieSaveRun) => {
    const entries =
      run.page === readPage() ? run.entries : dropSearchParams(run.entries);

    if (entries[0] !== undefined) {
      send({ isRepeat: true, save: { ...run, entries } });
    }
  };

  const settle = () => {
    const { run } = current;

    if (run === undefined) {
      return;
    }

    if (run.inFlight !== 1) {
      current.run = { ...run, inFlight: run.inFlight - 1 };
      return;
    }

    current.run = undefined;

    if (run.hasOverlap) {
      repeat(run);
    }
  };

  const send = ({ isRepeat, save }: SendCookieSaveArgs) => {
    const { entries, shouldRevalidate } = save;

    current.run = addCookieSave({ run: current.run, save });

    void Promise.allSettled([
      save.send({ entries, isRepeat, shouldRevalidate }),
    ]).then(settle);
  };

  return {
    save: (save: Omit<CookieSave, 'page'>) => {
      send({ isRepeat: false, save: { ...save, page: readPage() } });
    },
  };
};
