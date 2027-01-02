import type { QuickFilterChoice } from '#ui/components/Table/TableQuickFilters/TableQuickFilters.types';
import type { GlobalTableDisplayPreferences } from '#ui/types/globalSettings.types';

import { withTableChoice } from '#ui/utils/globalSettings/withTableChoice.util';

type HasSameKeysArgs = {
  readonly left: readonly string[];
  readonly right: readonly string[];
};

type ToQuickFiltersPatchArgs = {
  readonly current: readonly QuickFilterChoice[];
  readonly defaults: readonly QuickFilterChoice[];
  readonly draft: readonly QuickFilterChoice[];
  readonly key: string | undefined;
  readonly saved: GlobalTableDisplayPreferences['quickFilters'];
};

const listShownKeys = (choices: readonly QuickFilterChoice[]) =>
  choices.filter(({ isShown }) => isShown).map(({ columnKey }) => columnKey);

const hasSameKeys = ({ left, right }: HasSameKeysArgs) =>
  left.length === right.length &&
  left.every((columnKey, index) => columnKey === right[index]);

export const toQuickFiltersPatch = ({
  current,
  defaults,
  draft,
  key,
  saved,
}: ToQuickFiltersPatchArgs): GlobalTableDisplayPreferences => {
  const chosen = listShownKeys(draft);

  if (
    key === undefined ||
    hasSameKeys({ left: chosen, right: listShownKeys(current) })
  )
    return {};

  return {
    quickFilters: withTableChoice({
      choice: hasSameKeys({ left: chosen, right: listShownKeys(defaults) })
        ? undefined
        : chosen,
      key,
      saved,
    }),
  };
};
