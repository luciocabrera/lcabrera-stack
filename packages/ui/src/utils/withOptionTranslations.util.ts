type OptionText = {
  readonly description: string;
  readonly label: string;
};

type WithOptionTranslationsArgs<TValue extends string> = {
  readonly options: readonly { readonly value: TValue }[];
  readonly translations: Readonly<Record<TValue, OptionText>>;
};

export const withOptionTranslations = <TValue extends string>({
  options,
  translations,
}: WithOptionTranslationsArgs<TValue>) =>
  options.map(({ value }) => ({ ...translations[value], value }));
