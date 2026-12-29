import * as stylex from '@stylexjs/stylex';

import { spacing, typography } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';
import { surfaceStyles } from '#ui/design-system/tokens/surfaces.stylex';

const RADIO_SIZE = '16px';

const localStyles = stylex.create({
  container: {
    gap: spacing.sm,
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.fontSizeSm,
    lineHeight: typography.lineHeightNormal,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(min(9rem, 100%), 1fr))',
  },
  gridOption: {
    gap: spacing.xs,
    paddingBlock: spacing.xs,
    paddingInline: spacing.sm,
    alignItems: 'center',
    boxSizing: 'border-box',
    minHeight: '2.75rem',
  },
  label: {
    color: colors.textPrimary,
    fontSize: typography.fontSizeSm,
    fontWeight: typography.fontWeightMedium,
  },
  // Layout only — the card surface arrives from `surfaceStyles.interactiveCard`
  // in the export below, so these cards read as the same object as the
  // draggable rows in the settings drawer.
  list: {
    gap: 0,
  },
  listOption: {
    borderColor: 'transparent',
    paddingBlock: spacing.xs,
    paddingInline: spacing.sm,
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.backgroundSecondary,
    },
    boxShadow: 'none',
    minHeight: '2.75rem',
  },
  listRadio: {
    borderColor: colors.textSecondary,
  },
  listRadioChecked: {
    borderColor: colors.brandPrimaryCardText,
    backgroundColor: colors.brandPrimaryCardText,
  },
  option: {
    padding: spacing.md,
    gap: spacing.sm,
    alignItems: 'flex-start',
    cursor: 'pointer',
    display: 'flex',
  },
  optionDisabled: {
    borderColor: colors.disabledText,
    backgroundColor: colors.disabled,
    cursor: 'not-allowed',
  },
  // Flat values, so they replace the recipe's `borderColor` and
  // `backgroundColor` keys outright — the recipe's `:hover` fill included.
  // Intended: a chosen card holds its accent rather than lifting under the
  // pointer, which would read as "not yet selected".
  optionSelected: {
    borderColor: colors.brandSecondary,
    backgroundColor: colors.brandPrimaryBackground,
  },
  text: {
    fontSize: typography.fontSizeSm,
    lineHeight: typography.lineHeightNormal,
    overflowWrap: 'anywhere',
    minWidth: 0,
  },
  // The focus ring lives on the input rather than the card because the input is
  // what actually takes focus; `<label>` never does, so `:focus-visible` on the
  // card would never match.
  radio: {
    borderColor: colors.borderSecondary,
    borderRadius: '50%',
    borderStyle: 'solid',
    borderWidth: '1px',
    marginBlock: `calc((${typography.fontSizeSm} * ${typography.lineHeightNormal} - ${RADIO_SIZE}) / 2)`,
    marginInline: 0,
    outline: {
      default: 'none',
      ':focus-visible': `2px solid ${colors.brandPrimaryCardText}`,
    },
    appearance: 'none',
    backgroundColor: colors.surfacePrimary,
    cursor: 'pointer',
    flexShrink: 0,
    outlineOffset: {
      default: '0px',
      ':focus-visible': '2px',
    },
    height: RADIO_SIZE,
    width: RADIO_SIZE,
  },
  radioChecked: {
    borderColor: colors.brandSecondary,
    backgroundColor: colors.brandSecondary,
    boxShadow: `inset 0 0 0 3px ${colors.brandPrimaryBackground}`,
  },
  radioCheckedDisabled: {
    borderColor: colors.textTertiary,
    backgroundColor: colors.textTertiary,
    boxShadow: `inset 0 0 0 3px ${colors.disabled}`,
  },
  radioDisabled: {
    borderColor: colors.disabledText,
    backgroundColor: colors.disabled,
    cursor: 'not-allowed',
  },
  textDisabled: {
    color: colors.textTertiary,
  },
});

export const styles = {
  ...localStyles,
  option: { ...surfaceStyles.interactiveCard, ...localStyles.option },
};
