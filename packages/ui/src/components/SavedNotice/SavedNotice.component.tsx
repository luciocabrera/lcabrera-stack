import type { FocusEvent } from 'react';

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
  const [hasFocusWithin, setHasFocusWithin] = useState(false);
  const [isPointerOver, setIsPointerOver] = useState(false);
  const isPaused = hasFocusWithin || isPointerOver;

  const dismiss = useEffectEvent(() => {
    setIsDismissed(true);
    onDismiss?.();
  });

  useEffect(() => {
    if (isDismissed || !shouldAutoDismiss || isPaused) return;

    const timeoutId = setTimeout(dismiss, dismissAfterMs);

    return () => clearTimeout(timeoutId);
  }, [dismissAfterMs, isDismissed, isPaused, shouldAutoDismiss]);

  if (isDismissed) return;

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;

    setHasFocusWithin(false);
  };

  return (
    <InfoBox
      customStylex={[styles.notice, customStylex]}
      onBlur={handleBlur}
      onFocus={() => setHasFocusWithin(true)}
      onPointerEnter={() => setIsPointerOver(true)}
      onPointerLeave={() => setIsPointerOver(false)}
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
