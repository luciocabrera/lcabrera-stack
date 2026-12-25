import * as stylex from '@stylexjs/stylex';

import { borderRadius, spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  container: {
    display: 'inline-flex',
    position: 'relative',
    height: 'fit-content',
    width: 'fit-content',
  },
  iconContainer: {
    inset: 0,
    alignItems: 'center',
    color: colors.brandPrimaryText,
    display: 'flex',
    justifyContent: 'center',
    pointerEvents: 'none',
    position: 'absolute',
  },
  input: {
    borderColor: colors.borderPrimary,
    borderRadius: borderRadius.sm,
    borderStyle: 'solid',
    borderWidth: 1,
    alignItems: 'center',
    appearance: 'none',
    backgroundColor: 'transparent',
    color: colors.textPrimary,
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'center',
    height: 16,
    width: 16,
  },
  inputChecked: {
    color: colors.brandPrimaryText,
  },
  inputDisabled: {
    borderColor: colors.disabledText,
    backgroundColor: colors.disabled,
    cursor: 'not-allowed',
  },
  inputInvalid: {
    borderColor: colors.errorCardText,
  },
  field: {
    gap: spacing.xs,
    alignItems: 'center',
    display: 'inline-flex',
  },
  label: {
    cursor: 'pointer',
    userSelect: 'none',
  },
  labelDisabled: {
    cursor: 'not-allowed',
    opacity: 0.5,
  },
});
