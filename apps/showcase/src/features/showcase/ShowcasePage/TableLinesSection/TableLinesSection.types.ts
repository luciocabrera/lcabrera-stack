export type FieldChange = {
  readonly after: string;
  readonly before: string;
  readonly field: string;
};

export type OrderSave = {
  readonly after: readonly string[];
  readonly before: readonly string[];
  readonly field: readonly string[];
  readonly id: string;
  readonly more: '' | 'all' | 'fewer';
  readonly person: string;
  readonly savedAt: string;
};
