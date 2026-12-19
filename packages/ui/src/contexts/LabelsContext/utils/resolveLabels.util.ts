import type { LabelOverrides, Labels } from '../LabelsContext.types';

import { DEFAULT_LABELS } from '../LabelsContext.constants';

const withoutUndefined = (texts: object = {}) =>
  Object.fromEntries(
    Object.entries(texts).filter(([, text]) => text !== undefined),
  );

export const resolveLabels = (overrides: LabelOverrides = {}) =>
  Object.fromEntries(
    Object.entries(DEFAULT_LABELS).map(([section, defaults]) => [
      section,
      {
        ...defaults,
        ...withoutUndefined(overrides[section as keyof Labels]),
      },
    ]),
  ) as Labels;
