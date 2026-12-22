type ToSaveFormDataArgs = {
  readonly formData: FormData;
  readonly overrides?: Readonly<Record<string, string>>;
};

export const toSaveFormData = ({
  formData,
  overrides = {},
}: ToSaveFormDataArgs) => {
  const values = new FormData();

  for (const [name, value] of formData) values.append(name, value);
  for (const [name, value] of Object.entries(overrides)) {
    values.set(name, value);
  }

  return values;
};
