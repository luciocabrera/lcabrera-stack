import * as stylex from '@stylexjs/stylex';

import type { NewTabLinkProps } from './NewTabLink.types';

import { useNewTabHint } from './hooks/useNewTabHint.hook';
import { NewTabHint } from './NewTabHint/NewTabHint.component';
import { getNewTabAttributes, getNewTabRel, withNewTabHint } from './utils';

const renderVisuallyHiddenHint = (hint: string) => <NewTabHint hint={hint} />;

export const NewTabLink = ({
  'aria-label': ariaLabel,
  children,
  customStylex,
  hint: requestedHint,
  href,
  rel,
  renderHint = renderVisuallyHiddenHint,
  ...props
}: NewTabLinkProps) => {
  const hint = useNewTabHint(requestedHint);

  return (
    <a
      {...props}
      {...getNewTabAttributes({
        opensInNewTab: true,
        rel: getNewTabRel(rel),
        target: undefined,
      })}
      aria-label={withNewTabHint({ ariaLabel, hint, opensInNewTab: true })}
      href={href}
      {...stylex.props(customStylex)}
    >
      {children}
      {renderHint(hint)}
    </a>
  );
};
