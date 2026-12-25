import type { FocusEvent, KeyboardEvent } from 'react';

import { useState } from 'react';

import type { AgendaTarget } from '#ui/components/Agenda/Agenda.types';

import { AGENDA } from '#ui/components/Agenda/Agenda.constants';
import { readAgendaTargetKey } from '#ui/components/Agenda/utils/readAgendaTargetKey.util';
import { resolveAgendaFocusMove } from '#ui/components/Agenda/utils/resolveAgendaFocusMove.util';

type UseAgendaRovingFocusArgs = {
  readonly targets: readonly AgendaTarget[];
};

export const useAgendaRovingFocus = ({ targets }: UseAgendaRovingFocusArgs) => {
  const [focusedKey, setFocusedKey] = useState<string>();
  const tabStop =
    targets.find(({ key }) => key === focusedKey) ?? targets.at(0);

  const handleFocus = (event: FocusEvent<HTMLTableElement>) => {
    const key = readAgendaTargetKey(event.target);

    if (key !== undefined) setFocusedKey(key);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const current = targets.find(
      ({ key }) => key === readAgendaTargetKey(event.target),
    );

    if (current === undefined || event.altKey || event.defaultPrevented) return;

    const next = resolveAgendaFocusMove({
      current,
      isRangeModifier: event.ctrlKey || event.metaKey,
      key: event.key,
      targets,
    });

    if (next === undefined) return;

    event.preventDefault();

    for (const element of event.currentTarget.querySelectorAll<HTMLElement>(
      AGENDA.targetSelector,
    )) {
      if (readAgendaTargetKey(element) === next.key) element.focus();
    }
  };

  return {
    gridProps: { onFocus: handleFocus, onKeyDown: handleKeyDown },
    tabStopKey: tabStop?.key,
  };
};
