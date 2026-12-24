import type { FilterOptionsDescriptor } from '#ui/components/Table/Table.types';

export const toStaticFilterOptionLabels = (
  descriptor: FilterOptionsDescriptor | undefined,
) => {
  if (descriptor?.kind !== 'static' || descriptor.labels === undefined) {
    return;
  }

  const { labels, values } = descriptor;
  const toLabel = (value: string) =>
    (Object.hasOwn(labels, value) ? labels[value] : undefined) ?? value;

  return {
    options: values.map((value) => ({ label: toLabel(value), value })),
    toLabel,
  };
};
