# Design System Architecture

## Overview

The design system is a three-layer StyleX-based styling foundation that provides **tokens**, **themes**, and **JS constants** to all components in the application.

It does not contain any React components or UI logic — it is purely a styling contract. Components consume it by importing from subdirectory paths directly (no root barrel file exists).

---

## Directory Structure

```
src/design-system/
├── constants/
│   ├── iconSizes.constants.ts   # Named pixel values for icon sizes (XXS–LG)
│   └── index.ts                 # Barrel for constants
└── tokens/
    ├── base.stylex.ts           # Structural tokens: spacing, typography, radius, shadow, z-index, timing
    ├── colors.stylex.ts         # Semantic color tokens, their built-in values, the light, dark and system themes, and `documentColors` for a named theme on `<html>`
    ├── commons.stylex.ts        # Reusable style recipes: interactive elements, ripple, variants, skeleton
    ├── drawerSection.stylex.ts  # Shared layout styles for Table Settings Drawer sections
    ├── filters.stylex.ts        # Shared input styles for filter components
    ├── pageTransition.stylex.ts # A page cross-fade in which one shared element moves and resizes
    ├── stickyHeader.stylex.ts   # Hooks for a header band that compacts as the document scrolls
    ├── surfaces.stylex.ts       # Shared surface recipes: `glass`, `glassPanel`, `interactiveCard`
    └── touchText.stylex.ts      # The touch-screen condition and the smallest text a control has under it
```

---

## Token Layers

```mermaid
graph TD
    A[base.stylex.ts] -->|structural vars| C[Component stylex files]
    B[colors.stylex.ts] -->|semantic color vars| C
    B --> D[themes]
    D -->|createTheme overrides| E[Root component applies theme]
    A --> F[commons.stylex.ts]
    B --> F
    F -->|shared recipes| C
    A --> G[drawerSection.stylex.ts]
    B --> G
    G -->|table drawer styles| C
    A --> H[filters.stylex.ts]
    B --> H
    H -->|filter input styles| C
    I[constants/iconSizes] -->|pixel values| C
```

---

## Layer Reference

### `tokens/base.stylex.ts` — Structural Tokens

Static design values defined with `stylex.defineVars`. These never change between themes.

#### `spacing`

| Token  | rem     | px   |
| ------ | ------- | ---- |
| `xxs`  | 0.25rem | 4px  |
| `xs`   | 0.5rem  | 8px  |
| `sm`   | 0.75rem | 12px |
| `md`   | 1rem    | 16px |
| `lg`   | 1.5rem  | 24px |
| `xl`   | 2rem    | 32px |
| `xxl`  | 3rem    | 48px |
| `xxxl` | 4rem    | 64px |

#### `typography`

| Token                | Value                                                               |
| -------------------- | ------------------------------------------------------------------- |
| `fontFamily`         | `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` |
| `fontFamilyMono`     | `"Fira Code", "Courier New", monospace`                             |
| `fontSizeXs`         | 0.75rem (12px)                                                      |
| `fontSizeSm`         | 0.875rem (14px)                                                     |
| `fontSizeMd`         | 1rem (16px)                                                         |
| `fontSizeLg`         | 1.125rem (18px)                                                     |
| `fontSizeXl`         | 1.25rem (20px)                                                      |
| `fontSize2xl`        | 1.5rem (24px)                                                       |
| `fontSize3xl`        | 2rem (32px)                                                         |
| `fontWeightNormal`   | 400                                                                 |
| `fontWeightMedium`   | 500                                                                 |
| `fontWeightSemibold` | 600                                                                 |
| `fontWeightBold`     | 700                                                                 |
| `lineHeightTight`    | 1.25                                                                |
| `lineHeightNormal`   | 1.5                                                                 |
| `lineHeightRelaxed`  | 1.75                                                                |

#### `borderRadius`

| Token  | Value          |
| ------ | -------------- |
| `none` | 0              |
| `sm`   | 0.25rem (4px)  |
| `md`   | 0.5rem (8px)   |
| `lg`   | 0.75rem (12px) |
| `xl`   | 1rem (16px)    |
| `full` | 9999px         |

#### `shadows`

| Token  | Description                     |
| ------ | ------------------------------- |
| `none` | none                            |
| `sm`   | subtle 1px lift (cards at rest) |
| `md`   | elevated card / popover         |
| `lg`   | dropdown / overlay shadow       |
| `xl`   | modal / high-elevation surface  |

#### `zIndex` — Layering Scale

| Token      | Value | Usage                          |
| ---------- | ----- | ------------------------------ |
| `base`     | 0     | Default document flow          |
| `sticky`   | 1100  | Sticky table headers/columns   |
| `dropdown` | 1000  | Dropdowns, VirtualSelect panel |
| `modal`    | 1300  | Modal dialogs                  |
| `popover`  | 1400  | Popovers above modals          |
| `tooltip`  | 1500  | Tooltips (always on top)       |

#### `transitions` & `easing`

| Token    | Value | Token       | Curve                          |
| -------- | ----- | ----------- | ------------------------------ |
| `fast`   | 150ms | `easeIn`    | `cubic-bezier(0.4, 0, 1, 1)`   |
| `normal` | 200ms | `easeOut`   | `cubic-bezier(0, 0, 0.2, 1)`   |
| `slow`   | 300ms | `easeInOut` | `cubic-bezier(0.4, 0, 0.2, 1)` |
| `slower` | 500ms | `linear`    | `linear`                       |

#### `tooltip` (component-specific)

| Token           | Value | Purpose                                |
| --------------- | ----- | -------------------------------------- |
| `arrowSize`     | 12px  | Width and height of the rotated square |
| `arrowOffset`   | -6px  | Pulls arrow flush to the tooltip edge  |
| `slideDistance` | 4px   | Entrance/exit translate distance       |

#### `backdropBlur`

| Token      | Value        | Purpose                                                                    |
| ---------- | ------------ | -------------------------------------------------------------------------- |
| `floating` | `blur(10px)` | A small panel floating over content (tooltip, actions popover) stays light |

Only values two or more surfaces share become a token here. A blur used once
stays in its component's own `*.stylex.ts`, and the full-chrome surfaces take
theirs from the theme's `glassBackdropFilter*` color tokens.

---

### `tokens/colors.stylex.ts` — Semantic Color Tokens

Defines the color tokens with `stylex.defineVars`. Each defaults to its built-in value: the light one, and the dark one under `prefers-color-scheme: dark`. A theme that names only some tokens leaves the rest on those values, wherever it is applied ([ADR-165](../../../../docs/decisions/ADR-165-colour-tokens-default-to-the-built-in-palette.md)).

Color categories:

| Category                | Tokens                                                                                                                                                                                               |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Brand**               | `brandPrimary`, `brandSecondary` + `Hover`, `Active`, `Background`, `CardText`, `Text` variants                                                                                                      |
| **Semantic**            | `success`, `error`, `warning`, `info` + `Background`, `CardText`, `Hover`, `Text` variants                                                                                                           |
| **Neutral backgrounds** | `backgroundPrimary`, `backgroundSecondary`, `backgroundTertiary`                                                                                                                                     |
| **Surfaces**            | `surfacePrimary`, `surfaceSecondary`, `surfaceElevated`, `surfaceStripe`                                                                                                                             |
| **Borders**             | `borderPrimary`, `borderSecondary`, `borderFocus`                                                                                                                                                    |
| **Text**                | `textPrimary`, `textSecondary`, `textTertiary`, `textInverse`                                                                                                                                        |
| **Interactive**         | `hover`, `active`, `overlay`, `shadowHover`                                                                                                                                                          |
| **Disabled**            | `disabled`, `disabledText`                                                                                                                                                                           |
| **Glass / gradient**    | `glassBackgroundColorPrimary/Secondary/Tertiary`, `glassBackdropFilterPrimary/Secondary`, `glassGradientBackground`, `glassGradientBackdrop`, `gradientLinearBackground`, `gradientRadialBackground` |

`brandPrimaryText` and `brandPrimaryTextActive` are text in the brand colour on the page
background, not text on a brand fill. The text on the `brandSecondary` fill is
`brandSecondaryText`.

Text on the pale `*Background` wash or on the page uses `*CardText`, never the
white `*Text`. Which foreground belongs on the solid fill (the bare `error`,
`info`, `success` or `warning` colour) is not measured here.

Each component below has a `*.tokens.test.ts` that compiles its StyleX module and
holds the listed status styles to 4.5:1 in both themes. `StatusBadge`, `InfoBox`
and `DetailsSection` are measured on the wash each style sets, laid over every
surface in `PAGE_BACKGROUNDS`, and `Text` and `FormFieldChrome` on each of those
surfaces directly. A translucent surface is composited over `backgroundPrimary`.
`ToggleSwitch` holds its knob to 3:1 on the track and an icon to 3:1 on the knob,
off and on, over the same surfaces. It does so in both built-in themes and in two
application themes that keep `textSecondary` on `surfaceSecondary` and
`brandSecondaryText` on `brandSecondary` readable but not the `brandPrimary` pair.

`NotificationItem`'s dismiss buttons are measured on the base `surfacePrimary`
only. They are drawn on a gradient toward the solid status colour, which the test
does not model, so their test is a floor on the base surface and not proof of AA
(tracked on #1612).
`Card` has no such test. `themeTextContrast.test.ts` measures every `*CardText`
on its wash over those same surfaces, and on the surfaces directly, as token
pairs.

---

### `tokens/commons.stylex.ts` — Shared Style Recipes

Reusable `stylex.create` rule sets shared across interactive components (Button, NavLink, Toolbar items). Depends on `base.stylex.ts` and `colors.stylex.ts`.

| Export                          | Purpose                                                                                   |
| ------------------------------- | ----------------------------------------------------------------------------------------- |
| `baseInteractiveStyles.element` | Base flex container for buttons/links: appearance, focus ring, transitions, cursor        |
| `baseInteractiveStyles.label`   | Truncatable text label, hides at container widths below 60px                              |
| `baseInteractiveStyles.icon`    | Fixed 20×20 flex icon container                                                           |
| `rippleBase.ripple`             | Radial ripple expansion animation on `:active`                                            |
| `colorVariants`                 | `primary`, `secondary`, `ghost`, `outline`, `error`, `danger-ghost`, `success`, `warning` |
| `sizeVariants`                  | `embedded`, `mini`, `sm`, `md`, `lg` — see table below                                    |
| `orientationVariants`           | `horizontal` (center-justified) / `vertical` (start-justified) for nav rendering          |
| `skelleton`                     | `loadingOverlay` and `placeholderBar` with shimmer keyframe animation                     |

#### `sizeVariants` — Exact Dimensions

| Size       | Height         | paddingBlock | paddingInline | fontSize  | borderRadius |
| ---------- | -------------- | ------------ | ------------- | --------- | ------------ |
| `embedded` | 1.5rem (24px)  | xxs (4px)    | xxs (4px)     | xs (12px) | sm (4px)     |
| `mini`     | 1.75rem (28px) | xs (8px)     | xs (8px)      | sm (14px) | sm (4px)     |
| `sm`       | 2rem (32px)    | xs (8px)     | sm (12px)     | sm (14px) | sm (4px)     |
| `md`       | 2.5rem (40px)  | sm (12px)    | md (16px)     | md (16px) | md (8px)     |
| `lg`       | 3rem (48px)    | md (16px)    | lg (24px)     | lg (18px) | lg (12px)    |

#### `colorVariants` — Visual Behaviour

| Color          | Background       | Border           | Text                 | Hover effect        |
| -------------- | ---------------- | ---------------- | -------------------- | ------------------- |
| `primary`      | `brandSecondary` | `borderPrimary`  | `brandSecondaryText` | radial white ripple |
| `secondary`    | `brandSecondary` | `brandSecondary` | `brandSecondaryText` | radial white ripple |
| `ghost`        | transparent      | transparent      | `textPrimary`        | `hover` bg + ripple |
| `outline`      | transparent      | `borderPrimary`  | `textPrimary`        | `hover` bg + ripple |
| `error`        | `error`          | `error`          | `errorText`          | radial white ripple |
| `success`      | `success`        | `success`        | `successText`        | radial white ripple |
| `warning`      | `warning`        | `warning`        | `warningText`        | radial dark ripple  |
| `danger-ghost` | transparent      | transparent      | `textSecondary`      | `error` bg on hover |

---

### `tokens/drawerSection.stylex.ts` — Table Drawer Shared Styles

Domain-scoped styles extracted from Table Settings Drawer sections to avoid repetition. Used by `SortingSection`, `AddFilterSection`, `ColumnOrderSection`, `ActiveFiltersList`, `GeneralSettingsSection`, and related components.

| Export                              | Key Rules                                                     |
| ----------------------------------- | ------------------------------------------------------------- |
| `drawerSectionStyles.container`     | `flex-direction: column`, `gap: md`                           |
| `drawerSectionStyles.containerFull` | Same + `height: 100%`                                         |
| `drawerSectionStyles.sectionMain`   | Fills height, pushes footer to bottom                         |
| `drawerSectionStyles.header`        | Secondary text, small bold, bottom margin                     |
| `drawerSectionStyles.headerRow`     | Flex row, `height: 28px`, space-between                       |
| `drawerSectionStyles.headerTitle`   | Like `header` but without bottom margin (used in `headerRow`) |
| `drawerSectionStyles.headerToolbar` | Flex row for mini action buttons in `headerRow`               |
| `drawerSectionStyles.subsection`    | `flex-direction: column`, `gap: sm`                           |
| `drawerSectionStyles.list`          | Vertical list, `gap: sm`                                      |
| `drawerSectionStyles.itemRow`       | Horizontal row, `gap: sm`, vertically centered                |

---

### `tokens/filters.stylex.ts` — Filter Input Shared Styles

Domain-scoped styles for filter input components in the Table. Provides consistent input heights, borders, and focus rings.

| Export                          | Key rules                                                                                 |
| ------------------------------- | ----------------------------------------------------------------------------------------- |
| `filterBaseStyles.container`    | `flex-direction: column`, `gap: sm`                                                       |
| `filterBaseStyles.input`        | Full-width, `height: 2.25rem`, inset focus ring, at least 16px text with a coarse pointer |
| `filterBaseStyles.inputWrapper` | `position: relative`, clipped height                                                      |
| `filterBaseStyles.inputGroup`   | Horizontal input + addon row                                                              |
| `filterBaseStyles.separator`    | Secondary text for "between" operators                                                    |

---

### `tokens/surfaces.stylex.ts` — Shared Surface Recipes

Reusable surface `stylex.create` recipes composed ahead of a component's own
layout styles. Each carries a surface and nothing that positions or sizes it —
fill, border and radius, never padding, gap or display — because the consumers
disagree on every one of those, and a recipe overridden three different ways
stops being a recipe.

| Export                          | Composed from                                                                                                                              | Consumers                                             |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| `surfaceStyles.glass`           | `glassBackdropFilterPrimary` + `glassBackgroundColorPrimary` + `glassGradientBackground`                                                   | `Modal`                                               |
| `surfaceStyles.glassPanel`      | `glassBackdropFilterPrimary` + `glassBackgroundColorPrimary`                                                                               | `SidePanel`, `TableActionsPopover`                    |
| `surfaceStyles.interactiveCard` | `borderPrimary` 1px + `borderRadius.md` + `glassBackgroundColorSecondary` → `:hover surfaceElevated`, transitioned over `transitions.fast` | `DraggableListItem`, `FilterItem`, `RadioOptionGroup` |

`glass` and `glassPanel` are the translucent **chrome** surfaces and differ only
in the radial tint; the choice is by role. `glass` is for a surface that is the
focus of the screen; `glassPanel` for chrome that frames or floats over content,
where the tint would compete with what is behind it. `interactiveCard` is not
chrome but **content** — the resting card for rows and option cards that answer
the pointer.

`Modal` consumes `glass` as `stylex.props(surfaceStyles.glass, modalStyles.dialog)`;
the `glassGradientBackground`/`glassGradientBackdrop` tokens are theme-invariant
(identical light/dark) so the Modal renders pixel-identically to the former
hardcoded gradient.

`glassPanel` exists because the drawer and the table actions menu have to keep
matching: the popover previously carried a hardcoded opaque `#0f172a` and an
explicit `backdropFilter: 'none'`, so it read as a different material from the
settings drawer open beside it. Both now compose the same recipe, which is what
makes the match survive a change to either. The popover overrides only the
`backdropFilter`, with the lighter `backdropBlur.floating`, so a small menu floating over the
grid keeps the content behind it legible; the fill stays the recipe's.

`interactiveCard` is the resting card for rows and option cards that answer the
pointer. Its three consumers compose it inside their own `*.stylex.ts` rather
than at the call site, so the component files stay free of design-system
imports: `item: { ...surfaceStyles.interactiveCard, ...localStyles.item }`.

Two traps, both consequences of StyleX merging by property key:

- **Never compose two recipes from this file onto one element.** All three
  declare `backgroundColor`, so the later wipes the earlier's fill instead of
  layering.
- **A consumer that needs an extra state on a recipe-owned property must restate
  the recipe's default.** A value-level conditional compiles to a single property
  key, so `borderColor: { ':focus-visible': x }` replaces the whole key and
  silently drops the resting border. StyleX 0.19 removed selector nesting, so
  there is no way to add one state in isolation. `DraggableListItem.item` is the
  worked example.

Not to be confused with `Card`'s `interactiveVariants.hoverable`, which is a
different, shadow-based lift over an opaque `surfacePrimary` fill at
`borderRadius.lg`.

---

### Built-in themes

`colors.stylex.ts` holds one table with the dark and the light value of every token. The token defaults come from it, and so do the three `stylex.createTheme` calls: `lightTheme`, `darkTheme`, and `systemTheme`, which takes the light values and, under `prefers-color-scheme: dark`, the dark ones. The table, the defaults and the themes share one module because StyleX evaluates values within a file only ([ADR-154](../../../../docs/decisions/ADR-154-the-system-theme-is-decided-in-css.md)).

The themes share the same base anchors for semantic colors (`success`, `error`, `warning`, `info`) but invert neutral scales:

- **Light**: dark text on light surfaces (`textPrimary` ≈ `oklch(25%...)`)
- **Dark**: light text on dark surfaces (`textPrimary` ≈ `oklch(92%...)`)

Interactive state layers (`hover`, `active`) are also inverted — light uses dark-on-light overlays; dark uses light-on-dark overlays.

A token compiles to `var(--…)`, so a style never joins text or a number to one: a browser drops `var(--…)80` and `var(--…)1`. Use `color-mix(in srgb, ${colors.hover} 50%, transparent)` for a part of a colour and `calc(${zIndex.sticky} + 1)` for a sum. `joinedValues.test.ts` compiles every `*.stylex.ts` module and refuses a joined value.

Every colour value is a literal: a hex colour, `oklch()` or `lab()`. A relative colour such as `oklch(from brandPrimary l-0.05 c h)` is not valid here, because a token name is not a CSS colour, and a browser drops a declaration whose custom property holds one. `themeStateColors.test.ts` refuses such a value, and holds `borderFocus` to 3:1 on every background token and the text on each hover and active fill to 4.5:1.

A focus ring on a button, an input or a select is a 2px `borderFocus` outline, and so is the one around the track of a switch. Tabs, breadcrumbs, inline links, radio buttons and the rows of a draggable list use `brandPrimaryCardText`, and heatmap links `textPrimary`. A control whose parent clips its overflow draws it inside its own edge with `outlineOffset: '-2px'`.

---

### `constants/` — JS Constants

Named pixel values for icon sizes consumed wherever the `size` prop on Icon components is set.

| Constant        | Value | Typical usage                         |
| --------------- | ----- | ------------------------------------- |
| `ICON_SIZE_XXS` | 10px  | —                                     |
| `ICON_SIZE_XS`  | 12px  | Tag close icon                        |
| `ICON_SIZE_SM`  | 14px  | Header sort indicators, header menu   |
| `ICON_SIZE_MD`  | 16px  | Drawer/toolbar buttons, list icons    |
| `ICON_SIZE_LG`  | 20px  | Side-panel titles, toolbar navigation |

---

## Theme Application Flow

`ThemeProvider` holds the reader's preference: the saved choice, else `defaultTheme`. `AppBackground` applies the built-in theme and the `color-scheme` of that preference, and the app's `themeOverrides` entry inside them ([ADR-152](../../../../docs/decisions/ADR-152-app-themes-layer-inside-the-built-in-theme.md)). It renders from `preference` and never from `isDarkMode`, which is unknown on the server under `system`. Outside a `ThemeProvider` it applies no theme, so the tokens keep what an ancestor set.

With `themes`, `NamedThemeProvider` takes the place of `ThemeProvider`: the pick, else the saved key, else `defaultKey`. It gives `AppBackground` the chosen option's `colorScheme` as `preference` and its `styles` as the override, so the surface is themed as above. `AppDocument` renders outside the providers and puts the same choice on `<html>`: `color-scheme`, `documentColors` for the tokens the theme leaves out, then the theme. Both read the pick from `pickedThemeStore` ([ADR-196](../../../../docs/decisions/ADR-196-named-themes-share-one-pick-and-put-the-built-in-values-under-it-on-html.md)).

Components never reference a theme directly — they consume `colors.*` tokens, which resolve automatically via CSS custom properties.

---

## Import Patterns

There is no root `index.ts` barrel for `design-system`. All imports use direct subdirectory paths:

```ts
// Structural tokens
import {
  spacing,
  typography,
  borderRadius,
} from '@/design-system/tokens/base.stylex';

// Color tokens
import { colors } from '@/design-system/tokens/colors.stylex';

// Shared recipes
import {
  baseInteractiveStyles,
  colorVariants,
  sizeVariants,
} from '@/design-system/tokens/commons.stylex';

// Domain styles
import { drawerSectionStyles } from '@/design-system/tokens/drawerSection.stylex';
import { filterBaseStyles } from '@/design-system/tokens/filters.stylex';

// Shared surface recipes
import { surfaceStyles } from '@/design-system/tokens/surfaces.stylex';

// Theme objects (Root only)
import {
  darkTheme,
  lightTheme,
  systemTheme,
} from '@/design-system/tokens/colors.stylex';

// Icon size constants
import { ICON_SIZE_MD } from '@/design-system/constants';
```

---

## Design Tradeoffs

| Decision                                            | Consequence                                                                                                                                                             |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **OKLCH color space**                               | Perceptually uniform, so a hover or active value is a small step in lightness from the resting one. Each value is written out. Not supported in very old browsers.      |
| **CSS custom property bridging**                    | `defineVars` emits CSS vars; `createTheme` overrides them. Components reference the var names, not raw values — themes swap with a single class on the root.            |
| **No root barrel**                                  | Consumers must know which subpath to import from. Prevents accidental coupling to all token files, but requires longer import paths.                                    |
| **`commons.stylex.ts` for shared recipes**          | Centralises button/link visual logic; reduces per-component duplication. Assumes all interactive elements share the same base shape — outliers need local overrides.    |
| **Domain token files (`drawerSection`, `filters`)** | Extracts repeated layout patterns into a shared location. Creates a light coupling from the token layer to specific domain concerns, which is a layering tradeoff.      |
| **Static shadows in `base`**                        | Shadow scale uses static `rgba` rather than theme variables — they do not invert between light and dark. `shadowHover` in `colors` is the exception and is theme-aware. |
