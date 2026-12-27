---
id: my-navigation-links-sit-in-groups-each-reader-folds
lines:
  - application
persona: application-developer
state: met
packages:
  - ui
requires: []
issues:
  - 2141
  - 2167
evidence:
  - type: command
    ref: vp run test:ci
  - type: test
    ref: packages/ui/src/components/AppNavigation/AppNavigation.groups.test.tsx
  - type: test
    ref: packages/ui/src/components/Navbar/NavbarGroup/NavbarGroup.test.tsx
  - type: test
    ref: packages/ui/src/components/Navbar/NavbarGroup/NavbarGroupHeading/NavbarGroupHeading.component.test.tsx
  - type: test
    ref: packages/ui/src/components/Navbar/NavbarGroup/utils/getGroupStyle.util.test.ts
  - type: doc
    ref: packages/ui/README.md
---

# My navigation puts related links under headings each reader can fold

## Statement

My app has more pages than one undivided list can carry. I want to put a heading
over links that belong together, and let each reader fold the groups they rarely
use. The app should remember what they folded, and the page should not jump when
it loads.

## Acceptance

- Links and groups mix in the order given, and a group with no links leaves
  nothing behind. Decided by `AppNavigation.groups.test.tsx` → "draws links and
  groups in the given order and leaves an empty group out".
- A heading folds and unfolds its links, and folded links are hidden from the
  keyboard and from assistive technology. Decided by
  `AppNavigation.groups.test.tsx` → "folds and unfolds the list its heading
  controls".
- A heading looks different from the links under it, and a group with a heading
  has more space above it than its links have between them. Decided by
  `NavbarGroupHeading.component.test.tsx` → "looks like a heading with
  isCollapsible %s" and `getGroupStyle.util.test.ts` → "sets a group with a
  heading apart by space instead of a separator".
- What a reader folded is saved by the group's `id` and is in the server's HTML.
  Decided by `AppNavigation.groups.test.tsx` → "saves each fold by group id beside
  the other navigation choices" and "applies the saved folds in the server HTML".
- A folded group that holds the current page says so and stays folded. Decided by
  `AppNavigation.groups.test.tsx` → "marks the heading of a folded group that
  holds the page, and keeps it folded".
- The collapsed sidebar shows every link, with a line between groups. Decided by
  `AppNavigation.groups.test.tsx` → "shows every link in the compact sidebar
  whatever is folded" and `NavbarGroup.test.tsx` → "separates neighbours once in a
  compact Navbar".
