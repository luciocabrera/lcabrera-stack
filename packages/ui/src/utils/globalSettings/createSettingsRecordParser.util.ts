import { isObject } from '@lcabrera/utils/guards/is-object.util';

export const createSettingsRecordParser = <TValue>(
  isValue: (value: unknown) => value is TValue,
) => {
  return (record: unknown): Readonly<Record<string, TValue>> | undefined =>
    isObject(record) && !Array.isArray(record)
      ? Object.fromEntries(
          Object.entries(record).filter((entry): entry is [string, TValue] =>
            isValue(entry[1]),
          ),
        )
      : undefined;
};
