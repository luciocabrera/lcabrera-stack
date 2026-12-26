import type { FocusEvent, KeyboardEvent } from 'react';

import { useRef, useState } from 'react';

import type {
  AgendaHeaders,
  AgendaTarget,
} from '#ui/components/Agenda/Agenda.types';

import { AGENDA } from '#ui/components/Agenda/Agenda.constants';
import { readAgendaTargetKey } from '#ui/components/Agenda/utils/readAgendaTargetKey.util';
import { resolveAgendaFocusMove } from '#ui/components/Agenda/utils/resolveAgendaFocusMove.util';
import { resolveAgendaHeaderMove } from '#ui/components/Agenda/utils/resolveAgendaHeaderMove.util';

type UseAgendaRovingFocusArgs = {
  readonly cutKeys: ReadonlySet<string>;
  readonly headers: AgendaHeaders;
  readonly targets: readonly AgendaTarget[];
};

export const useAgendaRovingFocus = ({
  cutKeys,
  headers,
  targets,
}: UseAgendaRovingFocusArgs) => {
  const [focusedKey, setFocusedKey] = useState<string>();
  const [focusKey, setFocusKey] = useState<string>();
  const columnIndex = useRef<number>(undefined);
  const headerTargets = [...headers.days, ...headers.resources];
  const firstStop =
    targets.at(0) ?? headerTargets.find(({ key }) => cutKeys.has(key));
  const isHeadReachable = firstStop !== undefined;
  const tabStop = isHeadReachable
    ? ([...targets, ...headerTargets].find(({ key }) => key === focusedKey) ??
      firstStop)
    : undefined;

  const handleBlur = () => setFocusKey(undefined);

  const handleFocus = (event: FocusEvent<HTMLTableElement>) => {
    const key = readAgendaTargetKey(event.target);

    setFocusedKey(key);
    setFocusKey(key);
    columnIndex.current =
      [...targets, ...headers.resources].find(
        (candidate) => candidate.key === key,
      )?.columnIndex ?? columnIndex.current;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    if (event.altKey || event.defaultPrevented) return;

    const fromKey = readAgendaTargetKey(event.target);
    const current = targets.find(({ key }) => key === fromKey);
    const next =
      resolveAgendaHeaderMove({
        columnIndex: columnIndex.current,
        fromKey,
        headers,
        key: event.key,
        targets,
      }) ??
      (current &&
        resolveAgendaFocusMove({
          current,
          isRangeModifier: event.ctrlKey || event.metaKey,
          key: event.key,
          targets,
        }));

    if (next === undefined) return;

    event.preventDefault();

    for (const element of event.currentTarget.querySelectorAll<HTMLElement>(
      AGENDA.targetSelector,
    )) {
      if (readAgendaTargetKey(element) === next.key) element.focus();
    }
  };

  return {
    focusKey,
    gridProps: {
      onBlur: handleBlur,
      onFocus: handleFocus,
      onKeyDown: handleKeyDown,
    },
    isHeadReachable,
    tabStopKey: tabStop?.key,
  };
};
