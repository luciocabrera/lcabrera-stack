type PreviewField = {
  readonly key: string;
  readonly name: string;
  readonly value: string;
};

type ToPreviewFieldsArgs = {
  readonly formData: FormData;
  readonly language: string | undefined;
  readonly languageFieldName: string;
  readonly page: string;
  readonly pageFieldName: string;
};

const isTextEntry = (
  entry: [string, FormDataEntryValue],
): entry is [string, string] => typeof entry[1] === 'string';

export const toPreviewFields = ({
  formData,
  language,
  languageFieldName,
  page,
  pageFieldName,
}: ToPreviewFieldsArgs) => {
  const languageEntries: readonly (readonly [string, string])[] =
    language === undefined ? [] : [[languageFieldName, language]];
  const occurrences = new Map<string, number>();
  const fields: PreviewField[] = [];

  for (const [name, value] of [
    ...[...formData].filter(isTextEntry),
    [pageFieldName, page] as const,
    ...languageEntries,
  ]) {
    const occurrence = occurrences.get(name) ?? 0;
    occurrences.set(name, occurrence + 1);
    fields.push({ key: `${name}#${String(occurrence)}`, name, value });
  }

  return fields;
};
