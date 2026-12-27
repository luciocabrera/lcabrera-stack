import type { StyleXStyles } from '@stylexjs/stylex';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

/** A side left out of an old and a new value is drawn as empty. */
export type ActivityListChange = ActivityListChangeBase &
  (
    | {
        /** Drawn in place of values, for a change whose values cannot be shown. */
        readonly note: ReactNode;
      }
    | {
        /** One value, for a field of a record that was added or deleted. */
        readonly value: ReactNode;
      }
    | {
        readonly newValue?: ReactNode;
        readonly oldValue?: ReactNode;
      }
  );

export type ActivityListEntry = {
  /** A control of your own, such as a button that restores a version. */
  readonly action?: ReactNode;
  readonly actor: string;
  /** ISO 8601, and the `datetime` of the entry's `time` element. */
  readonly at: string;
  readonly badge?: ReactNode;
  readonly changes?: readonly ActivityListChange[];
  readonly id: string;
  readonly summary: ReactNode;
};

export type ActivityListProps = Omit<
  ComponentPropsWithoutRef<'ul'>,
  'children' | 'className' | 'style'
> & {
  readonly customStylex?: StyleXStyles;
  /** Drawn in place of the list when `entries` is empty. Defaults to the `activity.empty` translation. */
  readonly emptyText?: ReactNode;
  /** Drawn in the order given. */
  readonly entries: readonly ActivityListEntry[];
  /** Must give the same text on the server and in the browser, so name a time zone in it. */
  readonly formatDateTime: (at: string) => string;
};

type ActivityListChangeBase = {
  readonly id: string;
  readonly label: string;
};
