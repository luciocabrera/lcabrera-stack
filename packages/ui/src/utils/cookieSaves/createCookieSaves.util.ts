import type { PersistCookieEntry } from '#ui/routing/actions/routing.types';

import { buildPersistCookieEntry } from '#ui/routing/actions/buildPersistCookieEntry.util';

type CookieSave = {
  readonly entries: readonly PersistCookieEntry[];
  readonly send: (entries: readonly PersistCookieEntry[]) => Promise<void>;
};

type SaveRun = {
  readonly hasOverlap: boolean;
  readonly inFlight: number;
  readonly send: CookieSave['send'];
  readonly values: ReadonlyMap<string, string>;
};

const toCookieValues = (entries: readonly PersistCookieEntry[]) =>
  entries.flatMap(({ key, value = '' }) =>
    key ? [[key, value] as const] : [],
  );

export const createCookieSaves = () => {
  const current: { run: SaveRun | undefined } = { run: undefined };

  const settle = () => {
    const { run } = current;

    if (run === undefined) {
      return;
    }

    if (run.inFlight > 1) {
      current.run = { ...run, inFlight: run.inFlight - 1 };
      return;
    }

    current.run = undefined;

    if (run.hasOverlap && run.values.size > 0) {
      save({
        entries: [...run.values].map(([key, value]) =>
          buildPersistCookieEntry({ key, value }),
        ),
        send: run.send,
      });
    }
  };

  const save = ({ entries, send }: CookieSave) => {
    const { run } = current;

    current.run = {
      hasOverlap: run !== undefined,
      inFlight: (run?.inFlight ?? 0) + 1,
      send,
      values: new Map([...(run?.values ?? []), ...toCookieValues(entries)]),
    };

    void send(entries).finally(settle);
  };

  return { save };
};
