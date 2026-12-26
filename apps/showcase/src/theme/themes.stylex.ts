import { colors } from '@lcabrera/ui/design-system/tokens/colors.stylex';
import * as stylex from '@stylexjs/stylex';

export const sandColors = stylex.createTheme(colors, {
  backgroundPrimary: 'oklch(96% 0.025 85)',
  backgroundSecondary: 'oklch(94% 0.03 85)',
  backgroundTertiary: 'oklch(91% 0.035 85)',
  textPrimary: 'oklch(27% 0.04 60)',
  textSecondary: 'oklch(40% 0.04 60)',
});

export const duskColors = stylex.createTheme(colors, {
  backgroundPrimary: 'oklch(21% 0.04 300)',
  backgroundSecondary: 'oklch(24% 0.045 300)',
  backgroundTertiary: 'oklch(28% 0.05 300)',
});
