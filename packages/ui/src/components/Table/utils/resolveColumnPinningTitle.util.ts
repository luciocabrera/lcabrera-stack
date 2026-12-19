import type { Translations } from '#ui/contexts/TranslationsContext';

import type { TableColumnLayoutLock } from '../Table.types';

type ResolveColumnPinningTitleArgs = {
  readonly layoutLock: TableColumnLayoutLock | undefined;
  readonly translations: Pick<Translations, 'columnLayoutLocks' | 'table'>;
};

export const resolveColumnPinningTitle = ({
  layoutLock,
  translations,
}: ResolveColumnPinningTitleArgs) => {
  if (layoutLock === undefined) return;

  const reason = translations.columnLayoutLocks[layoutLock];

  return layoutLock === 'group-key'
    ? translations.table.cannotPin(reason)
    : translations.table.wholeBand(reason);
};
