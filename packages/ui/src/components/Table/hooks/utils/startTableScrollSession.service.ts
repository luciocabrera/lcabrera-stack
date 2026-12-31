import type { Location } from 'react-router';

import { holdContainerOffset } from '#ui/utils/scroll/holdContainerOffset.util';

import type { TableScrollMemory } from './createTableScrollMemory.util';

type StartTableScrollSessionArgs = {
  readonly box: HTMLElement;
  readonly location: Location;
  readonly memory: TableScrollMemory;
  readonly onRestore?: (restored: { readonly top: number }) => void;
  readonly readLoadPhase: () => TableLoadPhase;
  readonly signature: string;
};

type TableLoadPhase = 'first-load' | 'loaded' | 'refresh';

export const startTableScrollSession = ({
  box,
  location,
  memory,
  onRestore,
  readLoadPhase,
  signature,
}: StartTableScrollSessionArgs) => {
  const table = memory.claimTable({ box, signature });
  const restoredTop = memory.readOffset({ location, table });
  const listening = new AbortController();
  let isRestoredLoad =
    restoredTop !== undefined && readLoadPhase() !== 'loaded';
  let stopHolding: (() => void) | undefined;

  const save = () => {
    const phase = readLoadPhase();

    if (stopHolding || phase === 'refresh') return;

    memory.saveOffset({
      isSettled: phase === 'loaded',
      location,
      table,
      top: box.scrollTop,
    });
  };

  const letGo = () => {
    stopHolding?.();
    stopHolding = undefined;
  };

  if (restoredTop !== undefined) {
    box.scrollTop = restoredTop;
    onRestore?.({ top: box.scrollTop });
  }

  if (restoredTop) {
    stopHolding = holdContainerOffset({
      container: box,
      onRelease: () => {
        stopHolding = undefined;
        save();
      },
      pointerTarget: box,
      top: restoredTop,
    });
  } else {
    save();
  }

  box.addEventListener('scroll', save, { signal: listening.signal });

  return {
    end: () => {
      letGo();
      listening.abort();
      memory.releaseTable(box);
    },
    letGo,
    save,
    takeRestoredLoad: () => {
      const isTaken = isRestoredLoad;

      isRestoredLoad = false;

      return isTaken;
    },
  };
};

export type TableScrollSession = ReturnType<typeof startTableScrollSession>;
