import type { ReactNode } from 'react';

import type { DEFAULT_LABELS } from './LabelsContext.constants';

/** One language's texts. A text left out stays in English. */
export type LabelOverrides = {
  readonly [Section in keyof Labels]?: Partial<Labels[Section]>;
};

/** Every text the package renders on its own, by section. */
export type Labels = {
  readonly [Section in keyof typeof DEFAULT_LABELS]: Readonly<
    (typeof DEFAULT_LABELS)[Section]
  >;
};

export type LabelsProviderProps = {
  readonly children: ReactNode;
  readonly labels?: LabelOverrides;
};
