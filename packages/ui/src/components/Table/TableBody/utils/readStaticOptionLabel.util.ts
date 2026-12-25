import type { FilterOptionsDescriptor } from '#ui/components/Table/Table.types';

type ReadStaticOptionLabelArgs = {
  readonly descriptor: FilterOptionsDescriptor | undefined;
  readonly value: unknown;
};

export const readStaticOptionLabel = ({
  descriptor,
  value,
}: ReadStaticOptionLabelArgs) => {
  if (descriptor?.kind !== 'static' || descriptor.labels === undefined) return;
  if (typeof value !== 'string' && typeof value !== 'number') return;

  const option = String(value);

  return Object.hasOwn(descriptor.labels, option)
    ? descriptor.labels[option]
    : undefined;
};
