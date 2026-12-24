import type {
  StaticFilterOptionsDescriptor,
  TableColumn,
} from '#ui/components/Table/Table.types';

type StaticFilterOption = {
  readonly label: string;
  readonly value: string;
};

type StaticFilterOptions<TData> = Pick<
  TableColumn<TData>,
  'filterOptionsDescriptor'
>;

export const createStaticFilterOptions = <TData>(
  options: readonly (StaticFilterOption | string)[],
): StaticFilterOptions<TData> => {
  const labelled = options.filter((option) => typeof option !== 'string');
  const labels =
    labelled.length === 0
      ? undefined
      : Object.fromEntries(labelled.map(({ label, value }) => [value, label]));

  return {
    filterOptionsDescriptor: {
      kind: 'static',
      ...(labels !== undefined && { labels }),
      values: options.map((option) =>
        typeof option === 'string' ? option : option.value,
      ),
    } satisfies StaticFilterOptionsDescriptor,
  };
};
