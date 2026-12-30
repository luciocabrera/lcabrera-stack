import * as stylex from '@stylexjs/stylex';

const TOKENS = {
  brandPrimary: {
    dark: 'lab(9.51012% -.812642 -2.82544)',
    light: '#ffffff00',
  },
  brandSecondary: {
    dark: 'oklch(48% 0.05 266)',
    light: 'oklch(48% 0.05 266)',
  },
  success: {
    dark: 'oklch(52% 0.06 160)',
    light: 'oklch(52% 0.06 160)',
  },
  warning: {
    dark: 'oklch(44% 0.08 80)',
    light: 'oklch(44% 0.08 80)',
  },
  error: {
    dark: 'oklch(0.48095 0.14876 27.27312)',
    light: 'oklch(0.48095 0.14876 27.27312)',
  },
  info: {
    dark: 'oklch(68.8% 0.139 231.5)',
    light: 'oklch(68.8% 0.139 231.5)',
  },
  glassBackgroundColorPrimary: {
    dark: '#1211119e',
    light: '#ffffffc9',
  },
  glassBackgroundColorSecondary: {
    dark: 'lab(10 -0.81 -2.83 / 0.51)',
    light: '#ffffff4d',
  },
  glassBackgroundColorTertiary: {
    dark: 'lab(0 0 0 / 0.08)',
    light: '#ffffff85',
  },
  glassBackdropFilterPrimary: {
    dark: 'blur(42px) saturate(150%) brightness(.6)',
    light: 'blur(42px) brightness(.9)',
  },
  glassBackdropFilterSecondary: {
    dark: 'blur(42px) saturate(0.9)',
    light: 'blur(42px) saturate(0.9)',
  },
  glassGradientBackground: {
    dark: 'radial-gradient(46% 52% at 18% 25%, #5a90ff8c, #0000 71%), radial-gradient(44% 44% at 82% 24%, #28e4c24f, #0000 71%), radial-gradient(52% 56% at 84% 82%, #c478ff4d, #0000 73%), radial-gradient(40% 40% at 53% 62%, #7e9eff7a, #0000 74%)',
    light:
      'radial-gradient(46% 52% at 18% 25%, #5a90ff8c, #0000 71%), radial-gradient(44% 44% at 82% 24%, #28e4c24f, #0000 71%), radial-gradient(52% 56% at 84% 82%, #c478ff4d, #0000 73%), radial-gradient(40% 40% at 53% 62%, #7e9eff7a, #0000 74%)',
  },
  glassGradientBackdrop: {
    dark: 'radial-gradient(46% 52% at 18% 25%, #5a90ff8c, #0000 71%), radial-gradient(44% 44% at 82% 24%, #28e4c269, #0000 71%), radial-gradient(52% 56% at 84% 82%, #c478ff45, #0000 73%), radial-gradient(40% 40% at 53% 62%, #7e9effa3, #0000 74%)',
    light:
      'radial-gradient(46% 52% at 18% 25%, #5a90ff8c, #0000 71%), radial-gradient(44% 44% at 82% 24%, #28e4c269, #0000 71%), radial-gradient(52% 56% at 84% 82%, #c478ff45, #0000 73%), radial-gradient(40% 40% at 53% 62%, #7e9effa3, #0000 74%)',
  },
  gradientLinearBackground: {
    dark: 'linear-gradient(90deg, #213c71a8, #21183896, #6e00c3b0)',
    light: 'linear-gradient(90deg, #213c71a8, #21183896, #6e00c3b0)',
  },
  gradientRadialBackground: {
    dark: 'radial-gradient(46% 52% at 18% 25%, rgba(90, 144, 255, 0.95), transparent 71%), radial-gradient(44% 44% at 82% 24%, rgba(40, 228, 194, 0.86), transparent 71%), radial-gradient(52% 56% at 84% 82%, rgba(196, 120, 255, 0.84), transparent 73%), radial-gradient(40% 40% at 53% 62%, rgba(126, 158, 255, 0.64), transparent 74%)',
    light:
      'radial-gradient(46% 52% at 18% 25%, #5a90fff2, transparent 71%), radial-gradient(44% 44% at 82% 24%, #96ffec9e, transparent 71%), radial-gradient(52% 56% at 84% 82%, #c478ff6e, transparent 73%), radial-gradient(40% 40% at 53% 62%, #7e9effa3, transparent 74%)',
  },
  gradientOpacityPrimary: {
    dark: '0.5',
    light: '0.5',
  },
  gradientOpacitySecondary: {
    dark: '0.5',
    light: '0.9',
  },
  brandPrimaryHover: {
    dark: 'oklch(27% 0.02 230)',
    light: 'oklch(48% 0.05 266 / 0.08)',
  },
  brandPrimaryActive: {
    dark: 'oklch(17% 0.015 230)',
    light: 'oklch(48% 0.05 266 / 0.16)',
  },
  /** Text in the brand color on the page background, such as the open tab. Not text on a brand fill. */
  brandPrimaryText: {
    dark: 'oklch(100% 0 0)',
    light: 'lab(12 34.23 -54.75 / 0.76)',
  },
  /** The pressed state of `brandPrimaryText`, also on the page background. */
  brandPrimaryTextActive: {
    dark: 'oklch(76.4% 0.185 122)',
    light: 'oklch(46% 0.11 122)',
  },
  brandSecondaryHover: {
    dark: 'oklch(54% 0.06 266)',
    light: 'oklch(43% 0.06 266)',
  },
  brandSecondaryActive: {
    dark: 'oklch(40% 0.06 266)',
    light: 'oklch(38% 0.06 266)',
  },
  brandSecondaryText: {
    dark: 'oklch(100% 0 0)',
    light: 'oklch(100% 0 0)',
  },
  brandPrimaryBackground: {
    dark: 'oklch(28% 0.05 266)',
    light: 'oklch(92% 0.02 266)',
  },
  brandPrimaryCardText: {
    dark: 'oklch(84.8% 0.074 264.7)',
    light: 'oklch(35% 0.08 266)',
  },
  errorBackground: {
    dark: 'oklch(92% 0.03 25 / 0.32)',
    light: 'oklch(92% 0.03 25 / 0.32)',
  },
  errorCardText: {
    dark: 'oklch(91% 0.04 25)',
    light: 'oklch(45% 0.12 25)',
  },
  errorHover: {
    dark: 'oklch(54% 0.16 27.3)',
    light: 'oklch(42% 0.14 27.3)',
  },
  errorText: {
    dark: 'oklch(100% 0 0)',
    light: 'oklch(100% 0 0)',
  },
  successBackground: {
    dark: 'oklch(92% 0.02 160 / 0.32)',
    light: 'oklch(92% 0.02 160 / 0.32)',
  },
  successCardText: {
    dark: 'oklch(91% 0.06 160)',
    light: 'oklch(38.1% 0.087 159.1)',
  },
  successHover: {
    dark: 'oklch(55% 0.08 160)',
    light: 'oklch(46% 0.07 160)',
  },
  successText: {
    dark: 'oklch(100% 0 0)',
    light: 'oklch(100% 0 0)',
  },
  warningBackground: {
    dark: 'oklch(92% 0.03 80 / 0.32)',
    light: 'oklch(92% 0.03 80 / 0.32)',
  },
  warningCardText: {
    dark: 'oklch(91% 0.075 80)',
    light: 'oklch(32.3% 0.075 60.2)',
  },
  warningHover: {
    dark: 'oklch(50% 0.09 80)',
    light: 'oklch(38% 0.07 80)',
  },
  warningText: {
    dark: 'oklch(100% 0 0)',
    light: 'oklch(100% 0 0)',
  },
  infoBackground: {
    dark: 'oklch(92% 0.03 220 / 0.32)',
    light: 'oklch(92% 0.03 220 / 0.32)',
  },
  infoCardText: {
    dark: 'oklch(91% 0.05 230)',
    light: 'oklch(40% 0.07 230)',
  },
  infoHover: {
    dark: 'oklch(75% 0.13 231.5)',
    light: 'oklch(63% 0.125 231.5)',
  },
  infoText: {
    dark: 'oklch(20% 0.03 231.5)',
    light: 'oklch(20% 0.03 231.5)',
  },
  backgroundPrimary: {
    dark: 'lab(9.51012% -.812642 -2.82544)',
    light: 'oklch(99% 0 0)',
  },
  backgroundSecondary: {
    dark: 'oklch(18% 0.005 250)',
    light: 'oklch(97.5% 0.006 250)',
  },
  backgroundTertiary: {
    dark: 'oklch(22% 0.008 250)',
    light: 'oklch(95% 0.005 250)',
  },
  surfacePrimary: {
    dark: 'lab(4 -0.35 -1.26 / 0.48)',
    light: 'lab(100 0 0 / 0.66)',
  },
  surfaceSecondary: {
    dark: 'oklch(22% 0.008 250)',
    light: 'oklch(97.5% 0.003 250)',
  },
  surfaceElevated: {
    dark: 'oklch(26% 0.008 250)',
    light: '#efeded99',
  },
  surfaceStripe: {
    dark: 'oklch(100% 0 0 / 0.02)',
    light: 'oklch(0% 0 0 / 0.02)',
  },
  borderPrimary: {
    dark: 'lab(46 -1.24 -4.17 / 0.85)',
    light: 'lab(12 34.23 -54.75 / 0.76)',
  },
  borderSecondary: {
    dark: 'oklch(28% 0.005 250)',
    light: 'oklch(92% 0.004 250)',
  },
  borderFocus: {
    dark: 'oklch(82% 0.085 266)',
    light: 'oklch(50% 0.15 266)',
  },
  textPrimary: {
    dark: 'oklch(92% 0.01 250)',
    light: 'lab(12 34.23 -54.75 / 0.76)',
  },
  textSecondary: {
    dark: 'oklch(75% 0.01 250)',
    light: 'lab(44 20 -30)',
  },
  textTertiary: {
    dark: 'oklch(64% 0.01 250)',
    light: 'oklch(53% 0.01 250)',
  },
  textInverse: {
    dark: 'oklch(12% 0.01 250)',
    light: 'lab(100 0 0)',
  },
  textGradient: {
    dark: 'linear-gradient(to right, #88b2ff, #80fff5, #c095ff)',
    light: 'linear-gradient(to right, #0955e2, #00b6a7, #400d8d)',
  },
  disabled: {
    dark: 'oklch(30% 0.01 250)',
    light: 'oklch(92% 0.004 250)',
  },
  disabledText: {
    dark: 'oklch(54% 0.008 250)',
    light: 'oklch(69% 0.01 250)',
  },
  hover: {
    dark: 'oklch(100% 0 0 / 0.09)',
    light: 'oklch(0% 0 0 / 0.04)',
  },
  active: {
    dark: 'oklch(100% 0 0 / 0.10)',
    light: 'oklch(0% 0 0 / 0.08)',
  },
  overlay: {
    dark: 'oklch(0% 0 0 / 0.7)',
    light: 'oklch(0% 0 0 / 0.5)',
  },
  notificationGradientBase: {
    dark: '#000000ab',
    light: '#ffffffab',
  },
  patternDot: {
    dark: '#333333',
    light: 'oklch(90% 0.004 250)',
  },
  shadowHover: {
    dark: '0 20px 25px -5px oklch(0% 0 0 / 0.45), 0 10px 10px -5px oklch(0% 0 0 / 0.28)',
    light:
      '0 20px 25px -5px oklch(0% 0 0 / 0.15), 0 10px 10px -5px oklch(0% 0 0 / 0.08)',
  },
} as const;

type ColorToken = keyof typeof TOKENS;

type SystemValue = {
  readonly '@media (prefers-color-scheme: dark)': string;
  readonly default: string;
};

const SYSTEM_VALUES = Object.fromEntries(
  Object.entries(TOKENS).map((token) => [
    token[0],
    {
      default: token[1].light,
      '@media (prefers-color-scheme: dark)': token[1].dark,
    },
  ]),
) as Readonly<Record<ColorToken, SystemValue>>;

export const colors = stylex.defineVars(SYSTEM_VALUES);

export const lightTheme = stylex.createTheme(
  colors,
  Object.fromEntries(
    Object.entries(TOKENS).map((token) => [token[0], token[1].light]),
  ),
);

export const darkTheme = stylex.createTheme(
  colors,
  Object.fromEntries(
    Object.entries(TOKENS).map((token) => [token[0], token[1].dark]),
  ),
);

export const systemTheme = stylex.createTheme(colors, SYSTEM_VALUES);

const TWO_VALUE_TOKENS = Object.entries(TOKENS).filter(
  (token) => token[1].dark !== token[1].light,
);

export const documentColors = stylex.create({
  dark: Object.fromEntries(
    TWO_VALUE_TOKENS.map((token) => [
      colors[token[0] as ColorToken],
      token[1].dark,
    ]),
  ),
  light: Object.fromEntries(
    TWO_VALUE_TOKENS.map((token) => [
      colors[token[0] as ColorToken],
      token[1].light,
    ]),
  ),
});
