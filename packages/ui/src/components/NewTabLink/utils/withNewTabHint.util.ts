import { formatNewTabHint } from './formatNewTabHint.util';

type WithNewTabHintArgs = {
  readonly ariaLabel: string | undefined;
  readonly hint: string;
  readonly opensInNewTab: boolean;
};

export const withNewTabHint = ({
  ariaLabel,
  hint,
  opensInNewTab,
}: WithNewTabHintArgs) =>
  opensInNewTab && ariaLabel !== undefined
    ? `${ariaLabel}${formatNewTabHint(hint)}`
    : ariaLabel;
