import type { TableQuickAction } from '#ui/components/Table/Table.types';
import type { TablePresentation } from '#ui/components/Table/utils/resolveTablePresentation.util';
import type { GlobalTableDisplayPreferences } from '#ui/types/globalSettings.types';

import { withTableChoice } from '#ui/utils/globalSettings/withTableChoice.util';

import type { TableDrawerChoicesState } from '../TableDrawerContext.types';

type HasSameActionsArgs = {
  readonly left: readonly TableQuickAction[];
  readonly right: readonly TableQuickAction[];
};

type PickActionsArgs = {
  readonly offered: readonly TableQuickAction[];
  readonly picked: readonly TableQuickAction[];
};

type TableChoices = Omit<TableDrawerChoicesState, 'quickFilters'>;

type ToTableChoicesPatchArgs = {
  readonly current: TableChoices;
  readonly draft: TableChoices;
  readonly presentation: Pick<
    TablePresentation,
    | 'offeredActions'
    | 'quickActionDefaults'
    | 'quickActionsKey'
    | 'sortSignKey'
    | 'viewMode'
    | 'viewSwitchKey'
  >;
  readonly saved: GlobalTableDisplayPreferences;
};

const hasSameActions = ({ left, right }: HasSameActionsArgs) => {
  const rightActions = new Set(right);

  return (
    left.length === right.length &&
    left.every((action) => rightActions.has(action))
  );
};

const pickActions = ({ offered, picked }: PickActionsArgs) => {
  const pickedActions = new Set(picked);

  return offered.filter((action) => pickedActions.has(action));
};

export const toTableChoicesPatch = ({
  current,
  draft,
  presentation: {
    offeredActions,
    quickActionDefaults,
    quickActionsKey,
    sortSignKey,
    viewMode,
    viewSwitchKey,
  },
  saved,
}: ToTableChoicesPatchArgs): GlobalTableDisplayPreferences => ({
  ...(viewSwitchKey !== undefined &&
    draft.view !== current.view && {
      views: withTableChoice({
        choice: draft.view === viewMode ? undefined : draft.view,
        key: viewSwitchKey,
        saved: saved.views,
      }),
    }),
  ...(sortSignKey !== undefined &&
    draft.areSortSignsShown !== current.areSortSignsShown && {
      sortSigns: withTableChoice<'hidden'>({
        choice: draft.areSortSignsShown ? undefined : 'hidden',
        key: sortSignKey,
        saved: saved.sortSigns,
      }),
    }),
  ...(quickActionsKey !== undefined &&
    !hasSameActions({
      left: draft.quickActions,
      right: current.quickActions,
    }) && {
      quickActions: withTableChoice({
        choice: hasSameActions({
          left: draft.quickActions,
          right: pickActions({
            offered: offeredActions,
            picked: quickActionDefaults,
          }),
        })
          ? undefined
          : draft.quickActions,
        key: quickActionsKey,
        saved: saved.quickActions,
      }),
    }),
});
