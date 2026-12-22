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
    ? `${ariaLabel} (${hint})`
    : ariaLabel;
