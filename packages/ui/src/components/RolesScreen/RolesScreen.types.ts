import type { StyleXStyles } from '@stylexjs/stylex';

import type { Translations } from '#ui/contexts/TranslationsContext/TranslationsContext.types';

export type RolesScreenChange = {
  readonly addedKeys: readonly string[];
  /** Every key the role holds after the edit, retired keys and keys outside `permissions` included. */
  readonly grantedKeys: readonly string[];
  readonly removedKeys: readonly string[];
};

export type RolesScreenLabels = Translations['rolesScreen'];

export type RolesScreenPermission = {
  readonly action: string;
  /** Ticked as the role holds it, and disabled either way. */
  readonly isRetired?: boolean;
  readonly key: string;
  readonly resource: string;
};

export type RolesScreenProps = {
  /** The column labels, by action; an action left out is shown as it is spelled. */
  readonly actionLabels?: Readonly<Record<string, string>>;
  /** Applied last to the grid's `<table>`. */
  readonly customStylex?: StyleXStyles;
  /** The keys the person editing may change; left out, every key that is not retired. */
  readonly grantableKeys?: readonly string[];
  /** Every tick box is ticked and disabled, and there is no save. */
  readonly isSystemRole?: boolean;
  /** Each one replaces the `rolesScreen` translation of the same key. */
  readonly labels?: Partial<Translations['rolesScreen']>;
  readonly onSave: (change: RolesScreenChange) => void;
  /** A tick box's name, by key; a key left out is named by the `rolesScreen.permission` translation. */
  readonly permissionLabels?: Readonly<Record<string, string>>;
  /** One row per resource and one column per action, in the order they first appear. */
  readonly permissions: readonly RolesScreenPermission[];
  /** The row labels, by resource; a resource left out is shown as it is spelled. */
  readonly resourceLabels?: Readonly<Record<string, string>>;
  /** The ticks start from it on mount; a save's change is measured against it as it is then. */
  readonly roleKeys: readonly string[];
};

export type RolesScreenRow = {
  readonly label: string;
  readonly permissions: ReadonlyMap<string, RolesScreenPermission>;
  readonly [columnKey: string]: unknown;
  readonly resource: string;
};

export type RolesScreenValues = {
  readonly grantedKeys: readonly string[];
};
