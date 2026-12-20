import * as stylex from '@stylexjs/stylex';

import { colors } from '../tokens/colors.stylex';

const LIGHT = {
  /* Base brand anchors */
  // brandPrimary: 'oklch(48% 0.05 266)',
  brandPrimary: '#ffffff00', // 'oklch(0.24 0.12 259.78 / 0.88)',
  brandSecondary: 'oklch(48% 0.05 266)',
  // brandSecondary: 'oklch(49% 0.06 300)',
  success: 'oklch(52% 0.06 160)',
  warning: 'oklch(44% 0.08 80)',
  error: 'oklch(0.48095 0.14876 27.27312)',
  info: 'oklch(68.8% 0.139 231.5)',

  glassBackgroundColorPrimary: '#ffffffc9', // '#ffffff85', //'#0000002b',
  glassBackgroundColorSecondary: '#ffffff4d',
  glassBackgroundColorTertiary: '#ffffff85', //

  glassBackdropFilterPrimary: 'blur(42px) brightness(.9)',

  glassBackdropFilterSecondary: 'blur(42px) saturate(0.9)',

  // Modal glass gradients — theme-invariant (identical in light/dark) so the
  // shared `glass` recipe reproduces the previously-hardcoded Modal surface.
  glassGradientBackground:
    'radial-gradient(46% 52% at 18% 25%, #5a90ff8c, #0000 71%), radial-gradient(44% 44% at 82% 24%, #28e4c24f, #0000 71%), radial-gradient(52% 56% at 84% 82%, #c478ff4d, #0000 73%), radial-gradient(40% 40% at 53% 62%, #7e9eff7a, #0000 74%)',
  glassGradientBackdrop:
    'radial-gradient(46% 52% at 18% 25%, #5a90ff8c, #0000 71%), radial-gradient(44% 44% at 82% 24%, #28e4c269, #0000 71%), radial-gradient(52% 56% at 84% 82%, #c478ff45, #0000 73%), radial-gradient(40% 40% at 53% 62%, #7e9effa3, #0000 74%)',
  gradientLinearBackground:
    'linear-gradient(90deg, #213c71a8, #21183896, #6e00c3b0)',
  // gradientLinearBackground:
  //   'linear-gradient(45deg, rgba(90, 144, 255, 0.95), rgba(40, 228, 194, 0.86), rgba(196, 120, 255, 0.84), rgba(126, 158, 255, 0.64))',
  gradientRadialBackground:
    'radial-gradient(46% 52% at 18% 25%, #5a90fff2, transparent 71%), radial-gradient(44% 44% at 82% 24%, #96ffec9e, transparent 71%), radial-gradient(52% 56% at 84% 82%, #c478ff6e, transparent 73%), radial-gradient(40% 40% at 53% 62%, #7e9effa3, transparent 74%)',
  // 'radial-gradient(46% 52% at 18% 25%, rgba(90, 144, 255, 0.95), transparent 71%), radial-gradient(44% 44% at 82% 24%, rgba(40, 228, 194, 0.86), transparent 71%), radial-gradient(52% 56% at 84% 82%, rgba(196, 120, 255, 0.84), transparent 73%), radial-gradient(40% 40% at 53% 62%, rgba(126, 158, 255, 0.64), transparent 74%)',

  gradientOpacityPrimary: '0.5',
  gradientOpacitySecondary: '0.9',

  /* Derivatives using OKLCH math */
  brandPrimaryHover: 'oklch(from brandPrimary l-0.05 c+0.01 h)',
  brandPrimaryActive: 'oklch(from brandPrimary l-0.10 c+0.02 h)',
  brandPrimaryText: 'lab(12 34.23 -54.75 / 0.76)', // 'oklch(from brandPrimary l+0.10 c+0.05 h)',
  brandPrimaryTextActive: 'var(--brand-primary-text-active)',

  brandSecondaryHover: 'oklch(from brandSecondary l-0.05 c+0.01 h)',
  brandSecondaryActive: 'oklch(from brandSecondary l-0.10 c+0.02 h)',
  brandSecondaryText: 'oklch(100% 0 0)',

  /* Semantic backgrounds (using lightened washed chroma) */
  brandPrimaryBackground: 'oklch(92% 0.02 266)',
  brandPrimaryCardText: 'oklch(35% 0.08 266)',

  errorBackground: 'oklch(92% 0.03 25 / 0.32)',
  errorCardText: 'oklch(45% 0.12 25)',
  errorHover: 'oklch(from error l-0.07 c+0.02 h)',
  errorText: 'oklch(100% 0 0)',

  successBackground: 'oklch(92% 0.02 160 / 0.32)',
  successCardText: 'oklch(38.1% 0.087 159.1)',
  successHover: 'oklch(from success l-0.07 c+0.01 h)',
  successText: 'oklch(100% 0 0)',

  warningBackground: 'oklch(92% 0.03 80 / 0.32)',
  warningCardText: 'oklch(32.3% 0.075 60.2)',
  warningHover: 'oklch(from warning l-0.07 c+0.03 h)',
  warningText: 'oklch(100% 0 0)',

  infoBackground: 'oklch(92% 0.03 220 / 0.32)',
  infoCardText: 'oklch(40% 0.07 230)',
  infoHover: 'oklch(from info l-0.10 c+0.03 h)',
  infoText: 'oklch(20% 0.03 231.5)',

  /* Neutral scale (unified grey ramp for typography & surfaces) */
  backgroundPrimary: 'oklch(99% 0 0)', // white
  backgroundSecondary: 'oklch(97.5% 0.006 250)', // #f8f9fa equivalent
  backgroundTertiary: 'oklch(95% 0.005 250)', // #f1f3f5
  surfacePrimary: 'lab(100 0 0 / 0.66)', // 'oklch(99% 0 0)',
  surfaceSecondary: 'oklch(97.5% 0.003 250)',
  surfaceElevated: '#efeded99', // 'oklch(100% 0 0)',
  surfaceStripe: 'oklch(0% 0 0 / 0.02)',

  borderPrimary: 'lab(12 34.23 -54.75 / 0.76)', // 'oklch(86% 0.004 250)',
  borderSecondary: 'oklch(92% 0.004 250)',
  borderFocus: 'oklch(from brandPrimary l+0.10 c+0.05)',

  /* Text scale mapped properly to lightness */
  textPrimary: 'lab(12 34.23 -54.75 / 0.76)', //'oklch(25% 0.01 250)', // replaces #212529
  textSecondary: 'lab(44 20 -30)', // replaces #495057
  textTertiary: 'oklch(53% 0.01 250)',
  textInverse: 'lab(100 0 0)',
  textGradient: 'linear-gradient(to right, #0955e2, #00b6a7, #400d8d)',

  disabled: 'oklch(92% 0.004 250)',
  disabledText: 'oklch(69% 0.01 250)',

  hover: 'oklch(0% 0 0 / 0.04)', // rgba(0,0,0,.04)
  active: 'oklch(0% 0 0 / 0.08)', // rgba(0,0,0,.08)
  overlay: 'oklch(0% 0 0 / 0.5)', // modal/dialog backdrop
  notificationGradientBase: '#ffffffab', // translucent white wash for light surfaces
  patternDot: 'oklch(90% 0.004 250)', // subtle light-grey dots on the light background
  shadowHover:
    '0 20px 25px -5px oklch(0% 0 0 / 0.15), 0 10px 10px -5px oklch(0% 0 0 / 0.08)',
} as const;

const DARK = {
  /* --- Brand Base Colors --- */
  // brandPrimary: 'oklch(68% 0.06 266)', // lighter for dark backgrounds
  // brandSecondary: 'oklch(63% 0.06 300)',
  // success: 'oklch(70% 0.06 160)',
  // warning: 'oklch(64% 0.08 80)',
  // error: 'oklch(74% 0.10 25)',
  // info: 'oklch(78% 0.19 220)',
  // brandPrimary: 'oklch(48% 0.05 266)',
  // brandSecondary: 'oklch(49% 0.06 300)',
  brandPrimary: 'lab(9.51012% -.812642 -2.82544)', //, 'linear-gradient(45deg, #00000078, #14224575, #21183896)', //  'lab(12 7.13 20.12 / 0.42)', // 'lab(50 -18.73 58.87 / 0.17)', // 'lab(34 -14.67 46.32 / 0.6)', //,lab(11 13.52 -40.39)', //'oklch(0.36 0.15 261.66)',
  brandSecondary: 'oklch(48% 0.05 266)',
  success: 'oklch(52% 0.06 160)',
  warning: 'oklch(44% 0.08 80)',
  error: 'oklch(0.48095 0.14876 27.27312)',
  info: 'oklch(68.8% 0.139 231.5)',

  glassBackgroundColorPrimary: '#1211119e', //'#0000002b',
  glassBackgroundColorSecondary: 'lab(10 -0.81 -2.83 / 0.51)',
  glassBackgroundColorTertiary: 'lab(0 0 0 / 0.08)', //

  glassBackdropFilterPrimary: 'blur(42px) saturate(150%) brightness(.6)',
  glassBackdropFilterSecondary: 'blur(42px) saturate(0.9)',

  // Modal glass gradients — theme-invariant (identical in light/dark) so the
  // shared `glass` recipe reproduces the previously-hardcoded Modal surface.
  glassGradientBackground:
    'radial-gradient(46% 52% at 18% 25%, #5a90ff8c, #0000 71%), radial-gradient(44% 44% at 82% 24%, #28e4c24f, #0000 71%), radial-gradient(52% 56% at 84% 82%, #c478ff4d, #0000 73%), radial-gradient(40% 40% at 53% 62%, #7e9eff7a, #0000 74%)',
  glassGradientBackdrop:
    'radial-gradient(46% 52% at 18% 25%, #5a90ff8c, #0000 71%), radial-gradient(44% 44% at 82% 24%, #28e4c269, #0000 71%), radial-gradient(52% 56% at 84% 82%, #c478ff45, #0000 73%), radial-gradient(40% 40% at 53% 62%, #7e9effa3, #0000 74%)',

  gradientLinearBackground:
    'linear-gradient(90deg, #213c71a8, #21183896, #6e00c3b0)',
  // 'linear-gradient(45deg, rgba(90, 144, 255, 0.95), rgba(40, 228, 194, 0.86), rgba(196, 120, 255, 0.84), rgba(126, 158, 255, 0.64))',
  gradientRadialBackground:
    'radial-gradient(46% 52% at 18% 25%, rgba(90, 144, 255, 0.95), transparent 71%), radial-gradient(44% 44% at 82% 24%, rgba(40, 228, 194, 0.86), transparent 71%), radial-gradient(52% 56% at 84% 82%, rgba(196, 120, 255, 0.84), transparent 73%), radial-gradient(40% 40% at 53% 62%, rgba(126, 158, 255, 0.64), transparent 74%)',

  gradientOpacityPrimary: '0.5',
  gradientOpacitySecondary: '0.5',
  // gradientRadialBackground:
  // 'radial-gradient(circle, rgba(90, 144, 255, 0.95), rgba(40, 228, 194, 0.86), rgba(196, 120, 255, 0.84), rgba(126, 158, 255, 0.64))',

  //lab(73 -27.69 88 / 0.75)
  /* Derivatives (reverse logic vs light theme) */
  brandPrimaryHover: 'oklch(from brandPrimary l+0.06 c+0.01)',
  brandPrimaryActive: 'oklch(from brandPrimary l-0.08 c+0.01)',

  brandPrimaryBackground: 'oklch(28% 0.05 266)',
  brandPrimaryCardText: 'oklch(84.8% 0.074 264.7)',
  brandPrimaryText: 'oklch(100% 0 0)',
  brandPrimaryTextActive: 'oklch(76.4% 0.185 122)',

  brandSecondaryHover: 'oklch(from brandSecondary l+0.06 c+0.02)',
  brandSecondaryActive: 'oklch(from brandSecondary l-0.08 c+0.02)',
  brandSecondaryText: 'oklch(100% 0 0)',

  /* Semantic Colors (dark UI tuned) */
  // errorBackground: 'oklch(28% 0.06 25)',

  errorBackground: 'oklch(92% 0.03 25 / 0.32)',
  errorCardText: 'oklch(91% 0.04 25)',
  errorHover: 'oklch(from error l+0.08 c+0.02 h)',
  errorText: 'oklch(100% 0 0)',

  // successBackground: 'oklch(0.29 0.1 155.23 / 0.5)',
  successBackground: 'oklch(92% 0.02 160 / 0.32)',
  successCardText: 'oklch(91% 0.06 160)',
  // successCardText: 'oklch(38% 0.09 160)',
  successHover: 'oklch(from success l+0.08 c+0.02 h)',
  successText: 'oklch(100% 0 0)',

  // warningBackground: 'oklch(0.32 0.07 77.86 / 0.49)',
  warningBackground: 'oklch(92% 0.03 80 / 0.32)',
  warningCardText: 'oklch(91% 0.075 80)',
  warningHover: 'oklch(from warning l+0.08 c+0.03 h)',
  warningText: 'oklch(100% 0 0)',

  // infoBackground: 'oklch(0.24 0.11 261.62 / 0.77)',
  infoBackground: 'oklch(92% 0.03 220 / 0.32)',
  infoCardText: 'oklch(91% 0.05 230)',
  infoHover: 'oklch(from info l+0.10 c+0.03 h)',
  infoText: 'oklch(20% 0.03 231.5)',

  /* --- Neutral System for Dark UI --- */
  backgroundPrimary: 'lab(9.51012% -.812642 -2.82544)', //'oklch(14% 0 0)', // base dark surface
  backgroundSecondary: 'oklch(18% 0.005 250)',
  backgroundTertiary: 'oklch(22% 0.008 250)',

  surfacePrimary: 'lab(4 -0.35 -1.26 / 0.48)', // 'oklch(17% 0.005 250)',
  surfaceSecondary: 'oklch(22% 0.008 250)',
  surfaceElevated: 'oklch(26% 0.008 250)',
  surfaceStripe: 'oklch(100% 0 0 / 0.02)',

  borderPrimary: 'lab(46 -1.24 -4.17 / 0.85)', // 'oklch(34% 0.008 250)',
  borderSecondary: 'oklch(28% 0.005 250)',
  borderFocus: 'oklch(from brandPrimary l+0.12 c+0.05)',

  /* --- Typography Inversion --- */
  textPrimary: 'oklch(92% 0.01 250)', // light text
  textSecondary: 'oklch(75% 0.01 250)',
  textTertiary: 'oklch(64% 0.01 250)',
  textInverse: 'oklch(12% 0.01 250)',
  textGradient: 'linear-gradient(to right, #88b2ff, #80fff5, #c095ff)',

  disabled: 'oklch(30% 0.01 250)',
  disabledText: 'oklch(54% 0.008 250)',

  /* Interaction + shadows */
  hover: 'oklch(100% 0 0 / 0.09)',
  active: 'oklch(100% 0 0 / 0.10)',
  overlay: 'oklch(0% 0 0 / 0.7)', // modal/dialog backdrop (darker for dark theme)
  notificationGradientBase: '#000000ab', // translucent black wash for dark surfaces
  patternDot: '#333333', // subtle light-grey dots on the near-black background
  shadowHover:
    '0 20px 25px -5px oklch(0% 0 0 / 0.45), 0 10px 10px -5px oklch(0% 0 0 / 0.28)',
} as const;

export const lightTheme = stylex.createTheme(colors, LIGHT);

export const darkTheme = stylex.createTheme(colors, DARK);

export const systemTheme = stylex.createTheme(
  colors,
  Object.fromEntries(
    Object.entries(LIGHT).map((token) => [
      token[0],
      {
        default: token[1],
        '@media (prefers-color-scheme: dark)':
          DARK[token[0] as keyof typeof DARK],
      },
    ]),
  ),
);
