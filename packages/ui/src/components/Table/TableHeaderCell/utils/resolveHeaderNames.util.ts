import type { TableColumn } from '#ui/components/Table/Table.types';
import type { Translations } from '#ui/contexts/TranslationsContext';

import { withMeasureName } from '#ui/components/Table/utils/withMeasureName.util';

type ResolveHeaderNamesArgs<TData> = {
  readonly column: TableColumn<TData>;
  readonly hasColumnHeading: boolean | undefined;
  readonly locale: string;
  readonly translations: Pick<
    Translations,
    'aggregates' | 'grouping' | 'table'
  >;
};

/** What a header cell shows, what its controls call it, and the accessible name of a measure. */
export const resolveHeaderNames = <TData>({
  column,
  hasColumnHeading,
  locale,
  translations,
}: ResolveHeaderNamesArgs<TData>) => {
  const { headerGroupLabel, label } = column;

  if (headerGroupLabel === undefined) {
    return { ariaLabel: undefined, controlsLabel: label, label };
  }

  if (hasColumnHeading !== true) {
    return {
      ariaLabel: `${headerGroupLabel} ${label}`,
      controlsLabel: label,
      label,
    };
  }

  const { label: name } = withMeasureName({ column, locale, translations });

  return { ariaLabel: name, controlsLabel: name, label: headerGroupLabel };
};
