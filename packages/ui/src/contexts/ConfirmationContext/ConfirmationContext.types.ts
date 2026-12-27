import type { ReactNode } from 'react';

/** `always` asks whatever the setting says. */
export type ConfirmationKind = 'always' | 'everyday' | 'message';

/** One kind, or several for an action that asks when any of them does. */
export type ConfirmationKinds = ConfirmationKind | readonly ConfirmationKind[];

export type ConfirmationProviderProps = {
  readonly children: ReactNode;
  readonly setting?: ConfirmationSetting;
};

/** A kind asks unless it is `false` here. */
export type ConfirmationSetting = {
  readonly [Kind in Exclude<ConfirmationKind, 'always'>]?: boolean;
};
