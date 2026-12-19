type OptionText = {
  readonly description: string;
  readonly label: string;
};

type WithOptionLabelsArgs<TValue extends string> = {
  readonly labels: Readonly<Record<TValue, OptionText>>;
  readonly options: readonly { readonly value: TValue }[];
};

export const withOptionLabels = <TValue extends string>({
  labels,
  options,
}: WithOptionLabelsArgs<TValue>) =>
  options.map(({ value }) => ({ ...labels[value], value }));
