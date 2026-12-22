import type { StyleXStyles } from '@stylexjs/stylex';
import type { ReactNode } from 'react';

import type { InfoBoxTone } from '#ui/components/InfoBox';

export type SavedNoticeProps = {
  readonly actions?: ReactNode;
  readonly customStylex?: StyleXStyles;
  /** How long the notice stays when `shouldAutoDismiss` is on, in milliseconds, counted again in full each time focus or the pointer leaves it. Defaults to 5000. */
  readonly dismissAfterMs?: number;
  /** Where the saved result can be seen; the link opens in a new tab, and without it there is no link. */
  readonly href?: string;
  /** Defaults to the `savedNotice.link` translation. */
  readonly linkLabel?: ReactNode;
  /** Defaults to the `savedNotice.message` translation. */
  readonly message?: ReactNode;
  /** Called once when the notice dismisses itself. */
  readonly onDismiss?: () => void;
  /** Off by default: the notice stays until its parent removes it. On, it never leaves while focus or the pointer is inside it. */
  readonly shouldAutoDismiss?: boolean;
  readonly tone?: InfoBoxTone;
};
