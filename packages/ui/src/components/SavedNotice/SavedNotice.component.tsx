import { useEffect, useEffectEvent, useState } from 'react';

import { InfoBox } from '#ui/components/InfoBox';
import { NavLink } from '#ui/components/NavLink';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { SavedNoticeProps } from './SavedNotice.types';

import { styles } from './SavedNotice.stylex';

const DEFAULT_DISMISS_AFTER_MS = 5000;

export const SavedNotice = ({
  actions,
  customStylex,
  dismissAfterMs = DEFAULT_DISMISS_AFTER_MS,
  href,
  linkLabel,
  message,
  onDismiss,
  shouldAutoDismiss = false,
  tone = 'success',
}: SavedNoticeProps) => {
  const { savedNotice } = useTranslations();
  const [isDismissed, setIsDismissed] = useState(false);

  const dismiss = useEffectEvent(() => {
    setIsDismissed(true);
    onDismiss?.();
  });

  useEffect(() => {
    if (!shouldAutoDismiss) return;

    const timeoutId = setTimeout(dismiss, dismissAfterMs);

    return () => clearTimeout(timeoutId);
  }, [dismissAfterMs, shouldAutoDismiss]);

  if (isDismissed) return;

  return (
    <InfoBox
      customStylex={[styles.notice, customStylex]}
      role='status'
      tone={tone}
    >
      <span>{message ?? savedNotice.message}</span>
      {href !== undefined && (
        <NavLink opensInNewTab to={href} variant='inline'>
          {linkLabel ?? savedNotice.link}
        </NavLink>
      )}
      {actions}
    </InfoBox>
  );
};
