import * as stylex from '@stylexjs/stylex';

import { ArrowUpIcon } from '#ui/components/Icons/ArrowUpIcon';

import type { BackToTopButtonProps } from './BackToTopButton.types';

import { REDUCED_MOTION_QUERY } from './BackToTopButton.constants';
import { styles } from './BackToTopButton.stylex';
import { useIsInLastViewport } from './useIsInLastViewport.hook';

export const BackToTopButton = ({
  customStylex,
  focusTargetId,
  label,
}: BackToTopButtonProps) => {
  const isShown = useIsInLastViewport();

  const handleClick = () => {
    const { matches: prefersReducedMotion } =
      globalThis.matchMedia(REDUCED_MOTION_QUERY);

    globalThis.scrollTo({
      behavior: prefersReducedMotion ? 'instant' : 'smooth',
      top: 0,
    });

    if (focusTargetId === undefined) return;

    document.getElementById(focusTargetId)?.focus({ preventScroll: true });
  };

  return (
    <button
      aria-label={label}
      onClick={handleClick}
      type='button'
      {...stylex.props(styles.button, isShown && styles.shown, customStylex)}
    >
      <ArrowUpIcon size={20} />
    </button>
  );
};
