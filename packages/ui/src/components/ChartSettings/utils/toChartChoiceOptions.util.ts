type ToChartChoiceOptionsArgs<TValue extends string> = {
  readonly translations: Readonly<Record<TValue, string>>;
  readonly values: readonly TValue[];
};

export const toChartChoiceOptions = <TValue extends string>({
  translations,
  values,
}: ToChartChoiceOptionsArgs<TValue>) =>
  values.map((value) => ({ label: translations[value], value }));
