# Navbar Component

A flexible navigation Navbar component that can render buttons or navigation links with support for both vertical and horizontal orientations.

**It is internal to `@lcabrera/ui`.** The package's export map carries the
Navbar types subpath and no barrel beside it, so the component itself does not
resolve from outside the package; a consumer reaches it by rendering `AppShell`,
which composes it. The examples below are written from inside the package and
use its own `#ui/*` specifier.

## Features

- ✅ **Flexible rendering**: Supports both buttons and NavLinks
- ✅ **Dual orientation**: Works vertically (sidebar) or horizontally (top bar)
- ✅ **Responsive**: Uses container queries to adapt layout
- ✅ **Accessible**: Includes proper ARIA attributes and navigation semantics
- ✅ **Testable**: Built-in `data-testid` support
- ✅ **Design system**: Uses tokens from the design system
- ✅ **Active state**: NavLinks show active state automatically

## Usage

### Basic Vertical Navigation (SidePanel)

```tsx
import { Navbar } from '#ui/components/Navbar';
import { Home, Settings, User } from 'lucide-react';

const items = [
  {
    type: 'link',
    to: '/',
    label: 'Home',
    icon: <Home size={20} />,
    'data-testid': 'nav-home',
  },
  {
    type: 'link',
    to: '/settings',
    label: 'Settings',
    icon: <Settings size={20} />,
    'data-testid': 'nav-settings',
  },
];

<Navbar
  items={items}
  orientation='vertical'
  aria-label='Main navigation'
  data-testid='main-Navbar'
/>;
```

### Horizontal Action Bar

```tsx
const actions = [
  {
    type: 'button',
    label: 'Save',
    icon: <Save size={20} />,
    onClick: handleSave,
    'data-testid': 'action-save',
  },
  {
    type: 'button',
    label: 'Export',
    icon: <Download size={20} />,
    onClick: handleExport,
    variant: 'primary',
    'data-testid': 'action-export',
  },
];

<Navbar
  items={actions}
  orientation='horizontal'
  aria-label='Document actions'
/>;
```

### Mixed Buttons and Links

```tsx
const mixedItems = [
  {
    type: 'link',
    to: '/profile',
    label: 'Profile',
    icon: <User size={20} />,
  },
  {
    type: 'button',
    label: 'Logout',
    onClick: handleLogout,
    variant: 'error',
  },
];

<Navbar items={mixedItems} aria-label='User menu' />;
```

## Props

### NavbarProps

| Prop          | Type                         | Required | Default      | Description                         |
| ------------- | ---------------------------- | -------- | ------------ | ----------------------------------- |
| `items`       | `NavbarItem[]`               | ✅       | -            | Buttons, links and groups of them   |
| `orientation` | `'horizontal' \| 'vertical'` | -        | `'vertical'` | Layout direction                    |
| `aria-label`  | `string`                     | ✅       | -            | Accessible label for the navigation |
| `data-testid` | `string`                     | -        | -            | Test identifier for the Navbar      |

### NavbarButtonItem

| Prop         | Type                     | Required | Description                                        |
| ------------ | ------------------------ | -------- | -------------------------------------------------- |
| `type`       | `'button'`               | ✅       | Item type                                          |
| `label`      | `string`                 | ✅       | Button text                                        |
| `icon`       | `ReactNode`              | -        | Optional icon                                      |
| `onClick`    | `() => void`             | -        | Click handler                                      |
| `variant`    | `ButtonProps['variant']` | -        | Button color variant                               |
| `size`       | `ButtonProps['size']`    | -        | Button size (defaults to the Navbar's `size`)      |
| `isDisabled` | `boolean`                | -        | Disabled state                                     |
| `isIconOnly` | `boolean`                | -        | Draw a square, icon-only button named by the label |

Every other `ButtonProps` member the item sets, such as `aria-pressed`, `id` or
`data-testid`, reaches the rendered `Button`. The item's `aria-label`,
`customStylex`, `orientation`, `tooltipContent` and `tooltipPlacement` win over
what the Navbar derives, and its `customStylex` applies after the Navbar's own
style.

A labelled item spans its row and aligns its label to the start at every size,
button and link alike. A compact Navbar, or an item that sets `isIconOnly`,
draws the item and its list item as a square sized to the Navbar's `size`, with
the label as its accessible name and tooltip. An item's own `isIconOnly` wins
over the Navbar's `isCompact`, so `isIconOnly: false` keeps a labelled item in a
compact Navbar.

### NavbarGroupConfig

| Prop              | Type                    | Required | Description                                                                   |
| ----------------- | ----------------------- | -------- | ----------------------------------------------------------------------------- |
| `type`            | `'group'`               | ✅       | Item type                                                                     |
| `id`              | `string`                | ✅       | Keys the remembered fold; unique in the list, the same in every language      |
| `label`           | `string`                | ✅       | Heading text                                                                  |
| `items`           | `NavbarControlConfig[]` | ✅       | Buttons and links; with none, the group renders nothing                       |
| `isCollapsible`   | `boolean`               | -        | Defaults to `true`; `false` draws a plain heading over items that always show |
| `isInitiallyOpen` | `boolean`               | -        | Defaults to `true`; applies until the reader folds or unfolds the group       |

A group that draws its heading needs `GlobalSettingsProvider` and a data router
above it, because the fold lives in the global settings. A compact Navbar draws no heading: it shows
every item and a line between a group and its neighbours. A horizontal Navbar
shows a group's items in line.

### NavbarLinkItem

| Prop            | Type        | Required | Description                                       |
| --------------- | ----------- | -------- | ------------------------------------------------- |
| `type`          | `'link'`    | ✅       | Item type                                         |
| `to`            | `string`    | ✅       | Navigation target                                 |
| `label`         | `string`    | ✅       | Link text                                         |
| `icon`          | `ReactNode` | -        | Optional icon                                     |
| `end`           | `boolean`   | -        | Match exact path only                             |
| `aria-current`  | `string`    | -        | Current page indicator                            |
| `opensInNewTab` | `boolean`   | -        | Open in a new tab, with a hint for screen readers |
| `data-testid`   | `string`    | -        | Test identifier                                   |

## Responsive Behavior

The Navbar uses container queries to adapt its layout:

- **Vertical orientation**: Always displays items in a column
- **Horizontal orientation**:
  - Wraps items by default
  - Switches to column layout when container width < 400px

## Accessibility

- Uses semantic `<nav>` element
- Requires `aria-label` for screen readers
- NavLinks include proper `aria-current` support
- Focus indicators follow design system
- Keyboard navigation fully supported

## Styling

The component uses StyleX with design system tokens:

- Colors: From `colors.stylex`
- Spacing: From `base.stylex`
- Active state: Custom highlight with brand colors
- Hover state: Subtle background change
- Focus state: Visible outline for accessibility

## Testing

Each item should have a unique `data-testid`:

```tsx
const items = [
  { type: 'link', to: '/', label: 'Home', 'data-testid': 'nav-home' },
  { type: 'button', label: 'Action', 'data-testid': 'action-btn' },
];
```

## Examples

The worked usage is `Navbar.test.tsx`, which renders both item shapes (`type:
'link'` with `to`, and `type: 'button'` with `onClick`) and asserts the rendered
element for each. It is a test file, and the published package excludes those, so
it is beside this file in the repository and not in an install.

There is no `Navbar.examples.tsx`. This section pointed at one for a long time
and nothing noticed, because the documented-path gate did not check a relative
link unless it ended in `.md` (#756).
