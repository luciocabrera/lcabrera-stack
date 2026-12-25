import * as stylex from '@stylexjs/stylex';

import type { ButtonProps } from '../Button.types';

import { buttonStyles } from '../Button.stylex';

type ButtonElementArgs = Omit<
  ButtonProps,
  'tooltipContent' | 'tooltipPlacement'
>;
export const getButtonElement = ({
  children,
  customStylex,
  hasLabelWrapper = true,
  icon,
  iconStylex,
  isBusy = false,
  isDisabled = false,
  isIconOnly = false,
  labelStylex,
  orientation = 'vertical',
  size = 'sm',
  type = 'button',
  variant = 'outline',
  ...rest
}: ButtonElementArgs) => {
  const isPrimary = variant === 'primary';
  const hasIcon = Boolean(icon);
  const isLabelWrapped = hasLabelWrapper || isIconOnly;
  const isCollapsible = hasIcon && isLabelWrapped;

  return (
    <button
      data-testid='button'
      disabled={isDisabled || isBusy}
      {...rest}
      type={type}
      {...stylex.props(
        buttonStyles.base,
        buttonStyles.orientation[orientation],
        buttonStyles.size[size],
        buttonStyles.variant[variant],
        isCollapsible && buttonStyles.collapsible,
        isPrimary && buttonStyles.overlayHost,
        isIconOnly && buttonStyles.iconOnly,
        isBusy && buttonStyles.busyState,
        customStylex,
      )}
    >
      {Boolean(isBusy) && (
        <span {...stylex.props(buttonStyles.busyOverlay)}>
          <span {...stylex.props(buttonStyles.busyWave)} />
        </span>
      )}
      {hasIcon && (
        <span {...stylex.props(buttonStyles.icon, iconStylex)}>{icon}</span>
      )}
      {isLabelWrapped ? (
        <span
          {...stylex.props(
            buttonStyles.label,
            isCollapsible && buttonStyles.labelCollapsible,
            isIconOnly && buttonStyles.labelHidden,
            labelStylex,
          )}
        >
          {children}
        </span>
      ) : (
        children
      )}
      {isPrimary && (
        <div
          {...stylex.props(
            buttonStyles.overlay,
            buttonStyles.linear,
            buttonStyles.overlayOverwrite,
          )}
        />
      )}
    </button>
  );
};
