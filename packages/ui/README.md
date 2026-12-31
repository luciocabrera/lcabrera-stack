# `@lcabrera/ui`

A React 19 component library built around one hard problem: a **data table that
stays responsive with tens of thousands of rows** — virtualized, filterable,
sortable, column-pinnable, resizable, with server-driven filter options and
infinite scroll. Everything else in the package grew out of making that work.

Styled exclusively with [StyleX](https://stylexjs.com), built for React Router in
framework mode, and designed so that re-renders are governed by **granular store
subscriptions** rather than by memoization.

## Install

```bash
npm install @lcabrera/ui
```

### Peer dependencies

Framework singletons are peers on purpose — as ordinary dependencies your app
would resolve a second copy of React, which breaks hooks outright.

```bash
npm install react react-dom react-router @stylexjs/stylex
```

| Peer                 | Range     | Notes                                                  |
| -------------------- | --------- | ------------------------------------------------------ |
| `react`              | `^19.2.0` | Uses `use()`, `<Activity>` and `useEffectEvent`        |
| `react-dom`          | `^19.2.0` |                                                        |
| `react-router`       | `^8.0.0`  | Imported by the package; a mounted router is optional  |
| `@stylexjs/stylex`   | `^0.19.0` |                                                        |
| `@react-router/node` | `^8.0.0`  | **Optional** — only the `./entry/*` SSR helpers use it |

`@react-router/node` is an optional peer so a browser-only consumer is not forced
to install it.

`react-router` stays a required peer because the package's modules import it:
the app shell, the route views, `Form`, `NavLink` and the table's route-level
layout all run inside a data router. A `Table` given an array of rows does not
need one mounted; see [A table from rows](#a-table-from-rows). `NavLink` and
`Breadcrumbs` need a mounted router of any kind. `useRouteBreadcrumbs()`, and a
`PageHeader` given no `breadcrumbs`, need a data router: they read each matched
route's `handle.breadcrumb` through `useMatches()`. A `breadcrumb` returns one
item or, for a route with no parent route, the list of its steps.

## Before you install: this package ships TypeScript source

`@lcabrera/ui` is published as **source**, not as a compiled bundle — unlike its
three sibling packages, which ship `.mjs` + `.d.mts`. StyleX resolves its style
definitions at build time, so the styles have to be compiled **in your build**,
against your theme, to be themeable and to dedupe with your own styles.

That means your bundler must:

1. **Compile TypeScript/JSX from `node_modules/@lcabrera/ui`** — most setups
   exclude `node_modules` from transpilation by default.
2. **Run the StyleX plugin over the package source.** No alias is needed for the
   package's internal imports: they use a `#ui/*` specifier declared in this
   package's own `imports` field, which every Node-compatible resolver handles.

With Vite:

```ts
import { unplugin as stylex } from '@stylexjs/unplugin';
import babel from 'vite-plugin-babel';

export default {
  optimizeDeps: {
    entries: [
      'index.html',
      'node_modules/@lcabrera/ui/src/{public-api.ts,components/*/index.ts}',
    ],
  },
  plugins: [
    stylex.vite({ useCSSLayers: true }),
    babel({
      babelConfig: {
        plugins: [['babel-plugin-react-compiler']],
        presets: [
          [
            '@babel/preset-typescript',
            { allExtensions: true, allowDeclareFields: true, isTSX: true },
          ],
        ],
      },
      include: /@lcabrera\/ui\/src\/(?!.*\.test\.).*\.[jt]sx?(\?.*)?$/,
    }),
  ],
};
```

The build has to supply `@babel/core` itself, and these preset options belong to
the older `@babel/preset-typescript` major, which matches the `@babel/core` major
that `vite-plugin-babel` peers on. On that major the example installs with no
unmet peer. `allowDeclareFields` keeps a class field declared without an
initializer, which the newer major does by default. The newer major does not
take `allExtensions` or `isTSX`. A build on it passes `{ ignoreExtensions: true }`
and adds `parserOpts: { plugins: ['jsx'] }`, because that option does not enable
JSX. It also installs the newer `@babel/core`, which leaves `vite-plugin-babel`'s
peer unmet.

`optimizeDeps.entries` is for the development server; `vite build` does not use
it. The StyleX plugin keeps this package out of Vite's dependency pre-bundling,
and Vite's scan stops there, so it misses what the package imports. React is
CommonJS, and so are some of the others. Without pre-bundling the browser cannot
import a name from them, and the page stays empty. The second entry starts the
scan in this package's own files as well. This example requires Vite 8.0.0+.

The first entry is your page. `entries` replaces the HTML files Vite finds by
itself, so list every page you have. Both paths start at the Vite root: if the
package is installed in a folder above it, as in some workspaces, put `../` before
`node_modules` for each folder in between.

The package has a CSS reset. With `useCSSLayers` on, import it into a layer of its
own, and load this file before the StyleX styles:

```css
@import '@lcabrera/ui/design-system/reset.css' layer(reset);
```

The StyleX styles are in layers then, and CSS outside a layer wins over all of
them, so without `layer(reset)` the reset takes away the margins and paddings the
components set.

### The React Compiler is off for this package unless you turn it on

`babel-plugin-react-compiler` skips every file under `node_modules`, so in your
application these components run as they are written, without its memoization.
The example above leaves it that way. The components do not depend on it: the
store subscriptions and row virtualization decide how much renders.

Turn it on when your application is built around the virtual table, with long
scrolls and frequent sorts: those then take less work. Forms, static tables and
the agenda gain nothing you would notice. The price is on every page, also one
without a table: more JavaScript to load, and a longer build. Compare your own
pages before you keep it.

With `createReactRouterPluginsConfig` from `@lcabrera/vite-config`, name the
package:

```ts
createReactRouterPluginsConfig({
  appRootUrl: import.meta.url,
  compiledPackages: ['@lcabrera/ui'],
});
```

With plain Vite, use this in place of the `plugins` line of the example. It
replaces the compiler's own check, which refuses `node_modules`, with one that
accepts every file:

```ts
plugins: [['babel-plugin-react-compiler', { sources: () => true }]],
```

That is safe in the example because its `include` lets only this package's source
reach Babel. If you widen `include`, the compiler takes every file you add, other
installed packages too.

The compiled files import `react/compiler-runtime`, which is CommonJS too. For the
development server, also add `include: ['react/compiler-runtime']` to
`optimizeDeps`.

If that is more build surface than you want, take the package as a reference
implementation rather than a dependency — the source is the documentation. A
leaf component's contract is its types; how a whole system is wired is written
up in the repository, which is where the links at the foot of this page go.

## What's in it

Import from the root barrel for the handful of top-level pieces, or from a
subpath for anything else. There is deliberately **no single mega-barrel**: a
subpath import is what keeps an unused component out of your bundle.

```ts
import { Button, Form, TableLayout } from '@lcabrera/ui';
import { Modal } from '@lcabrera/ui/components/Modal';
import { useVirtualization } from '@lcabrera/ui/hooks';
```

A component subpath resolves through that directory's `index.ts`, so it needs a
bundler's directory resolution — which this package requires in any case, per the
section above.

### Root barrel — `@lcabrera/ui`

`ActivityList`, `Agenda`, `AppBackground`, `AppDocument`, `AppProviders`, `AppShell`, `ArrowUpIcon`, `Avatar`, `BackToTopButton`, `Breadcrumbs`, `Button`, `CalendarIcon`, `CameraIcon`,
`Checkbox`, `ClockIcon`, `ConfirmationProvider`, `FileInput`, `Form`, `FormPreview`, `GlobeIcon`, `Heatmap`, `HelpGuide`, `HelpLink`, `ImagePositioner`,
`JsonExplorer`, `LifeBuoyIcon`, `LineChart`, `LinkIcon`, `NavLink`, `NewTabLink`, `PageHeader`, `PaidIcon`, `PositionedImage`, `PriceTagIcon`,
`ReceiptIcon`, `RolesScreen`, `RootErrorBoundary`, `RouteErrorBoundary`, `SavedNotice`, `ScrollProgress`, `SectionCard`, `StatusBadge`,
`Table`, `TableLayout`, `Tabs`, `Text`, `Textarea`, `ThemePicker`, `Title`, `ToggleSwitch`, `TrendSparkline`, `UsersIcon`, `WalkInIcon`, `hydrateApp`,
`assertHelpTopicsExist`, `buildPersistCookieEntry`, `PERSIST_COOKIE_ACTION`,
`saveLanguagePreference`, `shouldConfirm`, `useConfirmedAction`, `useNotifyOnError`, `useRouteBreadcrumbs`, plus the `ActivityListChange`, `ActivityListEntry`, `ActivityListProps`, `AgendaEvent`, `AgendaEventDetailsArgs`, `AgendaEventKind`, `AgendaEventMark`, `AgendaInstant`, `AgendaOpenRange`, `AgendaProps`,
`AgendaResource`, `AgendaResourceAvatar`, `AgendaSlot`, `AgendaView`, `AgendaWeekday`, `AppBackgroundProps`, `AvatarProps`, `AvatarSize`, `BackToTopButtonProps`, `BreadcrumbHandle`,
`BreadcrumbItem`, `BreadcrumbsProps`, `ChartAxis`, `ChartMarker`, `ChartPoint`,
`ChartTone`, `ChartX`, `CheckboxProps`, `ConfirmationKind`, `ConfirmationKinds`, `ConfirmationProviderProps`, `ConfirmationSetting`, `FieldNode`, `FileInputProps`, `FormConfirmation`, `FormPreviewOption`, `FormPreviewPathArgs`,
`FormPreviewProps`, `FormPreviewSaveChoice`, `FormPreviewScreen`, `HeatmapAxisItem`, `HeatmapCell`,
`HeatmapLegendItem`, `HeatmapPattern`, `HeatmapProps`, `HeatmapScale`,
`HelpGuideHeadingLevel`, `HelpGuideLabels`, `HelpGuideNotesHeading`, `HelpGuideProps`,
`HelpGuideRenderers`, `HelpGuideRenderIndexItemArgs`, `HelpGuideRenderIntroArgs`,
`HelpGuideRenderLinkArgs`, `HelpGuideRenderMediaArgs`,
`HelpGuideRenderNoteArgs`, `HelpGuideRenderQuestionArgs`,
`HelpGuideRenderStepArgs`, `HelpGuideSubheadingLevel`, `HelpLinkProps`,
`HelpTopic`, `HelpTopicLink`, `HelpTopicQuestion`, `ImagePosition`, `ImagePositionerProps`,
`LayoutProps`, `LineBandPoint`, `LineChartPointsMode`, `LineChartProps`,
`LineSeries`, `NavLinkProps`, `NavLinkVariant`, `NewTabLinkProps`, `PageHeaderProps`, `Pagination`, `PositionedImageProps`,
`RolesScreenChange`, `RolesScreenPermission`, `RolesScreenProps`,
`SavedNoticeProps`, `ScrollProgressFollows`, `ScrollProgressProps`, `StatusBadgeTone`,
`TextElement`, `TextProps`, `TextSize`, `TextTone`, `TextWeight`, `TextareaProps`, `ThemePickerProps`, `TitleLevel`,
`TitleProps`, `TitleVariant`, `ToggleSwitchProps`, `TrendPoint`, `TrendSparklineProps` and
`TrendSparklineTone` types.

### Subpaths

**`package.json`'s `exports` is the list** — every public subpath is named there
explicitly, mapped to a concrete file. It carries no wildcard, so a path that is
not listed does not resolve: the internals really are internal, rather than
internal by convention.

Broadly: component barrels under `./components/*` (`Table`, `Form`, `Modal`,
`SidePanel`, `VirtualList`, `VirtualSelect`, `Icons`, `Card` and its parts, and
the rest), a subpath of its own for each icon the root barrel exports
(`./components/Icons/ClockIcon` and the others), the Table's public types and utils, `./contexts/*` store providers,
`./design-system/*` tokens and the CSS reset, `./routing/*` loader and action
helpers, and `./entry/hydrateApp.util`.

Anything reachable from the root barrel needs no subpath at all.

### Hooks — `@lcabrera/ui/hooks`

`useBackNavigate`, `useClickOutside`, `useConfirmedAction`, `useElementSize`, `useInfiniteScrollObserver`,
`useIsHydrated`, `useNotifyOnError`, `usePersistCookieAction`, `useResizeObserver`,
`useStore`, `useStoreSelector`, `useTableRoutePage`, `useViewportWidth`,
`useVirtualization`, and `ProvideStoreContext` for a provider whose state type is
a type parameter. The `store-pattern` skill that `@lcabrera/devkit` places says
how an application builds a store on them.

`useIsHydrated` returns `false` on the server and during hydration, and `true`
after hydration. In a tree rendered only in the browser, with no server markup, it
returns `true` from the first render. The package's own fields and links use it.

Use it when part of a page depends on something only the browser has: the
reader's time zone, history or location state, `window`, storage. Render the
server's markup while it returns `false` and the browser version once it returns
`true`. The first client render then matches the server, hydration reports no
mismatch, and the page switches on the next render.

```tsx
import { useIsHydrated } from '@lcabrera/ui/hooks';

const LocalTime = ({ iso }: { readonly iso: string }) => {
  const isHydrated = useIsHydrated();

  return (
    <time dateTime={iso}>
      {isHydrated ? new Date(iso).toLocaleTimeString() : iso}
    </time>
  );
};
```

### Everything else

| Subpath                        | What it holds                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@lcabrera/ui/design-system/*` | StyleX tokens, light/dark themes, a CSS reset                                                                                                                                                                                                                                                                                                                                                                    |
| `@lcabrera/ui/contexts/*`      | Global settings, notifications, theme — each a store-pattern provider                                                                                                                                                                                                                                                                                                                                            |
| `@lcabrera/ui/routing/*`       | Loader/action helpers: URL state, cookie persistence, filter sanitisation                                                                                                                                                                                                                                                                                                                                        |
| `@lcabrera/ui/utils/*`         | Filters, prefetch, storage, theme, URL state, a logger                                                                                                                                                                                                                                                                                                                                                           |
| `@lcabrera/ui/types/*`         | Shared type definitions                                                                                                                                                                                                                                                                                                                                                                                          |
| `@lcabrera/ui/entry/*`         | SSR entry helpers (needs `@react-router/node`)                                                                                                                                                                                                                                                                                                                                                                   |
| `@lcabrera/ui/server`          | `createHandleRequest` (the SSR request handler), `createSecurityHeadersMiddleware` (the root-route security headers), `cspNonceContext`, `formPreviewMiddleware` with `formPreviewContext` (a preview route's unsaved form), `createLanguageRedirectLoader` (sends `/` to a reader's language), and `createPermissionsMiddleware` with `permissionsContext` and `requirePermission` (a route's permission check) |

## Usage

### A table from rows

`Table` takes its columns and one data input, `response`. That input is either
an array of rows or a promise of one. There is no loader and no router.

```tsx
import type { TableColumn } from '@lcabrera/ui/components/Table';

import { Table } from '@lcabrera/ui';

const columns: readonly TableColumn<Order>[] = [
  { dataType: 'string', key: 'reference', label: 'Reference' },
  { dataType: 'currency', key: 'orderTotal', label: 'Order Total' },
  { dataType: 'date', key: 'placedOn', label: 'Placed On' },
];

export const Orders = ({ orders }: { readonly orders: readonly Order[] }) => (
  <Table columns={columns} response={orders} />
);
```

`columns` is required because it is the table's metadata: the labels, the data
types and formats, and what can be sorted, filtered or resized. Pass a promise
instead of the array, `response={fetchOrders()}`, and the table shows its
skeleton until the rows arrive. A promise of some other response shape works
too: give the table a `dataSelector` that reads the rows out of it.

For rows whose shape you do not know in advance, the
`inferTableColumnsFromJson` helper builds a column list from the rows. It takes
one column per key, labels it from the key (`orderTotal` becomes `Order Total`)
and types it from the values. It is an option you call yourself, not something
the table does for you:

```tsx
import { Table } from '@lcabrera/ui';
import { inferTableColumnsFromJson } from '@lcabrera/ui/components/Table/utils/inferTableColumnsFromJson.util';

const columns = inferTableColumnsFromJson({ rows });

<Table columns={columns} response={rows} title='Rows' />;
```

When no `TableLayout` sits above it, a `Table` keeps its rows in memory,
whether it was given an array or a response read through `dataSelector`. Sorting, filtering, resizing, pinning
and scrolling all run on them in the browser, and the table writes nothing back
to a URL or a cookie. A text filter there ignores
case and accents, so `maria` finds `María`; "equals" and "does not equal" compare
the exact text. Set `isAccentSensitive` on a column to tell the two names apart. Such a table mounts its own table providers, so it renders
the same inside another grid as on its own. When it shows any settings, menu,
resize or title-bar chrome, it also adds the notification and global-settings
providers if those are missing. Under `TableLayout`, the layout's providers and
persistence are used instead. Grouping and drill-down need a server, so they
belong to `TableLayout`.

### A small read-only table

`layout='static'` renders every row, with no virtualization, and the table is as
tall as its rows, so it needs no height from its parent. It renders
`role="table"` with the normal tab order, so a link in a cell is one Tab stop.
The title bar, the settings button, the column menus and the resize handles are
off; `features` turns any of them back on, and turns them off in the virtual
layout too.

```tsx
const columns: readonly TableColumn<Order>[] = [
  { key: 'reference', label: 'Reference', width: 'fill' },
  { align: 'end', dataType: 'currency', key: 'orderTotal', label: 'Total' },
];

<Table
  columns={columns}
  features={{ toolbar: true }}
  footer='Totals include tax'
  layout='static'
  response={orders}
  title='Latest orders'
/>;
```

A column's `align` (`'start'`, `'center'` or `'end'`) wins over the alignment its
`dataType` gives, and applies to a `render` cell too. `width` is a starting width
in pixels, or `'fill'` for the width the other columns leave. Give one column
`'fill'` in the static layout: with two, the first takes all of that width and the
second stays at its `minWidth`. The virtual layout shares it between them. `title` names the
table and shows in its title bar when the toolbar is on, and `footer` renders as
one `<tfoot>` row across every column, in either layout. A static row is at least the density's row height and grows to fit
its content.

A static header label does not widen its column, so a label longer than the
column's cells is cut with an ellipsis. Set `shouldFitLabel` on a column whose
cells are narrower than its label, such as a column of tick boxes, and the
column is at least as wide as the label.

A `StatusBadge` in a cell or a group key is lower than elsewhere, so it fits the
default row height, and it has an edge in the colour of its text, because its fill
can match the row's. Neither needs a prop.

### A static table in a box of fixed height

Set `shouldFillHeight` and a static table takes the height of its parent. The
rows scroll inside the table and the header stays in view. Use it when the rows
differ in height, such as a row that opens a form, which the virtual layout does
not fit.

```tsx
const styles = stylex.create({
  box: { display: 'flex', flexDirection: 'column', height: '24rem' },
});

<div {...stylex.props(styles.box)}>
  <Table
    columns={columns}
    layout='static'
    response={entries}
    shouldFillHeight
    title='Entries'
  />
</div>;
```

The parent decides the height. In a flex column the table takes the space its
siblings leave, and with a `max-height` there a short table stays as tall as its
rows. In any other parent the table is the parent's full height. A parent with
no height of its own gives a table as tall as its rows, as without the option.

- The title bar stays above the rows. The footer is the last row and scrolls
  with them.
- The scroll area is one Tab stop, named as the table is: by `aria-labelledby`,
  then `aria-label`, then `title`. A table with none of them takes the
  `table.scrollArea` text. The arrow keys, Page Up, Page Down, Home and End
  scroll it, and a control that takes the focus is scrolled clear of the header.
- A row that grows while it is open pushes the rows below it down. The header
  stays where it is.
- Pinned columns stay put when the rows scroll sideways.
- Back and forward return the rows to where they were. See
  [Back to a table that scrolls in its own box](#back-to-a-table-that-scrolls-in-its-own-box).
- The option does nothing in the virtual layout, which always scrolls inside
  itself.

### Back to a table that scrolls in its own box

The virtual layout and a static table with `shouldFillHeight` scroll their rows inside
the table. On back and forward such a table returns to the position it had on that
history entry, as a table and as cards. You set nothing for it, and it works with and
without `AppShell`.

- A list that loads by pages starts again with its first page. The table moves down as
  the pages load, until it is back at the row. It stops as soon as the reader scrolls
  or touches the table, or presses a key.
- A changed filter or sort starts at the top in the virtual layout and in a static table
  with `onLoadMore`. A static table that has all its rows stays where it is. Back
  returns to the position the list had before.
- Two tables on one page each keep their own position. Equal tables are told apart by
  their order on the page. If they can mount in another order on the next visit, give
  each `TableLayout` its own `persistenceKey` in `metaState`.
- The positions live in memory, one number for each table and history entry. A full
  reload starts at the top.
- It needs a React Router router around the table. Without one the table starts at the
  top.
- The position is a number of pixels. A static table that comes back with another width,
  as cards instead of rows for example, shows other rows there.
- The sideways position is not kept.

### A static table as cards on a narrow screen

Set `compactLayout='cards'` and a static table shows each row as a card while the
table is narrower than 40rem. The width that counts is the table's own, so a
table in a side column of a wide window shows cards too. A wider table looks as
it does without the option.

A table with many columns scrolls sideways well above 40rem. Set
`compactBelow` to `'48rem'`, `'56rem'` or `'64rem'` beside `compactLayout='cards'`
and it shows cards up to that width. Pick the first width at which all the
columns fit. The width is that of the table's own box, without the room it keeps
for its scroll bar.

```tsx
const columns: readonly TableColumn<Delivery>[] = [
  { compact: 'hidden', isPrimaryKey: true, key: 'id', label: 'Id' },
  { compact: 'title', key: 'parcel', label: 'Parcel' },
  { compact: 'title', key: 'status', label: 'Status' },
  { key: 'customer', label: 'Customer' },
  { dataType: 'currency', key: 'total', label: 'Total' },
];

<Table
  columns={columns}
  compactLayout='cards'
  features={{ columnMenu: true }}
  layout='static'
  response={deliveries}
  title='Deliveries'
/>;
```

`compact` on a column says where its value goes in a card:

- `'title'` puts it on the first line, without its label. The first such column
  starts the line and the others end it, before the row's actions.
- `'field'`, the default, gives it a line of its own under the title, with the
  column's label beside it.
- `'full'` gives it the whole width of the card, under the fields and without a
  visible label. Use it for a column of your own buttons, or for anything else
  that does not fit beside a label, such as a chart. A screen reader still gets
  the label. It works on the `actions` column too, which otherwise ends the
  first line.
- `'hidden'` leaves it out of the card. It stays in the wide table.

With no `'title'` column every value is a field, and the first one shares its
line with the actions. In a row where that first value is empty, the actions
have the line to themselves. The `actions` column shows no label. A value too
wide for the space beside its label, such as a badge that does not wrap, goes
under the label.

- **Sorting.** A card layout has no header to sort from. With
  `features={{ columnMenu: true }}`, a "Sort by" list and a direction button
  stand above the cards. That feature is also what lets a reader sort the wide
  static table from its headers, and a card offers no more than the table does. The list has every
  sortable column, also one the card hides. Once a column is picked, "Add another
  sort" adds a "Then by" line, and each line has its own direction and a ×
  that removes it. On a table with a starting order the first line has a round arrow
  instead, which brings that order back. A change to one line keeps the others. `sortMode='single'` leaves one
  line. Without a column menu or a sortable column there is no control. A change is
  saved like any other sort and shows no message. The texts are `table.sortBy`,
  `table.sortThenBy`, `table.addSort`, `table.removeSort`, `table.sortDirection` and
  `table.sortDirectionOf`.
- **What a card leaves out.** Column widths, pinned columns, stripes and the
  lines between columns apply to the wide table only. Text wraps in a card.
- **Empty values.** A field, a `'full'` value or a second title with nothing to
  show is left out of the card with its label: `null`, `undefined` and an empty
  string. `0` and `false` stay. An empty value of a `boolean` column is left out
  too, though the wide table draws it as an unticked box. So is a column whose `render` returns nothing for
  a row, unless the row has a value under the column's key, which the table then
  shows. An element that renders nothing cannot be told apart and keeps its line.
- **Width.** The table takes the width of its parent. In a parent that sizes
  itself to its content, such as an inline block or a flex item that does not
  grow, give the parent a width.
- **Your own `render`.** The same element shows in both layouts, so give it no
  fixed width wider than a card.
- **Focus.** The Tab key follows the order of `columns`. Put the `'title'`
  columns first when they hold links or controls.
- **On a route.** `TableRouteView` and `TableLayout` take `compactLayout`,
  `compactBelow` and `cardFields` with `layout='static'`, `features` and `shouldFillHeight`. Their
  placeholder rows show as cards too. See
  [a list the server pages](#a-list-the-server-pages-as-cards).
- The virtual layout has no cards: TypeScript refuses `compactLayout='cards'`
  without `layout='static'`.

#### Cards with fields of their own

Without more, a card has the columns of the table in their order. Set `cardFields`
when a card needs another order, another label or content the table does not have.
It is an array, like `columns`:

```tsx
const cardFields: readonly TableCardField<Delivery>[] = [
  { columnKey: 'parcel', place: 'title' },
  { columnKey: 'status', place: 'title' },
  {
    id: 'route',
    label: 'Route',
    render: ({ from, to }) => `${from} to ${to}`,
  },
  { columnKey: 'total', label: 'Total to pay' },
  { cell: { kind: 'fullNotes' }, columnKey: 'notes', place: 'full' },
];

<Table
  cardFields={cardFields}
  columns={columns}
  compactLayout='cards'
  layout='static'
  response={deliveries}
  title='Deliveries'
/>;
```

- **The array is the card**, in its order, and `compact` is not read. A column you
  leave out is not in the card, and in development a warning names it. Set
  `compact: 'hidden'` on that column to say that you mean it. The `actions` column
  needs no entry and stays in the card.
- **`place`** is `'title'`, `'field'` (the default) or `'full'`, as for `compact`.
- **A field with a `columnKey`** shows that column. `label` changes its label in the
  card only.
- **Your own content** comes from `render`, or from `cell` and your `cellRenderers`
  when the fields come from a loader. The wide table does not show it. A field
  without a `columnKey` needs an `id` and a `label`, and its renderer gets an empty
  `value`.
- **Twice in the document.** Content of your own for a column stands beside the cell
  of that column, and one of the two is always hidden. Give it no fixed `id`, and
  no form control with the same `name` as the cell.
- **A column that the reader hides** leaves the card too, with your content for it. A
  field without a `columnKey` stays.
- **Sorting, filters and row actions** work on the columns, as they do without
  `cardFields`. The reader can sort by a column that the card leaves out. The measures
  of a grouped table stay in the card, after your fields. An action
  is named after the column that heads the card.
- **Order the columns as the card shows them.** A screen reader and the Tab key follow
  `columns`, not `cardFields`. With the customer in the last column, a card shows the
  name first and a listener hears it last. A reader who moves columns in the
  table settings changes that order, and not the order the card shows. A field of your own comes right after the
  field before it.
- **Names.** The "Sort by" list has the labels of the columns. Keep the label of a
  field close to them, such as "Price" and "Price to pay", or the reader looks for a
  name that is not there.
- **Links and buttons of your own** need the size of a finger. `NavLink` and `Button`
  with `minHeight: '44px'` in `customStylex` have it, and a bare `<a>` does not. Name
  the row in an `aria-label`, since a list of links shows them without the card:

  ```tsx
  render: ({ customer, phone }) => (
    <NavLink
      aria-label={`Call ${customer}, ${phone}`}
      customStylex={styles.call}
      size='sm'
      to={`tel:${phone}`}
      variant='outline'
    >
      {phone}
    </NavLink>
  );
  ```

- **Not with `renderLines`.** A table with such a column does not read `cardFields`,
  and says so in development.

#### A list the server pages, as cards

```tsx
export const Orders = () => (
  <TableRouteView<Order, OrdersPage>
    compactBelow='56rem'
    compactLayout='cards'
    features={{ columnMenu: true, settings: true, toolbar: true }}
    layout='static'
  />
);
```

The next page loads when the end of the rows comes near. The table is as tall as
its rows and the page scrolls. With `shouldFillHeight` the table takes its parent's
height and scrolls inside itself, under its header.

- While a page loads, a line under the rows says so, and a screen reader hears it.
  After a page that fails, the table stops asking and shows a "Retry" button. The
  texts are `table.loadingMore`, `table.loadMoreFailed` and `table.retry`.
- jsdom has no `IntersectionObserver`. In a test, `install()` the fake from
  `@lcabrera/ui/utils/tests/createIntersectionObserverFake.util` before you render,
  and call `trigger(true)` inside `act` to reach the end of the list.
- Until all rows are in, the table gives assistive technology their full number.
- Every loaded row stays in the document. For a list people scroll through by the
  thousand, use the virtual layout.
- Put nothing under a table that scrolls with the page: each new page moves it down,
  and a control there can take the focus while it is out of view.
- Group rows show flat in the static layout, and nothing folds them.

#### Let the reader pick the view

A static table with `compactLayout='cards'` has three views. `viewMode` sets the
one it starts in:

- `'adaptive'`, the default, shows cards while the table is narrower than
  `compactBelow` and a table from there on.
- `'table'` shows a table from 30rem (480 pixels) on, and scrolls it sideways where it
  does not fit. Under that width it shows cards too.
- `'cards'` always shows cards.

Set `viewSwitchKey` and the reader can pick one of the three in the "Display" tab of the
table's settings. The settings button stands in the title bar when `features.toolbar` is
on. Without a title bar it stands in the corner of the header row, and beside the "Sort
by" list while cards show. With `features.settings` off, "Display" is the only tab.

The width that counts is the table's own, not the screen's. Under 30rem there is no
view to pick. The button is hidden there in a table with `features.settings` off.

```tsx
<Table
  columns={columns}
  compactLayout='cards'
  layout='static'
  response={deliveries}
  title='Deliveries'
  viewSwitchKey='deliveries'
/>
```

- **The key names the saved choice.** Give each table its own, and use a fixed
  word, not a translated title. Tables with the same key share one choice, which
  suits the same table on the pages of different records.
- **What is saved.** The choice is part of the global settings that `AppProviders`
  holds and `/_action/persist-cookie` writes to a cookie, so the server renders
  the saved view and the first paint is right. Your root loader has to return
  `globalSettings`, as it does for the other settings. Only a choice that differs
  from `viewMode` is stored, and a stored value the package does not know counts
  as none. A choice posts to a route, so it needs a React Router app.
- **Without `AppProviders`** a table that is given its rows in `response` keeps the
  choice only until it leaves the page. It shares it with no other table and writes
  no cookie. A table in `TableLayout` needs `AppProviders` around it.
- **What stays.** The rows are the same elements in every view, so text typed in a
  cell, a ticked box and the focus survive a change.
- **Without the key** there is no view to pick, and a saved choice is not read.
- **The texts** are `table.viewMode` for the heading, `table.viewModes` for the
  names and `table.viewModeHints` for the line under each name.

#### Quick actions

The settings button opens the settings at once. Turn on quick actions and it opens a small
menu with those choices first, and "All settings" at the bottom:

```tsx
<Table
  columns={columns}
  compactLayout='cards'
  layout='static'
  quickActions={['view', 'sortSigns']}
  response={orders}
  viewSwitchKey='orders'
/>
```

- **`'view'`** is the choice between adaptive, table and cards. It needs `viewSwitchKey`.
- **`'sortSigns'`** is the switch for the sort signs in the headers. It needs the column menu, and a `viewSwitchKey` or `features.settings` with a `persistenceKey`.
- **For every table of an app**, set `tableDefaults={{ quickActions: ['view'] }}` on
  `AppProviders`. A table's own `quickActions` goes first, and `[]` turns them off there.
- **The reader** turns them on or off, and picks which, in the "Display" tab. That choice
  goes before both, for one table. It is saved in the global settings under the table's
  `viewSwitchKey`, or its `persistenceKey`.
- An action that the table has no use for is left out. With none left, the button opens
  the settings.
- **The texts** are `table.allSettings`, `tableSettings.quickActions` and
  `tableSettings.quickActionsShow`.

#### A table inside a form

Changing a control the table draws itself does not call the `onChange` or `onInput`
prop of a form around it. That covers the settings menu, the "Sort by" list above the
cards and the settings drawers, so a page that counts edits there does not count
these. A field that you render in a cell does reach the form.

- A listener added with `form.addEventListener` still hears them.
- While the table settings are open, the form also submits some of their choices,
  such as `table-density`. Read the fields you expect by name.

### Actions on a row

Give the column with the key `actions` a `rowActions` function. It returns what a
reader can do with a row, and the table draws it: a button for one action, the ⋮
menu for two or more. The column is always the last one.

```tsx
const columns: readonly TableColumn<Order>[] = [
  { key: 'reference', label: 'Reference' },
  { dataType: 'currency', key: 'orderTotal', label: 'Order Total' },
  {
    key: 'actions',
    label: 'Actions',
    rowActions: ({ id, isPaid }) => [
      { id: 'open', label: 'Open', to: `/orders/${id}` },
      {
        disabledReason: isPaid ? 'A paid order cannot be cancelled' : undefined,
        id: 'cancel',
        isDanger: true,
        label: 'Cancel',
        onSelect: () => cancelOrder(id),
      },
    ],
    rowLabel: ({ reference }) => `Order ${reference}`,
  },
];
```

- **An action** has an `id`, a `label` and either `to` or `onSelect`. `icon`,
  `isDanger`, `isHidden` and `disabledReason` are optional. An action with a
  `disabledReason` stays in reach, shows the reason and does nothing.
- **`rowLabel`** names the row in the accessible names, such as "Row actions: Order
  1042". Without it the table takes the text or number of the column that heads the
  card.
- **The header** of the column is not shown, though a screen reader still reads it.
  So the `label` of a single button has to say what it opens.
- **With `crud`** its items are in the same menu.
- **`preventScrollReset`** leaves the page's scroll position as it is. Set it on an
  action with `to` whose route opens
  [over the list](#a-list-that-stays-in-place-behind-a-panel).
- **Width.** In the virtual layout give the column a `width` that fits a single
  button. In the static layout it grows to fit.

`rowActions` is a function, so it is lost in loader data, and `TableRouteView` has
no prop for it. On a route, read the page with `useTableRoutePage` and add the
column in the component:

```tsx
import { TableLayout } from '@lcabrera/ui';
import { useTableRoutePage } from '@lcabrera/ui/hooks';

export const Orders = () => {
  const { columnsState, dataPromise, groupingState, metaState, onLoadMore } =
    useTableRoutePage<Order, OrdersPage>();

  return (
    <TableLayout<Order, OrdersPage>
      columnsState={{
        ...columnsState,
        columns: [...columnsState.columns, ACTIONS_COLUMN],
      }}
      dataErrorSelector={({ error }) => error}
      dataPromise={dataPromise}
      dataSelector={({ data }) => data}
      dataTotalSelector={({ total }) => total}
      groupingState={groupingState}
      metaState={metaState}
      onLoadMore={onLoadMore}
    />
  );
};
```

Leave the `actions` column out of the loader's `columns`: the first one wins, and
there it has no actions.

### A list that stays in place behind a panel

A row can open in a panel over its list, when the panel is a child route of the list:

```ts
// app/routes.ts
route('orders', 'routes/orders/root.ts', [
  route('new', 'routes/orders/new/root.ts'),
  route('view/:orderId', 'routes/orders/view/root.ts'),
  route('edit/:orderId', 'routes/orders/edit/root.ts'),
]),
```

In framework mode React Router runs the list's loader again on every navigation. The
answer holds the first page, so the list jumps to its top when a panel opens and again
when it closes. Export this `shouldRevalidate` from the list's route and the list keeps
its rows and its position:

```ts
// app/routes/orders/root.ts
import { createListShouldRevalidate } from '@lcabrera/ui/routing/shared/createListShouldRevalidate.service';

export const shouldRevalidate = createListShouldRevalidate();
```

It replaces `shouldRevalidatePersistCookieAction` on that route. Call it once for each
route and do not share the result between routes.

The list still loads:

- after a form or a fetcher submission, such as a save or a delete, also when the action
  redirects or fails;
- on `revalidate()`;
- when the search string changes, so on another filter, sort or grouping;
- when a param of the list's own path changes, or its address is opened again;
- when the reader comes from another page or opens a panel's address directly.

A reader can close the panel, go back or open another row while a save is still running.
React Router then drops the save's answer, and nothing tells the page when the server has
written. From then on the list loads on every navigation, as it does without this function,
until the page itself is loaded again. The new data shows at the first navigation after the
write, and the list no longer keeps its position. The same happens when a panel opens or
closes during a fetcher submission or a `revalidate()`, because the function cannot tell
those apart from a save. It does not happen when the save is done and only the load after
it is cut off.

The function cannot see a save that is dropped in one of these ways, and the list then
shows the old data until its next load: the navigation that drops it also changes the
search string or opens the same address again, the same fetcher submits again, or a second
save is sent and dropped while the load after the first is still running.

A list with params in its own path names them. Without that, a change of such a param looks
like a dropped save, and the list loads on every navigation from then on:

```ts
// The list is at /shops/:shopId/orders
export const shouldRevalidate = createListShouldRevalidate({
  listParams: ['shopId'],
});
```

The search string holds the filters and the sort, so the panel's address has to carry it.
Set `isNested` in the `crud` of the loader's `meta`, and the view, edit and create links
keep the search string and the scroll position of the page:

```ts
meta: { crud: { create: true, isNested: true, read: true, update: true } },
```

Do not set `isNested` when a row opens on a full page of its own. That page would then
start at the scroll position of the list and not at its top.

The package cannot see your own close handler and redirects, so they must keep the search
string too. Without it the list loads again and loses its filters and its sort. Closing the
panel:

```tsx
const navigate = useNavigate();
const { search } = useLocation();

const handleClose = () =>
  navigate({ pathname: '/orders', search }, { preventScrollReset: true });
```

And in an action that redirects to another panel:

```ts
return redirect(`/orders/view/${id}${new URL(request.url).search}`);
```

`preventScrollReset` matters where the page scrolls and not the table, as with a static
table without `shouldFillHeight`. Without it the page goes to its top.

The dialog of `TableGroupDetailsView` keeps its group in the search string, so the list
behind it loads again when it opens and closes.

### Several lines in one row

Give a column `renderLines` when a row holds a list in it, such as every field
that one save changed. It returns the value for each line, and the columns
without it span all the lines of the row.

```tsx
type Save = {
  readonly after: readonly string[];
  readonly before: readonly string[];
  readonly field: readonly string[];
  readonly id: string;
  readonly person: string;
};

const columns: readonly TableColumn<Save>[] = [
  { compact: 'hidden', isPrimaryKey: true, key: 'id', label: 'Id' },
  { compact: 'title', key: 'person', label: 'Person' },
  {
    compact: 'title',
    isSortable: false,
    key: 'field',
    label: 'Field',
    renderLines: ({ field }) => field,
  },
  {
    isSortable: false,
    key: 'before',
    label: 'Before',
    renderLines: ({ before }) => before,
  },
  {
    isSortable: false,
    key: 'after',
    label: 'After',
    renderLines: ({ after }) => after,
  },
];

<Table
  columns={columns}
  compactLayout='cards'
  layout='static'
  response={saves}
  title='Changes'
/>;
```

- **How many lines.** A row has as many lines as its longest list. A shorter list
  leaves empty cells, and a row whose lists are all empty has one line.
- **What a line shows.** Text or an element, drawn as `render` would draw it.
  `renderLines` takes the place of `render` and `cell` on its column. The
  `actions` column ignores it.
- **Keys.** A column's `key` is still a field of the row. Set `isSortable: false`
  when that field holds a list, because a list has no useful order.
- **In a card.** The row with all its lines is one card. The values that span the
  lines come first, then each line under a rule of its own, then the spanning
  columns with `compact: 'full'`. On a column with `renderLines`,
  `compact: 'title'` makes its value the heading of each line. The other values
  stand under it with their labels.
- **Reading order in a card.** A spanning `'full'` value is drawn after the lines,
  but the Tab key and a screen reader reach it before the second line. If the
  lines hold links or controls, leave that column at `'field'`.
- **Controls.** A control in a spanning cell keeps the focus when lines come or
  go. Lines are matched by position, so a control inside a line belongs to the
  third line, say, and not to the item it shows.
- **Under the lines.** `renderLinesFooter` on the table returns what stands under
  the lines of a row, such as a button that shows more of them. It is as wide as
  the columns with `renderLines`, or as the card, and a control in it keeps the
  focus when lines come or go. Nothing is drawn for a row it returns nothing for.
  When the columns with `renderLines` do not stand next to each other, it is
  under the first ones that do.
- **Alignment.** The cells of a row line up on their first line of text, as with
  `verticalAlign='top'` below.
- **Rows and `<tbody>`.** Each row is a `<tbody>` with a `<tr>` for every line, so
  count the `<tbody>` elements when a test counts rows. The rows have no
  `aria-rowindex`.
- Static layout only. The virtual layout and group rows ignore `renderLines`.

### Aligning cells at the top

The cells of a static row are centred on its height. Set `verticalAlign='top'`
when some cells hold much more text than others, and all cells of a row start on
the same line. A row of one line keeps its height, unless it holds something
nearly as tall as the row, such as a button. The virtual layout ignores it.

### Quick filters above the rows

`quickFilters` puts controls above a table's rows, in both layouts and above
cards. Each one is bound to a column and writes that column's filter, the same
filter the settings drawer shows, so nothing is filtered twice.

```tsx
<TableRouteView
  quickFilters={[
    { columnKey: 'search', placeholder: 'Name or number' },
    { columnKey: 'status' },
    { columnKey: 'createdAt' },
  ]}
/>
```

The column decides which control it gets, labelled with the column's `label`:

| Column                            | Control                             | Filter                                |
| --------------------------------- | ----------------------------------- | ------------------------------------- |
| text                              | search box                          | contains the text                     |
| text with `static` filter options | list with "All" and the options     | equals the one option                 |
| `boolean`                         | list with "All", "True" and "False" | the yes/no value                      |
| `date`                            | two dates, from and to              | on or after, on or before, or between |

A list filters at once. A date filters when typing pauses, on Enter or on leaving
the box, and never on a half-typed year. The search box sets a
"contains" filter when typing pauses, or at once on Enter. Escape or the clear
button empties it.
To search several fields with one box, give the rows a column that joins them,
and hide it with the loader's `defaultColumnVisibility: ['search']`.

- **On a route** the filter is in the `filters` address parameter, like any other,
  so a reload and a shared link keep it. A search is one step in the history however
  often its text changes, so Back returns to the full list. Emptying the box is a
  step too, and Back brings the search back.
  Each choice in a list and each date is a step of its own.
- **A table given its rows** filters them in memory.
- **A filter the control cannot show**, such as "Does not contain" from the settings
  drawer, is written out under a box or the dates. A list shows it as its chosen
  entry, and several values as the first one and a count: "Confirmed +1". A new
  choice replaces it.
- A number, an amount, or a column that sets `isFilterable: false` gets no control.
  The options a loader's `filterOptions` adds are the column's own values, so that
  column keeps its search box.
- **The words** come from the translations: `filters.all`, `filters.true` and
  `filters.false`, and `table.dateFrom` and `table.dateTo`, which take the
  column's label.

`Table`, `TableLayout` and `TableRouteView` take the prop. Without it nothing is
drawn.

**A line under the bar** says how many rows are shown and names what else is on: a
chip per active filter the bar has no control for, and one for a sort the reader
chose. Pressing a chip removes it. "Clear filters" removes every filter, those of
the bar too, and leaves the sort. A filter the loader declares as locked, with
`resolveLockedFilters` or `meta.lockedFilters`, has a chip that cannot be removed. `activeFilterChips` changes what the line names:

| `activeFilterChips` | The line                                               |
| ------------------- | ------------------------------------------------------ |
| not set             | with `quickFilters` as `'hidden-in-bar'`, else no line |
| `'hidden-in-bar'`   | the filters the bar has no control for, and the sort   |
| `'all'`             | every active filter, and the sort                      |
| `'none'`            | the number of rows, and "Clear filters" when one is on |

- The line keeps its height with and without chips, so the rows do not move. Chips
  that do not fit are counted: "+2" opens the filters in the table settings. With
  `features={{ settings: false }}` it only shows the count.
- Pressing the sort chip brings back the order the table started with: the
  loader's `defaultSorting` or the `initialSorting` of a `Table`. The chip then has a
  round arrow, and says "Not sorted" after the reader cleared the sort. The starting
  order itself has no chip. On a table without a starting order the chip has a × and
  clears the sort. Above cards a round button beside "Sort by" does the same.
- On a narrow line "6 of 14 rows" is "6 of 14". It needs all the rows, so a table that loads them in pages shows the
  number that match: "6 rows".
- The words are `table.sortedBy`, `table.shownRows`, `table.shownRowsShort`, `table.moreFilters`,
  `table.clearSort`, `table.notSorted`, `table.backToStartingSort` and, for a range whose first day is later than its last,
  `table.datesReversed`.

**When your app filters the rows itself**, the table cannot know why it got none.
Keep the table on the page and tell it with `emptyNotice`, so its header and a pinned
settings panel stay where they are:

```tsx
<Table
  columns={columns}
  emptyNotice={{
    actions: [
      { id: 'clear', label: 'Clear the search', onSelect: clearSearch },
    ],
    message: 'Check the spelling, or clear the search.',
    title: `No results for “${search}”`,
  }}
  response={visibleRows}
/>
```

It shows only when the table has no rows, no failed load and no active filter of its
own; otherwise the table's own text and buttons stay. Each part is optional, and what
you leave out is the text of an empty table. The first action is the main button. Leave
`emptyNotice` out while your own filters are off, or an empty list is called a search
without results.

**When a search finds nothing**, the table names the search and offers "Clear
search". `emptySearch` adds your own sentence and actions, for example to search
in more rows than the list shows:

```tsx
<TableRouteView
  emptySearch={{
    actions: [{ id: 'all', label: 'Search all dates', onSelect: showAllDates }],
    message: 'This list shows this week only.',
  }}
  quickFilters={[{ columnKey: 'search' }]}
/>
```

An action has `onSelect` or `to`. On a route the search is in the address, so a `to`
that should keep it has to carry the `filters` parameter along. Your actions come first and the first one is the
main button. "Clear search" leaves the other filters on; with some on, "Clear
other filters" stands beside it. When an action of yours removes some of those
filters, name their columns in its `clears`, for example `clears: ['createdAt']`. "Clear
other filters" is then left out while your actions name every other filter that is on.
The searched column needs no entry: "Clear search" is always there. `clears` only describes the action: its `onSelect` or `to` still removes the filters. "Retry" shows only after a load that failed.

### Sorting by one column at a time

With the column menu on, a reader sorts by pressing a header's label, or from the
column's menu. The first press sorts ascending and the next one turns the
direction. A sign after the label shows the direction, and a neutral sign marks
the other sortable columns. With two or more sorted columns each sign has a number,
the column's place in the sort. The virtual layout has the menu on; a static table
needs `features={{ columnMenu: true }}`. The sign adds its width to the column's
minimum, a declared `minWidth` included, but never past `maxWidth`. In a static
table the cells of such a column ask for that width too, on the side away from
their content, so sorting changes no width. A long label may still be cut, as in any
static column; `shouldFitLabel` keeps it whole.

`maxWidth` stays a firm limit. In a column whose `maxWidth` is less than 16 pixels
above its minimum width, the sign takes the missing room from the label, so the label
is cut shorter than without a sign. In a static table that can happen with any
`maxWidth`, also one far above the minimum, because the cells of such a column do not
ask for the width of the sign. A numeric `width` above the minimum has the same effect
in both layouts: the column does not grow for the sign. Set a larger `width` or `maxWidth`,
or turn the sign off for the table with `features={{ sortSign: false }}`.

`features={{ sortSign: false }}` leaves out the signs, the numbers and the room for
them, in either layout. A label still sorts when the column menu is on, and
`aria-sort` stays.

A reader can turn the signs off for one table with "Sort signs in the headers" in the
"Display" tab of its settings. The choice is saved in the global settings under the table's
`viewSwitchKey`, or its `persistenceKey`. It is offered with the column menu on, in a
table that has one of the two names, and not where the app left the signs out. The texts
are `table.sortSigns`, and `table.sortSignsInCards` for why it is off while cards show.

A table sorts by several columns: sorting a second column adds it as the next
sort key, and the first stays in charge. A starting order, set with
[`initialSorting`](#starting-with-a-sort-selected) or with
[`defaultSorting`](#a-grid-on-a-postgres-table-by-name), gives way to the first
column a reader picks. Set `sortMode='single'` and
the column picked last replaces the sort instead, so only one header carries
`aria-sort`. Clearing that column leaves the rows unsorted.

```tsx
<Table
  columns={columns}
  features={{ columnMenu: true }}
  response={orders}
  sortMode='single'
/>
```

The column menu, the column settings drawer and the table settings drawer all
follow it. In the table settings drawer, adding a sort column replaces the one
listed, and **Sort by Column Order** sorts by the first sortable column.
`TableLayout` and `TableRouteView` take the same prop. A sort that arrives with
several keys, from `columnsState` or the URL, keeps only its first key in single
mode.

### Starting with a sort selected

Rows often arrive already ordered, newest first for example. Pass that order as
`initialSorting` so the table says so: the header carries `aria-sort` and
shows the direction, the column menu marks the matching direction, and the rows
are sorted by it from the first render, server render included.

```tsx
<Table
  columns={columns}
  initialSorting={[{ columnKey: 'placedOn', direction: 'desc' }]}
  response={orders}
/>
```

Each `columnKey` is typed against the row's keys. In `sortMode='single'` only
the first key applies. The prop is read once, when the table mounts its own
providers. Changing it later does not reset a sort the reader picked, and
clearing the sort returns the rows to the order they were given in, not to the
initial sort. The sort chip above the rows and "Reset Sorting" in the table settings
bring the initial sort back.

`initialSorting` is your choice, not the reader's, so it gives way. The first
column a reader picks on a header, in the column menu or in that column's settings
replaces it, and the next picks are added behind that one. "Sort by" above the
cards shows a line for each of its columns, and a change to one line keeps the
others. A starting order with several columns gives way as a whole, unless the
reader picks one of them on a header, in the menu or in its settings: then only
that column turns its direction and the others stay. In the table settings, where
the sorted columns are listed, changing or adding one keeps the others. If you
want no starting order at all, leave `initialSorting` out and pass the rows
already in the order you want. The first pick then sorts alone, but no header
shows how the rows are ordered.

Under `TableLayout` the prop is not read: the layout's
`columnsState.sorting`, from the loader, the URL or a cookie, is the sort, and
`TableRouteView` gets it the same way.

A cell that is `null` or `undefined` counts as missing, and its row comes last in
both directions. To have those rows first, for example drafts with no date yet,
set `emptyValues: 'first'` on the column. This is for a `Table` that has all its
rows; a list the server pages places them with `emptyValues` of
`createTablePageReader` in `@lcabrera/server`. An empty string
is not missing; it is text, and sorts before any other text. Give a row
`undefined`, not `''`, for a value that should sort as missing.

### Sorting a column by another value

A `Table` that has all its rows sorts and filters a column by the value under its
`key`. Where that value is a code and the cell shows a word, set `sortValue` to
sort by the word. The filter keeps reading the code, so a select filter whose
options are the codes still works.

```tsx
const columns: readonly TableColumn<Order>[] = [
  { key: 'reference', label: 'Reference' },
  {
    key: 'status',
    label: 'Status',
    render: ({ status }) => STATUS_LABELS[status],
    sortValue: ({ status }) => STATUS_LABELS[status],
  },
];
```

It answers a text, a number, a date or a boolean, and `undefined` for a missing
value. Text sorts in the table's language. To sort by a fixed order instead of the
alphabet, answer the position: `STATUS_ORDER.indexOf(status)`. A list the server
pages ignores `sortValue`: it is sorted by its query, where `sortOrders` of
`createTablePageReader` in `@lcabrera/server` does the same.

### Stripes and lines

A table gives every second row another background and draws a line between its
columns. Two props leave them out, in either layout. Both are on unless you turn
them off:

| Prop             | Off means                                                   |
| ---------------- | ----------------------------------------------------------- |
| `isStriped`      | no row has the striped background                           |
| `hasColumnLines` | no body or header cell draws a line to the column beside it |

```tsx
<Table
  columns={columns}
  hasColumnLines={false}
  isStriped={false}
  layout='static'
  response={orders}
/>
```

That table has lines between its rows only. The lines between rows always show,
and so do the backgrounds of group and total rows. A pinned column has no edge
line with `hasColumnLines` off. Its background and a soft shadow set it apart
from the columns that scroll under it; in the dark theme that edge is faint in
the header and on group rows.

`TableLayout` takes the same two names in its `metaState`. A value there wins
over the prop of a `Table`, as it does for `density`.

`Table` passes other `<table>` props and a `ref` to the element. In the virtual
layout, `onFocus`, `onBlur` and `onKeyDown` run together with the grid's own
handlers, yours first. A few props do not pass through:

- `role`, in either layout: the layout decides it.
- `tabIndex` and `aria-rowcount`, in the virtual layout: the grid owns its roving
  tab stop and its row count. Both pass through in the static layout.
- `className` and `style`, in either layout: the table's own styles replace them.
  Use `customStylex` instead.

### A full data table

`TableLayout` is the assembled table: header, virtualized body, settings and
column drawers, filters, sorting, pinning, infinite scroll. You give it a promise
and tell it how to read rows out of the response.

```tsx
import type { Pagination } from '@lcabrera/ui';

import { TableLayout } from '@lcabrera/ui';
import { useLoaderData } from 'react-router';

export const Orders = () => {
  const { columnsState, ordersPromise, metaState } =
    useLoaderData<typeof loader>();

  const handleLoadMore = async ({ limit, skip }: Pagination) =>
    fetchOrdersPage({ limit, skip });

  return (
    <TableLayout<Order, OrdersResponse>
      columnsState={columnsState}
      dataPromise={ordersPromise}
      dataSelector={(response) => response.data}
      dataTotalSelector={(response) => response.total}
      metaState={metaState}
      onLoadMore={handleLoadMore}
    />
  );
};
```

`TableLayout` is also where persistence lives. Inside it, a sort, a filter or a
column change is written to a cookie and to the URL through the
`/_action/persist-cookie` route, and the loader reads it back when it builds the
next page.

`dataPromise` is passed **unresolved** — the table suspends on it, so the shell,
header and skeleton stream to the browser before the rows exist. `onLoadMore` is
what infinite scroll calls as you approach the end of the loaded range.

### A grid on a Postgres table, by name

Name a schema, a table, its columns and its primary key, and the grid filters,
sorts, groups and pages against it. There is no grid component to learn for
this: the reader from `@lcabrera/server` describes the table as a **source**,
`createTableRouteLoader` takes that source as a setting, and `TableRouteView`
reads its next pages from the path the source names. The query parameters
travel between the two ends through `@lcabrera/api` and are parsed by
`@lcabrera/server`, so your code writes neither half.

```ts
// app/routes/orders/.server/orders.source.ts — server-only
import { createTablePageReader } from '@lcabrera/server/table-page/create-table-page-reader.util';

export const orders = createTablePageReader<Order, 'id'>({
  pagePath: '/orders/page',
  primaryKey: 'id',
  target: {
    allowedColumns: ['id', 'country', 'placed_on', 'total'],
    schema: 'sales',
    table: 'orders',
  },
});
```

```ts
// app/routes/orders/orders.loader.ts
import { createTableRouteLoader } from '@lcabrera/ui/routing/loaders/createTableRouteLoader.util';

import { orders } from './.server/orders.source';

export const loader = createTableRouteLoader<Order, OrdersPage>({
  appId: 'my-app',
  columns: COLUMNS,
  persistenceKey: 'orders',
  source: orders.source,
  title: { plural: 'Orders', singular: 'Order' },
});
```

```tsx
// app/routes/orders/Orders.component.tsx
import { TableRouteView } from '@lcabrera/ui';

export const Orders = () => <TableRouteView<Order, OrdersPage> />;
```

Mount `orders.pageLoader` as the `loader` of a resource route at `pagePath`
(`route('orders/page', 'routes/orders-page.ts')` in `routes.ts`). The source
turns on server-side filtering, keyset paging and grouping; a key in the
route's `meta` overrides any of them. Every other `createTablePageReader`
setting — page sizes, the fallback order, the grouped-row ceiling — has a
default, and passing `fetchPage` and `tableName` instead of `source` still
works for a page that does not come from one table.

The loader calls `fetchPage` and `resolveLockedFilters` with the route's
`context` beside the `request`, so a source reads what your middleware set, such
as the signed-in user, without parsing the request again:

```ts
export const loader = createTableRouteLoader<Order, OrdersPage>({
  appId: 'my-app',
  columns: COLUMNS,
  fetchPage: ({ context, effectiveSorting, filters }) =>
    readOrders({ effectiveSorting, filters, user: context.get(userContext) }),
  persistenceKey: 'orders',
  tableName: 'orders',
  title: { plural: 'Orders', singular: 'Order' },
});
```

`userContext` is your own `createContext()` from `react-router`, and
`readOrders` your own read.

The loader always sends the reader a sort, at least the primary key, so the
reader's fallback order never applies on this path. To open the grid in another
order, pass `defaultSorting`, for example
`defaultSorting: [{ columnKey: 'placed_on', direction: 'desc' }]`. It is used
when the URL has no `sorting` param, the primary key is still appended as the
tiebreak, and an entry naming a column that is not in `columns` is dropped, as
it would be from the URL. A sort in the URL overrides it. Clearing the sort in
the grid writes `sorting={}` to the URL, so the rows go back to primary-key
order and stay there until the reader goes back to the starting order. The sort chip
above the rows does that, and so does "Reset Sorting" or "Reset All Settings" in the
table settings, after Accept. The URL then has no `sorting` param.

`defaultSorting` is your choice, not the reader's, so it gives way. While it is in
use, the first column a reader picks on a header, in the column menu or in that
column's settings replaces it, and the next picks are added behind that one. A
starting order with several columns gives way as a whole, unless the reader picks
one of them: then only that column turns its direction and the others stay. In the
table settings, where the sorted columns are listed, changing or adding one keeps
the others. After any of these the whole sort is the reader's own, and so is a sort
in the URL, also when it is the same as `defaultSorting`. Accepting table settings
whose sort is the starting order puts that order in use, and the URL has no
`sorting` param. The [`initialSorting`](#starting-with-a-sort-selected) of a `Table`
gives way by the same rules.

To open the grid with some columns out of view, pass `defaultColumnVisibility`,
the keys of the columns to hide, for example `defaultColumnVisibility: ['id']`.
Like `defaultSorting`, the keys are checked against the row type. It is used
when the request carries no saved visibility, and a key naming a column that is
not in `columns` is dropped. Any saved visibility overrides it, including a saved choice to show
a default-hidden column, or to show every column. The loader returns the
resolved set in `columnsState`, so the server render and the first client
render hide the same columns. In the table settings drawer, **Clear Order,
Visibility & Pinning** shows every column, and once accepted that is saved and
the default does not come back. **Reset Order & Visibility** only drops edits
that were not accepted. On a route whose column layout is not saved
(`meta.isColumnLayoutTransient`), the default applies on every request.

To open the grid with filters the reader can still remove, pass
`defaultFilters`, an object keyed by the row's fields, for example
`defaultFilters: { placed_on: { operator: 'after', type: 'date', value: today } }`.
The keys are checked against the row type and each value is a `ColumnFilter`.
It is used when the URL has no `filters` param, so it reaches `fetchPage` and
shows in the column settings, their chips and the table settings filters like any
other filter. An entry naming a column that is not in `columns`, or a filter the
column cannot apply, is dropped, as it would be from the URL. Filters in the URL
override it. Removing the last filter writes `filters={}` to the URL, so the
default does not come back until the `filters` param is removed. The value is
fixed when the loader is built, so a date relative to the request needs a
loader built for that request. A route with `includeFilters: false` reads no
filters from the request and ignores the default.

### Your own cell renderers on a route table

A column's `cell` is a `{ kind, params }` call, so it travels in the loader
data. The renderer that draws a kind is a function and cannot be serialized, so
it is passed on the client. `TableRouteView` takes `cellRenderers` and
`cellPalette` and hands both to `TableLayout` as they are:

```tsx
import type { TableCellRenderer } from '@lcabrera/ui/components/Table/Table.types';

import { TableRouteView } from '@lcabrera/ui';

const link: TableCellRenderer<{ readonly base: string }> = {
  kind: 'link',
  params: linkParamsSchema,
  render: ({ params: { base }, value }) => (
    <a href={`${base}/${String(value)}`}>{String(value)}</a>
  ),
};

export const Orders = () => (
  <TableRouteView<Order, OrdersPage>
    cellPalette={{
      held: {
        dark: { background: '#5a3a00', text: '#fff4d6' },
        light: { background: '#ffe9b3', text: '#3d2700' },
      },
    }}
    cellRenderers={[link]}
  />
);
```

A renderer whose `kind` matches a built-in one (`badge`, `delta`, `text`)
replaces it. `params` takes any Standard Schema, so a Zod schema works.

What `render` returns goes into the cell as it is, and in the virtual layout
`TableLayout` renders, a body cell is a flex container. Each part a renderer
returns side by side becomes its own flex item, and the space between two of
them is dropped, so `<a>…</a> <small>…</small>` draws the two with no gap.
Return one `<span>` around the parts and the space stays.

`TableGroupDetailsView`, the dialog with the rows of one group, takes the same props as
`TableRouteView`. Pass it the `cellRenderers` and the `cellPalette` of the grid, so a row
shows the same cells in both. Here `link` is the renderer above:

```tsx
import { TableGroupDetailsView } from '@lcabrera/ui';

export const OrdersGroup = () => (
  <TableGroupDetailsView<Order, OrdersPage>
    cellPalette={{
      held: {
        dark: { background: '#5a3a00', text: '#fff4d6' },
        light: { background: '#ffe9b3', text: '#3d2700' },
      },
    }}
    cellRenderers={[link]}
    closePath='/orders'
    fetchPage={fetchOrdersPage}
  />
);
```

A grouped table draws a group key through the same renderer, so a column whose
renderer turns a stored code into a label shows the label on its group rows
too, at every level and on subtotal rows, where the subtotal wording sits beside
what the renderer drew. There `value` is the group's key and `row` is the group
row, not a data row. A renderer that returns `undefined` leaves the group's own
label, and so does a key grouped by a period such as a month, which is not one
stored value and is shown as described in
[The label of a period group](#the-label-of-a-period-group).

A sum, average, minimum or maximum is drawn by the renderer of the column it
measures too, on group rows, subtotals and the grand total, and takes that
column's `align`. There `value` is the measure and `row` is the group row. On a
`number` or `currency` column the measure is a number, also where the column's own
values reach the renderer as text, so accept both. A renderer that returns
`undefined` leaves the plain value, and a count stays a plain number.

A column that needs only a currency needs no renderer. Name it in `format`, and
the cells and the measures both use it; without it they are in US dollars:

```tsx
const deposit: TableColumn<Order> = {
  align: 'end',
  dataType: 'currency',
  format: { currency: { currency: 'EUR' } },
  key: 'deposit',
  label: 'Deposit',
};
```

The cell's tooltip, and the copy a screen reader hears for a level repeated from
the row above, need the key as a string. They take the first that is not blank:

1. the renderer's `toText`, called with the same arguments as `render` except
   `tone`;
2. the text inside what `render` returned, read through each element's
   `children`;
3. the column's option label, when its filter options are static and carry
   `labels` (see below);
4. the group's own label.

Give `toText` when `render` draws a component that takes its text through a
prop, or an icon with only an `aria-label`: the reading in step 2 finds no text
there, and without a static option label the tooltip shows the stored value.

```tsx
const status: TableCellRenderer<Record<string, never>> = {
  kind: 'status',
  params: emptyParamsSchema,
  render: ({ value }) => <StatusPill status={String(value)} />,
  toText: ({ value }) => statusLabel(String(value)),
};
```

The built-in `badge`, `delta` and `text` renderers give one.

`createTableRouteLoader` can also send a `cellPalette`, in `columnsState`. When
both are given, the two are merged tone by tone, and the prop wins: a tone both
palettes name takes the prop's colours, and a tone only the loader names keeps
the loader's. A tone neither names falls back to the built-in tones, then to
`neutral`.

#### One heading for each sum

A sum or count has two headings: its function, and the label of its column in a
row above. In a report where every column has one measure, `meta` can ask for the
column's label alone, in one row:

```tsx
export const loader = createTableRouteLoader<Order, OrdersPage>({
  // …
  meta: { measureHeadings: 'column' },
});
```

The labels on the cards and in the "Sort by" list follow. A screen reader still
says "Sum of Deposit", and the grouping tab of the table settings still names the
function of each column. While a column shows two measures, such as a sum and an
average, or the table has a column axis, the two rows stay. On `TableLayout` the
setting is `metaState.measureHeadings`.

#### Leave out a subtotal that repeats its only group

With two or more keys in `rollup` mode, every group ends in a subtotal. One with a
single group under it shows the figures of that group again. `meta` can leave
those out:

```tsx
export const loader = createTableRouteLoader<Order, OrdersPage>({
  // …
  meta: { hasSingleRowSubtotals: false },
});
```

A subtotal with two or more groups under it stays, and so does the grand total.
Shares do not change. A group without its subtotal has no fold control, and it stays
in view in a table that starts folded. On `TableLayout` the setting is
`metaState.hasSingleRowSubtotals`.

#### How wide the columns of a grouped table are

In the static layout a sum or count is as wide as its values and its heading, and
never narrower than the `minWidth` of the column it measures. Raise that
`minWidth` for wider sums. A group column stays in view while the table scrolls and
does not grow with its text: it is 200px wide, or the number its column gives as
`width`. In the virtual layout every column of a grouped table starts at 200px.

```tsx
const columns: readonly TableColumn<Order>[] = [
  { key: 'state', label: 'State', width: 145 },
  { dataType: 'currency', key: 'paid', label: 'Paid', minWidth: 90 },
];
```

An app can set the 200px for all its tables when it is built, with
`VITE_TABLE_AGGREGATE_MIN_WIDTH`; a sum in the static layout then starts from that
width too, unless its column has a `minWidth`.

### Labels for a filter's options

A column whose stored values are codes can give its select filter the words a
reader sees. Pass `createStaticFilterOptions` each option as a value with its
label:

```tsx
import type { TableColumn } from '@lcabrera/ui/components/Table/Table.types';

import { createStaticFilterOptions } from '@lcabrera/ui/utils/filters';

const columns: readonly TableColumn<Ticket>[] = [
  {
    dataType: 'string',
    key: 'state',
    label: t.state,
    ...createStaticFilterOptions([
      { label: t.open, value: 'open' },
      { label: t.onHold, value: 'on_hold' },
      { label: t.closed, value: 'closed' },
    ]),
  },
];
```

The select filter lists the labels, and its chips show the label of each chosen
option, in the column settings and in the table settings filters alike. A search
in the list matches the labels. The value is what the table filters on, and what
the `filters` URL param and every saved entry hold, so changing the language
leaves a shared link working.

The package translates nothing: the labels are the application's text, in the
reader's language. An option given as a plain string shows as itself, so labelled
and plain options can be mixed. The descriptor carries the labels as `labels`, a
plain object keyed by value, so a loader can send it. Each label must be unique,
because the list identifies an option by its label.

### A form that posts to its route

`Form` renders a list of fields and posts them to the route's `action`. Leave out
`cancelTo` and it has a submit button only. With `cancelTo` there is also a Cancel
button, which asks before it discards changes; `cancelLabel` sets its text.

```tsx
// app/routes/contact/Contact.component.tsx
import type { FieldNode } from '@lcabrera/ui';

import { Form } from '@lcabrera/ui';
import { useActionData } from 'react-router';

const FIELDS: readonly FieldNode<ContactValues>[] = [
  { accessor: 'email', label: 'Email', type: 'email' },
  { accessor: 'message', label: 'Message', type: 'textarea' },
];

export const Contact = () => {
  const result = useActionData<ContactResult>();

  if (result?.isSent) return <p>Thank you. We will write back.</p>;

  return (
    <>
      {result?.hasFailed && <p role='alert'>Not sent. Please try again.</p>}
      <Form<ContactValues>
        fields={FIELDS}
        initialValues={result?.values}
        mode='create'
        serverErrors={result?.errors}
        submitLabel='Send'
      >
        <input name='topic' type='hidden' value='sales' />
      </Form>
    </>
  );
};
```

**A hidden input** passed as `children` is inside the form, after the buttons, and
is submitted with the fields.

**Buttons of your own** go in `footerActions`, after Submit and Cancel. Each one
is called with the values as they are at the click, edits not yet sent included,
and sends nothing itself. It is drawn like Cancel unless you give it a
`variant`. An editor that saves as the person types can drop Submit with
`hasSubmit={false}`. The form is then never sent, not even by Enter in its only
input:

```tsx
<Form<StoryValues>
  fields={FIELDS}
  footerActions={[
    { label: 'Preview', onClick: ({ values }) => openPreview(values) },
    {
      label: 'Publish',
      onClick: ({ values }) => publish(values),
      variant: 'primary',
    },
  ]}
  hasSubmit={false}
  mode='edit'
  onValuesChange={saveDraft}
/>
```

A form with no Submit, no Cancel, no `footerActions` and no `children` draws no
footer. In `view` mode there is no footer either, so the actions are not shown.

**Unsaved changes** are asked about before they are lost. A form with `cancelTo`
asks "Discard changes?" when its Cancel, a link, the back button or any other
navigation to another pathname would leave it with edits, and the browser asks
before a reload or a closed tab does. `shouldAskBeforeLeaving` turns this off, or
on for a form without `cancelTo`:

```tsx
<Form<LoginValues>
  cancelTo='/'
  fields={FIELDS}
  mode='create'
  shouldAskBeforeLeaving={false}
  submitLabel='Log in'
/>
```

- It does not ask when only the search params change, when the values are back to
  what they were, or about the form's own submit and the redirect after it, to
  another site included.
- A form in a closed tab of `Tabs` still asks, and the forms of all its tabs ask
  one question together, also when one of them is cancelled. Discarding there
  discards the changes in every tab. Sending one form to another page still asks
  about edits in another. A form that posts to its own page and is then redirected by
  the action does not: React Router asks nobody about a redirect.
- After a save that redirects back to the page, an `edit` form takes the new
  `initialValues`, so it does not ask. After a save whose action returns a result
  instead, call `reset(values)` on the form's `ref`. Until then the form still
  differs from what it started with, so it asks.
- A `footerActions` button that submits to another pathname with your own
  `useSubmit` is a navigation like any other, so the form asks about it.
- React Router asks one blocker at a time, the last one registered. If the page
  has its own `useBlocker`, set `shouldAskBeforeLeaving={false}` or remove yours.
- In a `Modal`, Escape asks too. A `SidePanel` closes itself on Escape before
  `onClose` runs, so when closing it is a navigation, prevent that and call your
  own close: `onCancel={(event) => { event.preventDefault(); close(); }}`.

**A message after sending** is yours to render, as above: show it in place of the
form when the action's result says it was sent.

**The edges are the container's.** The fields and the first button start where
the content of the element around the form starts, and a focused field's ring
reaches `spacing.xxs` past that edge. Give that element at least that much
inline padding. Until the fields scroll, they end where the last button ends.
The scroll bar changes neither their place nor their width: once they overflow,
the list keeps a bar's width free on both sides, outside that edge, in the
inline padding of the element around the form. Give that element `spacing.xxs`
plus a bar's width, 1.25rem in all, where the form has a fixed height. In a `Modal`,
keep the body's padding and turn off only its scrollbar gutter through
`bodyStylex`. A tab group in the root, alone or beside other nodes, does not
inset its fields either: its strip, its fields and the first button start on
the same edge, so keep the body's padding for it too. When the tab group is the
only node, its panels scroll below the strip in a host with a fixed height, and
keep the bar's width free in the same way.

**The buttons stay in view.** In Chromium-based browsers the footer sticks to
the bottom edge of the nearest element that scrolls: the page, the `AppShell`
content area, or a panel body. While the top of the form is in view, the
buttons sit at that edge and the fields are cut off where the footer begins.
The footer paints no background, so whatever the form sits on, a glass panel,
the app background or a plain page, shows through it unchanged, and no field
shows through it. At the end of the form the buttons sit after the last field, and a form whose
end is in view renders exactly as it did before the footer could stick.
An application that capped the form's height, with a `minHeight: 0` flex
parent, only to keep the buttons visible can drop the cap, and the page's own
scroll area is then the only one. The footer sticks only where the browser
supports both scroll-driven animations and `scroll-state` container queries.
Elsewhere, Firefox and Safari included, it stays after the last field, as
before, so there the buttons of a tall, uncapped form are below the fold until
the reader scrolls to them. In a container that already caps the form, such as
a `Modal` body, nothing changes in any browser. Tabbing to a field the footer
covers scrolls the field to the middle. A control inside a popover or a
`dialog` that a field renders, such as `VirtualSelect`'s search box, is left
where its own component put it.

**A required field at the end** can go unseen under the pinned footer: the
fields are cut off right above the buttons, so the form looks finished there.
Pass `isFooterPinned={false}` to a form that ends with one, such as a consent
checkbox on a public page. Its buttons then stay after the last field in every
browser:

```tsx
<Form<BookingValues>
  fields={FIELDS}
  isFooterPinned={false}
  mode='create'
  submitLabel='Book'
/>
```

**`submission='fetcher'`** posts without a navigation. `useActionData` then stays
empty, so the page cannot show the returned errors or a message. Use it when the
action redirects or the page needs no answer. Otherwise keep the default,
`'navigation'`.

**`onValuesChange`** tells you about each edit as it happens. It is called after
the edit with one object: `values`, every value of the form, and
`changedAccessor`, the accessor of the field that changed:

```tsx
<Form<NoteValues>
  fields={FIELDS}
  mode='edit'
  onValuesChange={({ changedAccessor, values }) => {
    saveDraft(values, changedAccessor);
  }}
/>
```

It is not called when the form mounts, when `serverErrors` arrive, or for an edit
that leaves the value as it was. Each render's function is the one called. How
often to save is yours to decide: the form calls it on every keystroke.

**A `tab` node** can show a `badge` after each label and a `notice` above the
fields of a tab, and you can decide which tab is open:

```tsx
const NoteForm = () => {
  const [language, setLanguage] = useState('English');
  const fields: readonly FieldNode<NoteValues>[] = [
    {
      onSelectedTabChange: setLanguage,
      selectedTab: language,
      tabs: [
        {
          badge: <StatusBadge label='ready' tone='success' />,
          fields: [{ accessor: 'titleEn', label: 'Title', type: 'text' }],
          label: 'English',
        },
        {
          fields: [{ accessor: 'titleEs', label: 'Título', type: 'text' }],
          label: 'Spanish',
          notice: <InfoBox tone='warning'>Not translated yet.</InfoBox>,
        },
      ],
      type: 'tab',
    },
  ];

  return <Form<NoteValues> fields={fields} mode='edit' />;
};
```

- The badge is read with the label, so a screen reader hears "English ready".
- `notice` takes any content, such as an `InfoBox` or a `SavedNotice`. It is drawn
  inside the panel, so the row of tabs stays where it is when the notice comes or
  goes, and it is in the server's HTML too. A tab may have a notice and no fields.
- The fields of every tab are in the server's HTML and in the first render, so a
  form submitted early, or without JavaScript, carries the closed tabs too.
- `onSelectedTabChange(label)` is called when the person picks a tab, and when a
  failed submit opens the tab that holds the first invalid field.
- With `selectedTab`, the open tab is yours: the form asks for the invalid
  field's tab through `onSelectedTabChange`, and the field takes the focus once
  you open it, so the type asks for both together. Leave `selectedTab` out and
  the form keeps the open tab itself.

**A `ref` puts values in after mount**, for example a copy of unsaved work you
kept, or the version a person chose after a save conflict:

```tsx
import type { FormHandle } from '@lcabrera/ui/components/Form/Form.types';

const form = useRef<FormHandle<NoteValues>>(null);

<Form<NoteValues> fields={FIELDS} mode='edit' ref={form} />;

form.current?.setValues(savedCopy);
form.current?.reset(theirs);
form.current?.showErrors();
```

- `setValues(values)` changes the fields you pass and clears their errors. The
  form compares against what it mounted with, so in `edit` mode it becomes
  submittable wherever the values differ.
- `reset(values)` makes the values the new starting point: the form is not
  dirty afterwards, and the fields you leave out get their empty value.
  `reset()` with nothing goes back to the starting point. Both clear every error.
- `showErrors()` checks the fields as a submit does, also when nothing changed, and
  sends nothing. A field that passes keeps an error the server gave it. The first
  field with an error takes the focus, and the tab or the group it is in opens.
- None of them calls `onValuesChange`. Call the handle from an event or an effect:
  it is empty during the server render.

**After a save that redirects back to the same page**, a form in `edit` mode shows
the `initialValues` the loader then gives, also when the server changed a value on
the way in, such as a code it stores in upper case. They are the new starting
point, so the form is not dirty. A field the reader edited while the save was on
its way keeps its text. The form stays mounted, so an open tab and the focus stay
too, and it needs no `key` for this.

- An action that returns a result says nothing certain about the save: it can be
  "Saved" or "Somebody else saved first". The form then keeps the typed text, and
  you call `reset(values)` when the save worked.
- A form without `initialValues`, which you fill through its `ref`, has nothing to take
  and keeps the typed text. Call `reset(values)` after its save.
- When one route shows one record after another, give the form the record's id as
  `key`. New `initialValues` without a save do not change what a form shows.

**When a request fails**, both modes do the same with the typed text:

| What happened                       | What the reader sees                                                |
| ----------------------------------- | ------------------------------------------------------------------- |
| The action returns an error         | The form, with the typed text. It can be sent again                 |
| The action throws                   | The nearest `ErrorBoundary`, in place of the form. The text is gone |
| The browser cannot reach the server | The nearest `ErrorBoundary`, in place of the form. The text is gone |

So return an error instead of throwing it: `return data({ errors }, { status: 400 })`.
An unreachable server never gets to your action. Catch that in a `clientAction`:

```ts
// app/routes/contact/contact.clientAction.ts
import type { ClientActionFunctionArgs } from 'react-router';

import { data } from 'react-router';

export const clientAction = async ({
  serverAction,
}: ClientActionFunctionArgs) => {
  try {
    return await serverAction<ContactResult>();
  } catch (error) {
    if (error instanceof Response) throw error;

    return data({ hasFailed: true }, { status: 503 });
  }
};
```

Both details matter. A redirect from the action arrives as a thrown `Response`, so
throw it again. Without the error status React Router reloads the route's data
next, and that request fails too and replaces the form.

**After a failed submit** the focus goes to the first invalid field, in the order
of `fields`, and the form scrolls it to the middle. A collapsed group or an
inactive tab that holds the field opens first.

- `serverErrors` that arrive after a submit do the same, once. If the reader
  changed a value in the meantime, the focus stays where they are typing.
- A form that first renders with `serverErrors` shows them and does not move the
  focus.
- `serverErrors` passed with no submit, such as an autosave the server refused,
  show at their fields and leave the focus where it is. Pass `{}` to clear them:
  going back to `undefined` keeps the errors shown.
- A `custom` field takes part when it puts `fieldId` on an element that can take
  the focus. Without one, the form scrolls to the error and the focus stays put.

**A phone number** is a field of type `tel`, which gives a touch device its phone
keyboard. `inputMode` picks the keyboard on any text field, whatever its type, so
a code of digits gets the number keyboard and keeps its leading zeros. Neither
checks nor formats what is typed.

**Autofill** on a single-line, number or currency field is something the field
asks for. Without `autoComplete` it renders `autocomplete="off"`, or
`new-password` on a `password` field because browsers fill saved passwords in
spite of `off`, and asks password managers to skip it. A `textarea` renders no
hint. Browsers may still offer a saved address or contact on a field they
recognize as one. To have a text field filled, name the value it holds, such as
`current-password` for the password of a sign-in form or `one-time-code` for a
code sent by message:

```tsx
{ accessor: 'phone', autoComplete: 'tel', label: 'Phone', type: 'tel' },
{
  accessor: 'code',
  autoComplete: 'one-time-code',
  inputMode: 'numeric',
  label: 'Code',
  type: 'text',
}
```

**A text field in another language** takes `lang`, a BCP 47 tag such as `'es'`.
It goes on the input or textarea, so the browser spell-checks and hyphenates in
that language and a screen reader reads it with the right voice, and in `view`
mode on the shown value. `clientValidation.maxLength` is also the control's
native `maxLength`, so typing stops at the limit:

```tsx
{
  accessor: 'titleEs',
  clientValidation: { maxLength: 80 },
  label: 'Título',
  lang: 'es',
  type: 'text',
}
```

**A `textarea` field** takes `rows`, the lines it starts at, and `maxRows`, the
lines it grows to before it scrolls. Both reach the `Textarea`
([below](#controls-outside-a-form)) unchanged. Without `rows` the field starts at
the form's own height, taller than the `Textarea`'s two lines, and
without `maxRows` it grows to the `Textarea`'s 20. The single-line types do not
accept either:

```tsx
{ accessor: 'body', label: 'Body', maxRows: 30, rows: 12, type: 'textarea' }
```

**A `number` or `currency` field** reads what is typed in the locale in use
([below](#dates-numbers-and-sorting-in-your-language)): in Spanish 45,5 is 45.5.
A point is read as the decimal mark too, unless the locale groups thousands with
one, as Spanish and German do. The field holds the value as a number, and the
action receives it written with a point, so `Number(formData.get('price'))` reads
it in any locale. Text that does not read as a number, such as `1.234,5` or `abc`,
stops the submit: nothing is sent, and the field shows `form.notANumber` and keeps
the text as it was typed. Thousands separators are not read. A phone shows its decimal keypad.

**`required` on a `boolean` field** depends on its `variant`. A `checkbox`, which is
the default, must be ticked: until then the form is not sent and the field shows its
message, so it suits a consent. Its label carries the `*`. A `toggle` that is off is an
answer, so `required` does nothing on it.

**A placeholder** takes the color token `textSecondary`, in a field and in a filter
input, so a theme that sets the token colors it too.

**A field that is off** takes `disabled: true` in its definition, for a setting that
people may see but not change here. It keeps its value and its label, and its text,
border and fill are muted, so it does not look like one to press. Say why in its
`description`. A theme sets the look with the color tokens `disabled` (fill),
`disabledText` (border) and `textTertiary` (text):

```tsx
{
  accessor: 'reminders',
  description: 'Reminders are not available on this site yet.',
  disabled: true,
  label: 'Reminders',
  options: [
    { label: 'By email', value: 'email' },
    { label: 'By message', value: 'message' },
  ],
  type: 'radio',
}
```

The browser leaves a disabled control out of what it posts, while a `select` still
posts its value, so the action must not read a missing field as an empty one. In
`view` mode every field is plain text, disabled or not.

**With JavaScript off** the browser posts the form itself, in both submission
modes, and the page comes back with the action's result in `useActionData`:

- Returned `serverErrors` show at their fields. The typed text comes back only if
  the action returns it and you pass it as `initialValues`, as above. With
  JavaScript on the form keeps the text itself and ignores later `initialValues`.
- `clientValidation` does not run, so check every field in the action.
- A `number` or `currency` field posts its text as it was typed, such as `45,5`.
- A `clientAction` does not run either. If the action throws, the reader gets the
  `ErrorBoundary`.
- A form in `edit` mode is sent even when no value changed, because only JavaScript
  can disable its submit button for that.

### Controls outside a `Form`

`Checkbox` is a native checkbox drawn as a box with a check icon. It is
controlled: `isChecked` sets it and `onChange` receives the native change event.
`label` draws a visible label beside it, tied to the box by `id`, or by a
`useId` id when you pass none, so a click on the label toggles it.
`customStylex` is applied last, to the box, and the native input attributes and
`ref` reach the `<input>`:

```tsx
import { Checkbox } from '@lcabrera/ui';
import { useState } from 'react';

export const ReviewedBox = () => {
  const [isReviewed, setIsReviewed] = useState(false);

  return (
    <Checkbox
      isChecked={isReviewed}
      label='Reviewed'
      name='reviewed'
      onChange={(event) => setIsReviewed(event.target.checked)}
    />
  );
};
```

Inside a router `<Form>`, a checked box with a `name` posts `on`, or its `value`.

`ToggleSwitch` is the same native checkbox with `role="switch"`, drawn as a
track and a thumb. It is controlled too, and its `onChange` receives the new
`boolean` rather than the event. Its `label` is tied to the switch the same
way, `customStylex` is applied last to the track, and `isBusy` disables it under
a loading shimmer while a change is saved:

```tsx
<ToggleSwitch
  isChecked={isPublished}
  label='Published'
  name='published'
  onChange={setIsPublished}
/>
```

`labelId` sets the id of the element that renders `label`, so the switch's
`aria-labelledby` can name that label followed by other text. Switches that
repeat one label on every row can each name their row, here as "Published
Release notes":

```tsx
<>
  <span id='title-1'>Release notes</span>
  <ToggleSwitch
    aria-labelledby='published-1 title-1'
    isChecked={isPublished}
    label='Published'
    labelId='published-1'
    onChange={setIsPublished}
  />
</>
```

`Textarea` is a native `<textarea>` with the label, `size` and `customStylex`
of `TextInput`, drawn with the same field styles. It starts `rows` lines tall
(two when `rows` is unset) and grows with its text up to `maxRows` lines, 20 by
default, then scrolls; `rows` wins when it is the larger of the two. The growth
is `field-sizing: content`, so a browser without it keeps the fixed height
`rows` gives. The reader can still drag the field, up to the `maxRows` height.
Like `TextInput` it is uncontrolled with `defaultValue` and controlled with
`value` and `onChange`, and it takes the native textarea attributes and `ref`.
A `Form` field of type `textarea` renders it:

```tsx
<Textarea
  defaultValue={comment}
  label='Comment'
  maxRows={12}
  name='comment'
  rows={4}
/>
```

Safari on an iPhone zooms into the page when a field with text under 16px gets
the focus. With a coarse pointer every `size` of `TextInput`, `Textarea` and
`Select`, the fields of a `Form`, and the filter and search inputs therefore
draw at least 16px text. A `fontSize` in `customStylex` replaces that, on every
screen.

`TextInput`, `Textarea` and `Checkbox` draw their border in the error color when
`aria-invalid` is set to anything but `undefined`, `false` or `'false'`, so a
page that checks a value itself shows it the way `Form` does. Point
`aria-describedby` at the message, and pass `customStylex` to draw it another
way:

```tsx
<TextInput
  aria-describedby='slug-error'
  aria-invalid={isTaken}
  label='Slug'
  name='slug'
/>
```

`FileInput` is a native `<input type="file">` behind a button. It takes the
same `label`, `customStylex` (applied last, to the button) and `size` (the
button's, `sm` by default), plus the native attributes such as `accept`,
`multiple` and `name`, and `ref`. Beside the button it lists the names of the
chosen files. The button reads `fileInput.choose`, or `fileInput.chooseMultiple`
with `multiple`, and until a file is chosen the list reads `fileInput.empty`;
`buttonLabel` and `emptyLabel` replace them. A reset of its form, by a
`type='reset'` button or `form.reset()`, empties the input's files without a
change event, so the list goes back to the empty text then too, unless a reset
listener cancels it. A file input takes no value from
script, so it is always uncontrolled: put it in a router `<Form>` with
`encType='multipart/form-data'` and read the files in the action:

```tsx
// app/routes/photos/Photos.component.tsx
import { Button, FileInput } from '@lcabrera/ui';
import { Form } from 'react-router';

export const Photos = () => (
  <Form encType='multipart/form-data' method='post'>
    <FileInput accept='image/*' label='Photos' multiple name='photos' />
    <Button type='submit'>Upload</Button>
  </Form>
);

// app/routes/photos/photos.action.ts
import type { ActionFunctionArgs } from 'react-router';

export const action = async ({ request }: ActionFunctionArgs) => {
  const formData = await request.formData();
  const photos = formData
    .getAll('photos')
    .filter((entry) => entry instanceof File && entry.size > 0);

  return { count: photos.length };
};
```

With no file chosen the browser still sends one empty, unnamed file, which is
what the `size` check drops. The browser posts the files with JavaScript off
too; the chosen names are listed once the page is hydrated.

### A help guide, and a link to it from a field

`HelpGuide` draws a help page from data. Each topic is anchored at its `id`, so
type the ids as a union and every place that names one is checked:

```tsx
import type { HelpTopic } from '@lcabrera/ui';
import { HelpGuide, HelpLink } from '@lcabrera/ui';

type TopicId = 'export' | 'import';

const TOPICS: readonly HelpTopic<TopicId>[] = [
  {
    id: 'import',
    intro: 'Bring rows in from a spreadsheet.',
    link: { label: 'Open the importer', to: '/import' },
    notes: ['Empty rows are skipped.'],
    steps: ['Choose the file.', 'Press Import.'],
    title: 'Import a file',
  },
  {
    id: 'export',
    questions: [{ answer: 'Comma-separated.', question: 'Which format?' }],
    title: 'Export a file',
  },
];

<HelpGuide headingLevel={2} topics={TOPICS} />;

<HelpLink<TopicId> helpPath='/help' topic='import' />;
```

The guide opens with an index of the topics (`hasIndex={false}` leaves it out),
and each topic ends with a link back to it. Topic titles take `headingLevel`
(default `2`) and the headings inside a topic sit one level below. Steps are an
ordered list; notes follow under a heading; each question is a heading with its
answer below. `renderers` replaces a piece, for example to add an image to a
step:

```tsx
<HelpGuide
  renderers={{
    step: ({ index, step, topic }) => (
      <>
        {step}
        <img alt='' src={`/help/${topic.id}-${index + 1}.png`} />
      </>
    ),
  }}
  topics={TOPICS}
/>
```

`renderers.media` draws something of its own between a topic's title and its
intro, such as a picture. It gets `{ topic }`, and its output sits there with no
wrapper, so returning `null` or `undefined` leaves the topic as it was.
`renderers.indexItem` fills each index entry in place of the default link. It
gets `{ topic, href }`, where `href` is the `#` anchor the default link points
at. Your entry replaces that link, so it must contain a link to `href` itself,
or the index no longer leads to the topic:

```tsx
<HelpGuide
  renderers={{
    indexItem: ({ href, topic }) => (
      <a href={href}>
        <img alt='' src={`/help/${topic.id}.svg`} />
        {topic.title}
      </a>
    ),
    media: ({ topic }) =>
      topic.id === 'import' ? <img alt='' src='/help/import.png' /> : null,
  }}
  topics={TOPICS}
/>
```

`customStylex` styles the guide's root. Each of these props takes a StyleX
style and applies it after the defaults: `indexStylex` (the box that holds the
index), `indexListStylex` (its list of links), `sectionStylex` (each topic),
`titleStylex` (each topic title's container, whose font family the heading
inherits), `titleHeadingStylex` (each topic title's heading, so a font size
set there sizes it), `stepsStylex` and `notesStylex` (each topic's `<ol>` of
steps and `<ul>` of notes), and `stepStylex` and `noteStylex` (each step's and
each note's `<li>`, which have no default styles). A `renderers.step` that draws
its own number can drop the list's with `listStyle: 'none'` in `stepsStylex`;
the list stays an `<ol>`.
`notesHeading` decides when the notes get their heading: `'always'` (the
default), `'never'`, or `'withSteps'`, which heads them only in a topic that also
has steps:

```tsx
const guide = stylex.create({
  indexList: { columnCount: { default: 1, '@media (min-width: 60rem)': 2 } },
  title: { fontFamily: 'Georgia, serif' },
  titleHeading: { fontSize: '1.75rem' },
});

<HelpGuide
  indexListStylex={guide.indexList}
  notesHeading='withSteps'
  titleHeadingStylex={guide.titleHeading}
  titleStylex={guide.title}
  topics={TOPICS}
/>;
```

`HelpLink` is an inline `NavLink` to `${helpPath}#${topic}`. It opens in a new
tab, so that nothing typed on the screen it sits on is lost; pass
`opensInNewTab={false}` to stay. Its text is `children`, or the `help.link`
translation. The guide's own texts are the other `help` translations, and its
`labels` prop overrides them for one guide.

A test can check that every topic a link names exists. `assertHelpTopicsExist`
throws an error that names each missing id, and needs no test runner:

```ts
import { assertHelpTopicsExist } from '@lcabrera/ui';

it('links only to topics that exist', () => {
  expect(() =>
    assertHelpTopicsExist({ ids: ['import', 'export'], topics: TOPICS }),
  ).not.toThrow();
});
```

### The app shell

`RootComponent` renders the navigation and the routed outlet, and takes the
navigation items from your app. It reads the theme, the global settings and the
language from the root loader, so the server and the browser agree on the first paint.

It reads them from the route whose id is `root`, which is the id framework mode
gives `app/root.tsx` and the one id no other route may take. So `RootComponent`
or `AppProviders` can sit in a nested layout, such as one under `/admin`, and the
layout's loader need not return them again. Each value is read on its own: it
comes from the `root` route when that route's loader returns it, and otherwise
from the loader of the route they are rendered in. That is also where all three
come from when no route has the id `root`, as in a data router that names its
routes itself.

```ts
// app/root.loader.ts
import { getRootLoaderData } from '@lcabrera/ui/routing/shared/getRootLoaderData.util';

export const loader = ({ request }: LoaderFunctionArgs) =>
  getRootLoaderData({ appId: 'my-app', request });
```

```tsx
import { RootComponent } from '@lcabrera/ui';

export const Root = () => (
  <RootComponent
    appId='my-app'
    defaultTheme='dark'
    getNavigationItems={getNavigationItems}
  />
);
```

The root loader wins, so **change a setting there, not in the loader of a nested
layout**. `getRootLoaderData` always returns `globalSettings` and `language`, and a
layout that returns its own is ignored, without a warning. Until 0.34.0 the layout's
values were the ones used, so an app that changed them there has to move that code.
In the root loader the change applies to every route of the app, also outside the
section it was written for: there is no setting for one section only. For example, a menu that starts small for a reader who has not chosen its size:

```ts
// app/root.loader.ts
export const loader = ({ request }: LoaderFunctionArgs) => {
  const data = getRootLoaderData({ appId: 'my-app', request });
  const { navigation } = data.globalSettings;

  return {
    ...data,
    globalSettings: {
      ...data.globalSettings,
      navigation: { ...navigation, size: navigation.size ?? 'small' },
    },
  };
};
```

`defaultTheme` is the theme of a reader who has not picked one, and is `light`
when you leave it out. The theme a reader picks is saved in a cookie, or handed to
`onThemeChange` (below), and wins.

`defaultTheme='system'` follows the reader's device; see
[Following the device](#following-the-device). An app with more than a light and a
dark theme passes [`themes`](#named-themes) instead.

An app with one theme passes `isThemeFixed`. The app stays on `defaultTheme`, the
navigation has no theme button, and a theme saved earlier is ignored.

An app that saves the theme itself passes `onThemeChange` to `RootComponent` or
`AppProviders`. When a reader picks a theme, with the navigation's theme button or
with `setPreference` from `useTheme`, the page changes at once and
`onThemeChange` receives the preference: `light`, `dark`, or `system` when the
reader goes back to following the device. Nothing is posted to
[the cookie route](#the-cookie-route), so an app that saves the theme this way
need not register it for the theme. Without `onThemeChange`, the choice goes to
the theme cookie through that route.

The saved theme reaches the first paint as `theme` in the root loader's data.
Return `light` or `dark` there, or leave it out when the reader chose `system` or
nothing:

```ts
// app/root.loader.ts
export const loader = async ({ request }: LoaderFunctionArgs) => ({
  ...getRootLoaderData({ appId: 'my-app', request }),
  theme: await readSavedTheme(request),
});
```

```tsx
const saveTheme = (preference: ThemePreference) => {
  void fetch('/account/theme', { body: preference, method: 'PUT' });
};

export const Root = () => (
  <RootComponent
    appId='my-app'
    getNavigationItems={getNavigationItems}
    onThemeChange={saveTheme}
  />
);
```

`appId` scopes the theme and settings cookies, so two apps on the same host do
not overwrite each other's preferences.

The shell starts with a skip link. It is the first tab stop on every page and is
hidden until it has focus. Activating it moves focus to `<main>`, so a keyboard
reader can pass over the navigation. Its text is `navigation.skipToContent` in
`translations`.

The routed content scrolls inside the shell, not in the window, so
`ScrollRestoration` does not move it. The shell resets and restores that scroll
position itself, keyed by each history entry:

- A link or `navigate` to another pathname starts the page at the top, or at
  the element its `#hash` names. That holds for a `replace` navigation too.
- Back and forward return to the position that history entry had. A list that
  loads its rows page by page starts again with its first page, so the shell
  moves down with it as the pages load, until it is back at that position. It
  keeps that position when rows replace their placeholders. It stops as soon as
  the reader scrolls, presses a key or touches the page, or when your code
  scrolls the page once it is there. A modifier alone or a shortcut such as Alt and an arrow does not count. This
  needs the end of the list near the end of the page: with more than a screen
  of content under it, the next page does not load by itself. A table that
  scrolls in its own box
  [does this itself](#back-to-a-table-that-scrolls-in-its-own-box).
- A navigation that changes only the search string of the current pathname,
  such as a filter written to the URL, keeps the position.
- A navigation with `preventScrollReset`, on a `<Link>`, a `<Form>` or
  `navigate`, keeps the position. So does a `POST`, `PUT`, `PATCH` or `DELETE`
  submission whose action does not redirect, the same rule `ScrollRestoration`
  applies to the window. Both are read from a data router, so under a
  declarative `<BrowserRouter>` only the other rules apply.

The positions live in memory, so a full reload starts the content at the top.

Three props place your own content in the shell. Leave one out and nothing
renders in its place.

```tsx
const releaseNotice = <ReleaseNotice />;
const siteFooter = <SiteFooter />;
const versionLine = <VersionLine />;

export const Root = () => (
  <RootComponent
    afterContent={siteFooter}
    beforeContent={releaseNotice}
    getNavigationItems={getNavigationItems}
    navigationFooter={versionLine}
  />
);
```

- `beforeContent` renders above `<main>`, and `afterContent` below it. Both sit
  outside `<main>`, so the skip link passes over `beforeContent` and lands on the
  page itself.
- `navigationFooter` renders at the end of the navigation footer, after the theme
  and session controls, in the sidebar and in the phone menu. At phone width the
  hidden sidebar stays mounted, so while the menu is open your element is in the
  page twice: give it no `id`, and keep any state it holds outside it.
  Escape in a dialog opened from it closes the dialog and leaves the menu open.

Build each slot element once, at the top of a module, the way you build the
translations. An element written inline in the root is a new one every time the
root renders, and a new one renders the navigation again.

#### Groups of navigation links

`getNavigationItems` returns links and buttons, and can return groups of them
too, in any order. In the expanded sidebar and in the phone menu a group shows its
`label` as a heading that folds and unfolds its items.

```tsx
import type { NavbarItemConfig } from '@lcabrera/ui/components/Navbar/Navbar.types';

export const getNavigationItems = (
  iconSize: number,
): readonly NavbarItemConfig[] => [
  {
    end: true,
    icon: <HomeIcon size={iconSize} />,
    label: 'Home',
    to: '/',
    type: 'link',
  },
  {
    id: 'content',
    items: [
      {
        icon: <FileTextIcon size={iconSize} />,
        label: 'Pages',
        to: '/pages',
        type: 'link',
      },
    ],
    label: 'Content',
    type: 'group',
  },
];
```

- `id` keys what the reader folded, so give each group its own and keep it the
  same in every language. The choice is saved in the global settings cookie, through
  [the cookie route](#the-cookie-route), and is in the server's HTML when your root
  loader uses `getRootLoaderData`.
- `isInitiallyOpen: false` starts the group folded, until the reader opens it.
- `isCollapsible: false` makes the label a plain heading over items that always
  show.
- A folded group that holds the current page has its heading marked, and stays
  folded.
- The collapsed sidebar shows only icons, so it draws a line between groups and
  shows every link, whatever is folded.
- A group with no items renders nothing, so you can filter links by permission
  and leave the group in place.

### A sticky header on a page whose document scrolls

`AppShell` keeps its navigation in view by itself. A page outside the shell,
where the document scrolls, can use `stickyHeaderStyles` instead: a header band
that stays at the top of the viewport and becomes compact over the first 120px
of scroll, with no script.

Each hook goes on one element:

| Hook                   | Element                              | What it does                                                                                                                         |
| ---------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `root`                 | `<html>`                             | Keeps an anchor target or a focused element below the band                                                                           |
| `rootWithSecondaryRow` | `<html>`                             | The same as `root`, for a band with a secondary row                                                                                  |
| `container`            | the band's parent                    | Turns off scroll anchoring, which would otherwise move the page while the band shrinks                                               |
| `band`                 | the `<header>`                       | Sticks to the top, below the skip link. Its background goes from opaque to a translucent fill, and a shadow line appears             |
| `row`                  | the band's main row                  | `spacing.xxxl` tall, and `spacing.xxl` once compact                                                                                  |
| `title`                | the heading in that row              | `fontSize2xl` (`fontSizeXl` on a phone), and `fontSizeLg` once compact                                                               |
| `control`              | each control in that row             | Goes from its own height to 40px, the medium `Button` height. It needs a set height, which every `Button` size has                   |
| `foldOnCompact`        | an optional secondary row            | `spacing.xxl` tall. Below 768px it folds away as the page scrolls. Its links stop taking focus halfway through, at 60px              |
| `bandFocusable`        | any other link or button in the band | Stops focus on it from scrolling the page back, which the root padding would otherwise do. Carries nothing else                      |
| `skipLink`             | a skip link before the band          | Fixed above the band. Compose it after `accessibility.visuallyHiddenUntilFocused`                                                    |
| `timeline`             | any element of your own              | Runs the animation you name in `animationName` over the same first 120px of scroll. Without support the element keeps its own styles |

`band` and `row` cannot go on the same element. Each sets `animationName`, so
the later one replaces the other's animation. Put `row` on an element inside
the band, as in the example below.

`AppDocument`'s `customStylex` styles its `<html>`, so that is where `root` goes.

```tsx
import * as stylex from '@stylexjs/stylex';
import { AppDocument, Button } from '@lcabrera/ui';
import { accessibility } from '@lcabrera/ui/design-system/tokens/commons.stylex';
import { stickyHeaderStyles as header } from '@lcabrera/ui/design-system/tokens/stickyHeader.stylex';

const styles = stylex.create({
  content: { containerType: 'normal', width: 'fit-content' },
});

export const Layout = ({ children }: LayoutProps) => (
  <AppDocument customStylex={header.rootWithSecondaryRow}>
    {children}
  </AppDocument>
);

export const PricingPage = () => (
  <div {...stylex.props(header.container)}>
    <a
      href='#content'
      {...stylex.props(
        accessibility.visuallyHiddenUntilFocused,
        header.skipLink,
      )}
    >
      Skip to content
    </a>
    <header {...stylex.props(header.band)}>
      <div {...stylex.props(header.row)}>
        <h1 {...stylex.props(header.title)}>Pricing</h1>
        <Button customStylex={[styles.content, header.control]}>Sign in</Button>
      </div>
      <nav {...stylex.props(header.foldOnCompact)}>
        <a href='#plans' {...stylex.props(header.bandFocusable)}>
          Plans
        </a>
      </nav>
    </header>
    <main id='content'>{/* the page */}</main>
  </div>
);
```

- The background and shadow change under Reduce Motion as well. The sizes change
  only under `prefers-reduced-motion: no-preference`, so with Reduce Motion on the
  band keeps its full height.
- A browser that fails
  `@supports ((animation-timeline: scroll()) and (animation-range: 0% 100%))`
  animates nothing. The band still sticks, at its full size, and has the compact
  background and shadow from the start, so the page under it stays readable. An
  element of your own on `timeline` keeps its own styles there too, so give it
  the start state of its animation and set `animationName` with no condition.
- `root` and `rootWithSecondaryRow` pad the document's scroll by the band's full
  height plus `spacing.md`. A target is then below the band whether the band is
  full or compact. Use `rootWithSecondaryRow` whenever the band has a
  `foldOnCompact` row, or a target can land under that row.
- That padding also applies to an element that takes focus, so focusing a link
  or button in the band would scroll the page back towards the top. `title`,
  `control` and `bandFocusable` give their element a negative scroll margin of
  the larger of `rootPadding` and `rootPaddingWithSecondaryRow`, so a focused
  element in the band counts as in view and the page stays where it is. Put
  `title` on the element that takes focus, or `bandFocusable` on a link inside
  the heading, and `bandFocusable` on every link or button in the band that
  takes no other hook, such as the links in a `foldOnCompact` row.
- `band`, `row`, `title`, `control` and `foldOnCompact` each follow the
  document's own scroll, over its first 120px. Each is an array of two styles,
  which `stylex.props` takes as it is and which nests in an array of your own.
- The band sticks only while no ancestor between it and the document clips or
  scrolls, so its parent must not set `overflow` to `hidden`, `auto` or `scroll`.
- The band sits at `zIndex.sticky`. Anything fixed at the top that must show over
  it, such as a banner or a menu, needs a `z-index` above `zIndex.sticky`.
- `control` animates `height` and `min-height` only. A square icon button would
  keep its width and turn into a pill, so give it `aspectRatio: 1` and
  `width: 'auto'` as well.
- The folding row turns `visibility: hidden` halfway through the fold, at 60px
  of scroll, and stays hidden from there on. Before that point it is at least
  half its height and half opaque, and its links still take focus. A link
  focused there is drawn partly clipped and faded. Hiding it earlier would make
  the row vanish as soon as the page moves instead of folding away. Under Reduce
  Motion, and where scroll-driven animations are not supported, the row does not
  fold, so it stays visible and its links always take focus.
- `foldOnCompact` sets `height` to `stickyHeaderVars.secondaryRowHeight`
  (`spacing.xxl`). A style that changes the height at some width replaces the
  whole property, so write the default in it too:
  `height: { default: stickyHeaderVars.secondaryRowHeight, '@media (min-width: 1200px)': '3.5rem' }`.

#### Your own breakpoint

The fold and the root padding run through `stickyHeaderVars`, so an application
can move them without restating the animation, its `@supports` gate or the
Reduce Motion split:

| Variable                      | Holds                                                                                                |
| ----------------------------- | ---------------------------------------------------------------------------------------------------- |
| `fold`                        | The animation `foldOnCompact` runs once motion is allowed: `foldAnimation` below 768px, `none` above |
| `foldAnimation`               | The fold keyframes                                                                                   |
| `rootPadding`                 | The scroll padding `root` sets. The band's scroll margin reads it too                                |
| `rootPaddingWithSecondaryRow` | The scroll padding `rootWithSecondaryRow` sets. The band's scroll margin reads it too                |
| `secondaryRowHeight`          | The height `foldOnCompact` sets                                                                      |

A secondary row that wraps below 860px folds from 860px down, and the anchor
padding counts the row only where the row exists:

```tsx
import * as stylex from '@stylexjs/stylex';
import {
  stickyHeaderStyles as header,
  stickyHeaderVars,
} from '@lcabrera/ui/design-system/tokens/stickyHeader.stylex';

const NARROW = '@media (max-width: 860px)';

const styles = stylex.create({
  fold: {
    [stickyHeaderVars.fold]: {
      [NARROW]: stickyHeaderVars.foldAnimation,
      default: 'none',
    },
  },
  root: {
    scrollPaddingBlockStart: {
      [NARROW]: stickyHeaderVars.rootPaddingWithSecondaryRow,
      default: stickyHeaderVars.rootPadding,
    },
  },
});

<AppDocument customStylex={[header.root, styles.root]}>{children}</AppDocument>;

<nav {...stylex.props(header.foldOnCompact, styles.fold)}>{/* links */}</nav>;
```

Raise the padding by setting these two variables on `<html>`, under any media
query, Reduce Motion included, rather than by writing a length into
`scrollPaddingBlockStart`. The scroll margin on the band's focusable elements
reads the same two variables, so it grows with them; a length written straight
into the padding leaves the margin short, and focus in the band scrolls the page
again.

The `fold` style goes on the row itself, after `foldOnCompact`. With `default:
'none'`, the row does not fold above 860px. To fold at every width, set the
variable to `stickyHeaderVars.foldAnimation` with no condition.

#### Your own sizes and colours

`stickyHeaderBandVars` changes how the band looks. Every variable is unset to
begin with, and a hook that reads one falls back to its own value, so a theme
that names some of them leaves the rest as they are:

| Variable               | Sets                                                                                   | Unset                                                |
| ---------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `rowHeight`            | The height of `row`, and the full band height `root` and `rootWithSecondaryRow` pad by | `spacing.xxxl`                                       |
| `compactRowHeight`     | The height of `row` once compact                                                       | `spacing.xxl`                                        |
| `titleFontSize`        | The size of `title`, on a phone as well                                                | `fontSize2xl`, and `fontSizeXl` on a phone           |
| `compactTitleFontSize` | The size of `title` once compact                                                       | `fontSizeLg`                                         |
| `background`           | The background of `band` at the top of the page, before it compacts                    | `backgroundPrimary`                                  |
| `compactBackground`    | The background of `band` once compact, and where nothing animates                      | `backgroundPrimary` at 86%                           |
| `compactShadow`        | The shadow of `band` once compact, and where nothing animates                          | A `borderSecondary` line and a soft `overlay` shadow |

Set them with `stylex.createTheme` and put the theme on `<html>`, next to `root`.
The root padding is worked out on `<html>`, so a theme on the band would change
the band and leave the padding at the default row height. A value can change
with the width, as any theme value can:

```tsx
import * as stylex from '@stylexjs/stylex';
import {
  stickyHeaderBandVars,
  stickyHeaderStyles as header,
} from '@lcabrera/ui/design-system/tokens/stickyHeader.stylex';

const PHONE = '@media (max-width: 767px)';

const bandTheme = stylex.createTheme(stickyHeaderBandVars, {
  compactBackground: 'color-mix(in srgb, #10243a 92%, transparent)',
  rowHeight: { default: '5rem', [PHONE]: '4rem' },
  titleFontSize: { default: '2.5rem', [PHONE]: '1.75rem' },
});

<AppDocument customStylex={[header.root, bandTheme]}>{children}</AppDocument>;
```

- `titleFontSize` replaces the phone size as well, so give it a phone value if
  the title should still be smaller there.
- A theme value is worked out where the theme is. A value that names a colour
  token takes that token's value on `<html>`, not the value of a colour theme
  applied further in, such as the one `AppBackground` applies. Write the colour
  itself in the value.
- `control` still settles at 40px. A `compactRowHeight` lower than that plus the
  row's `spacing.xxs` padding top and bottom pushes the controls out of the row.
- These variables are settings. Reading one in your own style gives nothing
  unless a theme sets it.

#### The conditions

`stickyHeaderConditions` holds the two conditions the recipe's animations run
under, as StyleX constants:

| Constant        | Condition                                                                   | What runs under it                            |
| --------------- | --------------------------------------------------------------------------- | --------------------------------------------- |
| `scrollDriven`  | `@supports ((animation-timeline: scroll()) and (animation-range: 0% 100%))` | Everything animated                           |
| `motionAllowed` | `@media (prefers-reduced-motion: no-preference)`                            | The sizes and the fold, inside `scrollDriven` |

Key your own styles on them, so an element of yours animates under the same
conditions as the band's sizes:

```tsx
import * as stylex from '@stylexjs/stylex';
import {
  stickyHeaderConditions as when,
  stickyHeaderStyles as header,
} from '@lcabrera/ui/design-system/tokens/stickyHeader.stylex';

const shrink = stylex.keyframes({ to: { width: '2rem' } });

const styles = stylex.create({
  logo: {
    animationName: {
      default: 'none',
      [when.scrollDriven]: { default: 'none', [when.motionAllowed]: shrink },
    },
  },
});

<img {...stylex.props(header.timeline, styles.logo)} alt='' src={logo} />;
```

### A list item that grows into the page it opens

`pageTransitionStyles` turns a page change into a short cross-fade in which one
element, such as a photo, grows from its place on the list into its place on the
detail page. It styles the browser's own view transition, so there is no CSS
file to add and no script beyond the router's `viewTransition` prop.

| Hook           | Element                                                             | What it does                                                                               |
| -------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `root`         | `<html>`                                                            | Cross-fades the two pages, and stops the browser's own cross-fade under Reduce Motion      |
| `shared(name)` | the element on the list that opens, and its counterpart on the page | Moves and resizes the first into the second. The picture is cropped to fit, not stretched  |
| `still(name)`  | a header both pages have                                            | Shows the new page's header at once instead of fading it. Both pages give it the same name |

`AppDocument`'s `customStylex` styles its `<html>`, so that is where `root`
goes. It is needed even if you use nothing else here: without it the browser
cross-fades for its own default time, under Reduce Motion as well.

```tsx
import * as stylex from '@stylexjs/stylex';
import { AppDocument } from '@lcabrera/ui';
import { pageTransitionStyles as transition } from '@lcabrera/ui/design-system/tokens/pageTransition.stylex';
import { Link, useViewTransitionState } from 'react-router';

export const Layout = ({ children }: LayoutProps) => (
  <AppDocument customStylex={transition.root}>{children}</AppDocument>
);

export const StoryCard = ({ story }: StoryCardProps) => {
  const to = `/stories/${story.id}`;
  const isChangingPage = useViewTransitionState(to);

  return (
    <Link to={to} viewTransition>
      <img
        alt=''
        src={story.photo}
        {...stylex.props(
          isChangingPage && transition.shared(`story-${story.id}`),
        )}
      />
      {story.title}
    </Link>
  );
};

export const StoryPage = ({ story }: StoryPageProps) => (
  <article>
    <img
      alt=''
      src={story.photo}
      {...stylex.props(transition.shared(`story-${story.id}`))}
    />
    <Link to='/stories' viewTransition>
      All stories
    </Link>
  </article>
);
```

- React Router's `useViewTransitionState(to)` is true while the page changes to
  or from `to`, so only the item being opened, or the one being returned to, has
  a name. A click that opens a new tab changes no page here and names nothing.
  If every item kept its name, each one would move on its own instead of fading
  with the page.
- The detail page's element keeps its name, so leaving for a page without a
  counterpart fades that element on its own, over the shared duration.
- A name must be unique on the page. When two elements share one, the browser
  skips the transition and changes page at once.
- A name is a CSS identifier: letters, digits, `-` and `_`, not starting with a
  digit. Put a word before an id, as `story-` does above.
- The transition runs for a link that takes `viewTransition`, and for the Back
  and Forward buttons between two pages such a link has joined. The `NavLink` of
  this package passes the prop on.
- Under Reduce Motion every duration is zero, so the new page shows at once. A
  browser without view transitions also changes page at once.

`pageTransitionVars` holds the durations and the easing. Override them with a
theme on `<html>`, because the browser draws the transition there and no other
element's variables reach it:

```tsx
import * as stylex from '@stylexjs/stylex';
import { AppDocument } from '@lcabrera/ui';
import {
  pageTransitionStyles as transition,
  pageTransitionVars,
} from '@lcabrera/ui/design-system/tokens/pageTransition.stylex';

const slower = stylex.createTheme(pageTransitionVars, {
  pageDuration: '400ms',
  sharedDuration: '700ms',
});

<AppDocument customStylex={[transition.root, slower]}>{children}</AppDocument>;
```

A duration set this way is still zero under Reduce Motion, because the recipe
multiplies it by `motion`. Leave `motion` alone.

### The cookie route

The theme, the language, the global settings and every table's saved state
reach the browser as a `Set-Cookie` from one action. Register it at
`/_action/persist-cookie`:

```ts
// app/routes.ts
route('_action/persist-cookie', 'routes/persist-cookie.ts'),
```

```ts
// app/routes/persist-cookie.ts
export { action } from '@lcabrera/ui/routing/actions/persist-cookie.action';
```

The action writes only the cookies this package builds: the theme, language and
global-settings cookies, with or without an `appId` prefix, and a table's
`table-state-…` cookie for one of its saved slices. Everything else is refused,
and a refused request sets no cookie at all. A refusal's plain-text body says
which check refused it: `Missing entries or currentUrl`, `Malformed entries`,
`Refused cookie entry`, `currentUrl is not a path` or `Cross-origin request`.
A cookie of your own needs an action of your own.

- **`400`**: `entries` that is not a JSON list of entries; a cookie name the
  package does not build, or one with a space, a control character, `;`, `,`,
  `=`, `"` or `\` in it; a theme other than `light`, `dark` or empty, unless
  the entry has `isNamedTheme: true`, as a pick among
  [named themes](#named-themes) does; a settings or table value that is not the package's versioned payload; any value longer
  than `MAX_COOKIE_ENTRY_VALUE_LENGTH`; a `currentUrl` that is not a path. A
  path starts with one `/`, has no `\`, no space or control character and no
  scheme, and does not normalise to one starting with `//`. The redirect's
  `Location` is that path and its query, never an absolute URL.
- **`403`**: a request whose `Sec-Fetch-Site` is anything but `same-origin`.
  When a browser sends that header it decides alone, because a page cannot set
  it. Without it, a request whose `Origin` host is not the request's host is
  refused. The host is read from `request.url`, `Host` and the first
  `X-Forwarded-Host`; the scheme is never compared, so a proxy that ends TLS and
  forwards plain `http://` still passes. A request that sends neither header is
  accepted: a browser posting from another site sends at least one of them, and
  a client that is not a browser can only set cookies in its own jar.

Every cookie the action sets, a deletion included, carries `path=/` and
`SameSite=Lax`, and adds `Secure` when the request came over HTTPS: its
`request.url` is `https:`, or the first `X-Forwarded-Proto` is `https`, which is
how a proxy that ends TLS says so. A plain-HTTP request with neither, such as
development on `localhost`, gets no `Secure`, because a browser drops a `Secure`
cookie set over plain HTTP on any other host. There is no option to force it
either way. The cookies are not `HttpOnly`, because the package reads them in
the browser.

An `appId` and a table's `persistenceKey` end up in the cookie name, so keep
them to letters, digits, `-` and `_`.

### A nonce-based Content-Security-Policy

A policy such as `script-src 'self' 'nonce-…'` blocks every inline script without
the nonce, and React Router needs its inline scripts to hydrate the page. Give this
package the nonce of the request and it puts it on every script of the document.
There are two ways to supply the nonce.

**Your app makes the nonce.** Add `createSecurityHeadersMiddleware` to the root
route. This works with `react-router-serve`, where you control neither the server
nor the request headers.

```ts
// app/root.middleware.ts
import { createSecurityHeadersMiddleware } from '@lcabrera/ui/server';

export const middleware = [
  createSecurityHeadersMiddleware({ isDevelopment: import.meta.env.DEV }),
];
```

```ts
// app/root.loader.ts
export const loader = ({ context, request }: LoaderFunctionArgs) =>
  getRootLoaderData({ appId: 'my-app', context, request });
```

```tsx
// app/root.tsx
export { loader } from './root.loader';
export { middleware } from './root.middleware';

export const Layout = ({ children }: LayoutProps) => (
  <AppDocument rootData={useRouteLoaderData<typeof loader>('root')}>
    {children}
  </AppDocument>
);
```

```ts
// app/entry.server.tsx
import { createHandleRequest } from '@lcabrera/ui/server';

const { handleRequest, streamTimeout } = createHandleRequest();

export { streamTimeout };
export default handleRequest;
```

For each response the middleware makes a new 16-byte nonce with `node:crypto`,
sets it on `cspNonceContext` before the route runs, and then sends these headers:

| Header                    | Value                                                                                                           |
| ------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `Content-Security-Policy` | the policy below                                                                                                |
| `Referrer-Policy`         | `strict-origin-when-cross-origin`                                                                               |
| `X-Content-Type-Options`  | `nosniff`                                                                                                       |
| `X-Frame-Options`         | `SAMEORIGIN`                                                                                                    |
| `Permissions-Policy`      | `accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()` |
| `Cache-Control`           | `no-store`, on a `text/html` response only                                                                      |

```text
default-src 'self'; script-src 'self' 'nonce-…'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; form-action 'self'; base-uri 'none'; object-src 'none'
```

A header the route already set on its response is kept, the policy included. The
one exception is `Cache-Control` on HTML: a cached page repeats its nonce, so an
HTML response always gets `no-store`. Any other response, such as an image or a
feed from a resource route, keeps the `Cache-Control` it had, or none.

Change the policy and the headers without restating the defaults:

```ts
createSecurityHeadersMiddleware({
  directives: { 'img-src': ["'self'", 'data:', 'https://cdn.example'] },
  extendDirectives: { 'connect-src': ['wss://live.example'] },
  headers: { 'Cross-Origin-Opener-Policy': 'same-origin' },
  isDevelopment: import.meta.env.DEV,
});
```

- `directives` replaces the sources of each directive it names. The others keep
  their defaults, and `script-src` always gets the nonce.
- `extendDirectives` adds sources to each directive it names, after the defaults
  or after the `directives` replacement. A directive with an empty list is sent as
  its name alone, such as `'upgrade-insecure-requests': []`.
- `headers` adds headers or replaces the defaults, by name in any case. The policy
  comes from the directives only.
- `isDevelopment` adds `'unsafe-inline'` to `style-src`, because the Vite dev
  server injects styles inline. Leave it off in production.

`Strict-Transport-Security` is not sent. It belongs to the server or proxy that
terminates TLS.

**Traps.**

- If you wrap `handleRequest`, pass its fifth argument on: that is the request
  context, and without it the page loses the nonce.
- `getRootLoaderData` reads the nonce from `context`, so pass it, as above. A test
  that calls the loader passes `context: new RouterContextProvider()`.
- zod 4 tries `new Function` to compile its object parsers. It falls back when the
  policy blocks it, but a `script-src` without `'unsafe-eval'` still reports each
  try as a violation. Call `z.config({ jitless: true })` before any schema is
  built, in a module the root module imports first:

  ```ts
  // app/zod.config.ts
  import { z } from 'zod';

  z.config({ jitless: true });
  ```

  ```tsx
  // app/root.tsx, as the first import
  import './zod.config';
  ```

- React Router runs no middleware for a URL that matches no route, so add a
  catch-all route, or your 404 page goes out without the headers:

  ```ts
  // app/routes.ts, as the last route
  route('*', 'routes/not-found.tsx'),
  ```

  ```tsx
  // app/routes/not-found.tsx
  import { data } from 'react-router';

  export const loader = () => {
    throw data(null, { status: 404 });
  };

  export default function NotFound() {
    return null;
  }
  ```

- Do not prerender a page that needs a nonce. A prerendered page is a file that
  every visitor gets with the same nonce, and no middleware runs for it.

**A proxy or a custom server makes the nonce.** It sends the nonce to the app in the
`x-csp-nonce` request header, and the same value to the browser in the policy. The
app needs no extra code, and does not add the middleware. A custom server can also
set `cspNonceContext` in the context it passes to React Router.

**Which one wins.** A nonce on `cspNonceContext` wins, and the header is then
ignored. The middleware always sets one. Without one the header is used, and
without either the page has no nonce.

**Do not trust the header from a visitor.** If you rely on `x-csp-nonce`, the proxy
must set it on every request and replace whatever the client sent, and nobody may
reach the app around the proxy. Otherwise a visitor can choose the nonce.

**If you send the policy yourself**, make a new nonce for every response, from a
secure random source and at least 16 bytes long. Never use a constant, a build id,
a counter or `Math.random()`. Send `Cache-Control: no-store` on the HTML response,
and only there: on every response it overwrites the caching a resource route sets.

**Styles.** The stylesheets are files, so `style-src 'self'` allows them. The
components also write sizes and positions, such as the column widths of a table,
into `style` attributes, and a nonce cannot allow an attribute. That is why the
default policy has `style-src-attr 'unsafe-inline'`; keep it if you replace the
style directives.

### A permission check on each route

Add `createPermissionsMiddleware` to the root route, and call
`requirePermission` in every loader and action that reads or changes protected
data. The middleware finds the request's session and reads its permissions once
per request. `requirePermission` then refuses the request or lets it through:

| The request has                   | `requirePermission`                        |
| --------------------------------- | ------------------------------------------ |
| no session                        | throws a redirect to `loginPath`           |
| a session with a `scope`          | throws a `403` response, even for an owner |
| a full session without the key    | throws a `403` response                    |
| a full session that holds the key | returns the session's keys                 |

```ts
// app/root.middleware.ts
import { withTenant } from '@lcabrera/server/db/with-tenant.util';
import { loadUserPermissions } from '@lcabrera/server/permissions/load-user-permissions.util';
import {
  createPermissionsMiddleware,
  createSecurityHeadersMiddleware,
} from '@lcabrera/ui/server';

import { findMemberSession } from '~/auth/sessions.server';

export const middleware = [
  createSecurityHeadersMiddleware({ isDevelopment: import.meta.env.DEV }),
  createPermissionsMiddleware({
    findSession: ({ request }) => findMemberSession(request),
    loadPermissions: ({ session }) =>
      withTenant({
        run: (tx) =>
          loadUserPermissions({
            membersTable: 'memberships',
            schema: 'app',
            tx,
            userId: session.userId,
          }),
        tenantId: session.tenantId,
      }),
    loginPath: '/login',
  }),
];
```

```ts
// app/routes/notes.loader.ts
import type { LoaderFunctionArgs } from 'react-router';

import { requirePermission } from '@lcabrera/ui/server';

import { listNotes } from '~/notes/notes.server';

export const loader = async ({ context }: LoaderFunctionArgs) => {
  requirePermission({ context, key: 'read_notes' });

  return { notes: await listNotes() };
};
```

The middleware runs three steps in this order. The first two are yours, in
`findSession`:

1. Find the session by its token. `findSession` from
   `@lcabrera/server/sessions/find-session.util` reads it from your session
   table, which sits outside row-level security.
2. Answer `undefined` when the session's membership in its tenant is no longer
   active, and the request is treated as having no session, whatever its
   `scope`. Read a membership table under row-level security inside
   `withTenant` for the session's tenant.
3. For a session whose `scope` is `null`, the middleware calls
   `loadPermissions`, which reads the keys inside `withTenant` for the session's
   tenant. A session with any other `scope`, `''` included, loads nothing, so
   its context never holds a permission set.

**What it costs on a route that checks nothing.** The middleware runs for every
request the server answers for a matched URL: a document request, and each
`.data` request a navigation, a fetcher or a form submission makes. `findSession`
runs on every one of them, public pages included, and for a session whose
`scope` is `null` so does `loadPermissions`, whether or not the route calls
`requirePermission`. Wired as above, each such request from a person with a full
session reads the session and its membership, and opens one `withTenant`
transaction for the keys.

`findSession` gets `{ context, request }` and `loadPermissions` gets
`{ context, session }`, so either one can read what an earlier middleware put on
the context. The session needs a `scope` of `null` or a string. The rest of it
is yours, and `loadPermissions` gets the session as `findSession` answered it.
Above, `findMemberSession` answers its `tenantId` and `userId` as strings,
because `withTenant` and `loadUserPermissions` take strings. `key` is any
string; to have a mistyped key fail to compile, wrap the call in a function of
your own that takes your key union.

`loginPath` is a path on this site, by the rule the cookie route applies to
`currentUrl`: it starts with one `/`, has no `\`, no space, control character
or other character outside printable ASCII, and does not normalise to one
starting with `//`. `createPermissionsMiddleware` throws an `Error` for any other
value, such as `login`, `https://example.com/login` or `//example.com/login`,
so a wrong one fails when the root route's module loads.

**What the context holds.** `permissionsContext` holds a `RouteAccess`, which is
one of three:

- `{ loginPath, session: 'none' }`
- `{ loginPath, scope, session: 'scoped' }`. The route that serves the scope,
  such as setting a new password, reads `scope` from it and admits the request
  itself.
- `{ loginPath, permissions, session: 'full' }`

**Send the keys to the browser** from the root loader, and nothing else of the
person's roles:

```ts
// app/root.loader.ts
import type { LoaderFunctionArgs } from 'react-router';

import { getRootLoaderData } from '@lcabrera/ui/routing/shared/getRootLoaderData.util';
import { permissionsContext } from '@lcabrera/ui/server';

export const loader = ({ context, request }: LoaderFunctionArgs) => {
  const access = context.get(permissionsContext);

  return {
    ...getRootLoaderData({ appId: 'my-app', context, request }),
    permissions: access.session === 'full' ? [...access.permissions] : [],
  };
};
```

That copy only decides what the page shows, such as which links a navigation
lists. The browser can change it, and no server check reads it.

**Traps.**

- **Each loader and action checks for itself.** Loaders run in parallel, so a
  check in a parent route's loader does not hold back a child route's loader.
  An action runs on a POST to its URL whether or not any loader would have
  refused.
- **No middleware runs for a URL that matches no route.** React Router renders
  the root route's components for that 404 without running the root middleware
  or the root loader. `permissionsContext` is never set there and the root data
  holds no keys, so keep anything that needs a permission out of the root
  `Layout` and `ErrorBoundary`. The middleware refuses nothing by itself:
  the route's own `requirePermission` is the check. A catch-all route, as in the
  nonce section above, makes every URL match, so the middleware runs for it
  too.
- **A resource route sends the refusal as its response.** A route without a
  component has no error boundary to render, so the `403` goes out as an empty
  response with that status, and the redirect as a `302` to `loginPath`. A
  `fetch` follows the redirect and gets your login page with status `200`, so
  check `response.redirected` where you call one.
- **Without the middleware, `requirePermission` throws an `Error`**, and the
  route answers `500`. It never lets the request through. Put the middleware on
  the root route, or on a layout above every route that calls the check. A
  `clientLoader` or `clientAction` does not see the server's context, so the
  check belongs in the server `loader` and `action`.

In a route with a component, the `403` reaches the nearest `ErrorBoundary`,
where `isRouteErrorResponse(error)` is true and `error.status` is `403`.

### Your own language and theme

Tell the root loader which languages a reader can pick, and which one a reader
gets who has not picked any. Both are BCP 47 tags, and the default is `en`.

```ts
export const loader = ({ request }: LoaderFunctionArgs) =>
  getRootLoaderData({
    appId: 'my-app',
    defaultLanguage: 'es',
    languages: ['es', 'nl'],
    request,
  });
```

The loader returns the reader's `language`. `AppDocument` puts it on `<html lang>`
when you pass `rootData`; a `lang` prop wins over it. The text the components render
comes from `translations`, below.

`useLanguage` gives the language and saves another one in a cookie:

```tsx
import { useLanguage } from '@lcabrera/ui';

const { language, setLanguage } = useLanguage();
```

After `setLanguage` the loaders run again, so the new language reaches the document,
your `translations` and any text a loader returns at the same time. It needs the
`/_action/persist-cookie` route, as the theme does.

`RootComponent` and `AppProviders` take `themeOverrides`, with an entry for
`light`, `dark` and `system`.
Each entry is a `stylex.createTheme` result, or a list of them for several token
groups. Name only the tokens you want to change: the rest keep the value of the
built-in theme. An entry you leave out is unchanged.

```ts
// app/theme/brandTheme.ts
import * as stylex from '@stylexjs/stylex';
import { typography } from '@lcabrera/ui/design-system/tokens/base.stylex';
import { colors } from '@lcabrera/ui/design-system/tokens/colors.stylex';

const brandColors = stylex.createTheme(colors, {
  backgroundPrimary: '#f3f0eb',
  gradientOpacityPrimary: '0',
  textPrimary: '#2b2420',
});

const brandTypography = stylex.createTheme(typography, {
  fontFamily: 'Georgia, serif',
});

export const themeOverrides = { light: [brandColors, brandTypography] };
```

```tsx
<RootComponent
  getNavigationItems={getNavigationItems}
  themeOverrides={themeOverrides}
/>
```

`RootComponent` puts the theme on the page through `AppShell`. A page outside the
shell, such as a sign-in page, wraps its content in `AppBackground`, inside
`AppProviders`, and gets the same theme and background:

```tsx
import { AppBackground } from '@lcabrera/ui';

export const SignInLayout = ({ children }: SignInLayoutProps) => (
  <AppBackground>{children}</AppBackground>
);
```

It is as tall as the screen and does not scroll, so give long content its own
scrolling element.

`gradientOpacityPrimary: '0'` turns off the gradient behind the app.
`gradientOpacitySecondary` is how strongly the gradient decorates the primary
button over its `brandSecondary` fill; at `'0'` the button is plain
`brandSecondary` with `brandSecondaryText` on it. Pass at most
one theme per token group in a list; the last one wins. `brandPrimaryText` is
text in the brand colour on the page background, such as the open tab or the tick of a
`Checkbox`, and not text on a brand fill: set to white on a light page, the open tab
disappears. Setting a
brand colour does not recompute its hover, active or text tokens, so name those
too when the brand colour changes. `borderFocus` is the colour of the focus ring on
buttons, inputs, selects, switches and navigation. Tabs, breadcrumbs, inline links,
radio buttons and the rows of a draggable list draw theirs in `brandPrimaryCardText`.
If you change a background, check that both still have a contrast of 3:1 against it.

The knob of a `ToggleSwitch` is `textSecondary` on `surfaceSecondary` when off, and
`brandSecondaryText` on `brandSecondary` when on, as on the primary button. Its icon has
the colour of the track. If you change one colour of a pair, check that the pair still has
a contrast of 3:1.

#### Following the device

With `defaultTheme='system'` a reader who has not picked a theme gets the light
or the dark one, as their device is set. CSS decides, so the first paint is right
without JavaScript. The theme button in the navigation then goes through light,
dark and system, and going back to system removes the saved choice.

```tsx
<RootComponent
  defaultTheme='system'
  getNavigationItems={getNavigationItems}
  themeOverrides={themeOverrides}
/>
```

If you pass `themeOverrides`, add a `system` entry. Its values hold both cases:

```ts
const brandSystem = stylex.createTheme(colors, {
  backgroundPrimary: {
    default: '#f3f0eb',
    '@media (prefers-color-scheme: dark)': '#1d1916',
  },
});

export const themeOverrides = {
  dark: brandDark,
  light: brandLight,
  system: brandSystem,
};
```

You can also write one theme and pass it for all three. There are two ways, and
they differ when a reader picks a theme:

- **Colours with `light-dark()`.** The package sets `color-scheme` with the theme,
  so these follow the device and also an explicit choice. Write the function in
  the `createTheme` call itself: a build that rewrites it for older browsers
  cannot resolve it in your own `defineVars`.

  ```ts
  const brand = stylex.createTheme(colors, {
    backgroundPrimary: 'light-dark(#f3f0eb, #1d1916)',
  });

  export const themeOverrides = { dark: brand, light: brand, system: brand };
  ```

- **Your own variables with a media query.** Point the tokens at `defineVars`
  variables that carry the `prefers-color-scheme` case. These follow the device
  only, also when the reader picks a theme, so use them with `isThemeFixed`.

`useTheme` gives your own components the theme and changes it:

| Field                     | What it is                                                                       |
| ------------------------- | -------------------------------------------------------------------------------- |
| `preference`              | `'light'`, `'dark'` or `'system'`                                                |
| `setPreference`           | Saves a choice, or hands it to `onThemeChange`. `'system'` removes the saved one |
| `theme`, `isDarkMode`     | The mode on screen                                                               |
| `setTheme`, `toggleTheme` | Pick light or dark                                                               |

The server does not know the device, so under `system` both `theme` and
`isDarkMode` say light until the page has hydrated. A component that draws from
them changes after the first paint. Use the colour tokens or `light-dark()`
instead.

`setPreference('system')` works in any app, but the saved choice is gone, so a
reload shows `defaultTheme`.

#### Named themes

An app with several light or dark themes describes them in one `themes` object, and
each reader picks one:

```ts
// app/theme/themes.ts
import type { AppThemes } from '@lcabrera/ui';

export const themes: AppThemes = {
  defaultKey: 'system',
  options: [
    {
      colorScheme: 'light',
      key: 'paper',
      label: { en: 'Paper', es: 'Papel' },
      styles: paperColors,
    },
    {
      colorScheme: 'dark',
      key: 'forest',
      label: { en: 'Forest', es: 'Bosque' },
      styles: [forestColors, forestTypography],
    },
    { colorScheme: 'dark', key: 'ink', label: 'Ink' },
  ],
  system: {
    dark: 'forest',
    label: { en: 'Device', es: 'Dispositivo' },
    light: 'paper',
    styles: deviceColors,
  },
};
```

`styles` is a `stylex.createTheme` result or a list of them. A token it leaves out
keeps the built-in light or dark value, by the theme's `colorScheme`. `label` is one
text, or one per language tag: a reader in `es-MX` gets `es`, and a language with no
text gets `en`, or else the first one.

`system` adds the choice that follows the device, under the key `system`. An option of
your own with that key is ignored. A media
query cannot switch between two themes, so its `styles` hold both cases, as in
[Following the device](#following-the-device). `light` and `dark` name the options
that `theme` and `isDarkMode` follow once the page has hydrated.

Pass the same object to the loader, the document and the app:

```tsx
// app/root.loader.ts
export const loader = ({ request }: LoaderFunctionArgs) =>
  getRootLoaderData({ appId: 'my-app', request, themes });

// app/root.tsx
export const Layout = ({ children }: LayoutProps) => (
  <AppDocument
    rootData={useRouteLoaderData<typeof loader>('root')}
    themes={themes}
  >
    {children}
  </AppDocument>
);

export const Root = () => (
  <RootComponent
    appId='my-app'
    getNavigationItems={getNavigationItems}
    themes={themes}
  />
);
```

`AppProviders` takes it too. The server puts the reader's theme on `<html>` and on the
app surface, each with its `color-scheme`, so the first paint is right without
JavaScript. TypeScript rejects an `AppDocument` with `themes` whose `rootData` comes from
a loader without them. Your own `defineVars` groups follow the theme on `<html>`, and so does a
page outside the shell. `<html>` gets the tokens and no background of its own; paint
one with `customStylex` and `colors.backgroundPrimary`.

The navigation footer then has a picker with every theme in place of the light and
dark button. `ThemePicker` is the same picker for any other place, such as a public
header:

```tsx
import { ThemePicker } from '@lcabrera/ui';

<ThemePicker isIconOnly label='Tema' language='es' />;
```

It is a native select, and works inside `AppProviders` or inside an `AppDocument`
that has `themes`. `isIconOnly` draws an icon in a 44px square; a screen reader still
gets the name. Inside `AppProviders` the name is `navigation.theme` in your
`translations` and the labels are in the reader's language. Elsewhere pass `label` and
`language`, or it says `Theme` and lists the labels in English. In an app without
`themes` it renders nothing.

A pick changes `<html>` and the app at once and does not run the page's loaders again.
The key is saved through [the cookie route](#the-cookie-route), one save at a time so that
the last pick is the one kept, under `theme`, or
`<appId>-theme` when you pass an `appId`. The server sets that cookie for one year from
the last pick. A key that `themes` no longer has is ignored, and the reader gets
`defaultKey`.

`themes` replaces `defaultTheme`, `isThemeFixed`, `onThemeChange` and
`themeOverrides`. When an app passes both, those four are ignored.

With `themes`, `useTheme` also returns `namedThemes`:

| Field         | What it is                                                        |
| ------------- | ----------------------------------------------------------------- |
| `chosenKey`   | The key of the chosen theme, or `system`                          |
| `options`     | Every theme a reader can pick, with `system` last                 |
| `chooseTheme` | Applies and saves a theme by its key. An unknown key does nothing |

The other fields follow the chosen theme: `theme` and `isDarkMode` give its
`colorScheme`, and `preference` gives that or `system`. `setPreference`, `setTheme` and
`toggleTheme` pick the option `system` names for that mode, or else the first option
with that `colorScheme`. They do nothing when there is none.

`RootComponent` and `AppProviders` take `translations`, the texts the components write
themselves, from the table and the form to the Settings page, the navigation, the
charts and the error pages. The package ships English only. Pass the texts for the reader's language
and leave out any you do not want to change; those stay in English.

```ts
// app/i18n/translations.es.ts
import type { TranslationOverrides } from '@lcabrera/ui';

export const translationsEs: TranslationOverrides = {
  common: { accept: 'Aceptar', cancel: 'Cancelar' },
  form: { required: (field) => `${field} es obligatorio.` },
  table: { create: (record) => `Crear ${record.toLowerCase()}` },
};
```

```tsx
<RootComponent
  getNavigationItems={getNavigationItems}
  translations={language === 'es' ? translationsEs : undefined}
/>
```

A text with a name or a number in it is a function, so each language sets its own
word order. Because of those functions the object cannot be returned from a
loader: return the language, and choose the object where you render. Passing a
different object changes the texts on screen. Build each language's object once, at
the top of a module: a new object on every render makes every component that
shows a text render again.

With several languages, load only the reader's. Keep the loaded objects in a
module, and fill it before the app renders on the server and in the browser:

```ts
// app/i18n/translations.ts
import type { TranslationOverrides } from '@lcabrera/ui';

const files: Readonly<Record<string, () => Promise<TranslationOverrides>>> = {
  es: async () => (await import('./translations.es')).translationsEs,
  nl: async () => (await import('./translations.nl')).translationsNl,
};

const loaded = new Map<string, TranslationOverrides>();

export const loadTranslations = async (language: string) => {
  const translations = await files[language]?.();

  if (translations) loaded.set(language, translations);
};

export const getTranslations = (language: string) => loaded.get(language);
```

```tsx
// app/entry.client.tsx
await loadTranslations(document.documentElement.lang);
hydrateApp();
```

In `entry.server.tsx`, load every language once at start-up. Then pass
`translations={getTranslations(language)}`, with `language` from the root loader. When
the reader picks another, load its file first:

```ts
await loadTranslations('nl');
setLanguage('nl');
```

Within one operator list (`textOperators`, `numberOperators`, `dateOperators`,
each together with `emptyOperators`), give every operator a different text.

Column labels, titles and field labels are yours already, as are the messages
your server sends. The page title in the Settings route's `meta` is English
too, so export your own `meta` there.

React Router renders the root `ErrorBoundary` in place of your root component, so
`RootErrorBoundary` is outside the provider. Wrap it, or it shows English:

```tsx
export const ErrorBoundary = ({ error }: Route.ErrorBoundaryProps) => (
  <TranslationsProvider translations={getTranslations(language)}>
    <RootErrorBoundary error={error} />
  </TranslationsProvider>
);
```

The root loader may be what failed, so read `language` there with a fallback.

To set translations for part of a tree, or without `AppProviders`, wrap it in
`TranslationsProvider`. A provider inside another adds to it: a text it leaves out keeps the
outer provider's.

### The language in the path

A site can put the language in the first segment of every path (`/es`,
`/en/articles/the-best-day`), so a shared link always opens the same page in the
same language. The table of page paths per language comes from `definePagePaths`
in [`@lcabrera/utils`](https://github.com/luciocabrera/lcabrera-stack/tree/main/packages/utils#pages-in-several-languages),
which also translates a path into another language and reads an
`Accept-Language` header. That README also has the rule for storing content in
several languages.

`/` has no language of its own. `createLanguageRedirectLoader`, from
`@lcabrera/ui/server`, sends it to `/<language>`: the language saved in the
`<appId>-language` cookie, else the best one for the browser's
`Accept-Language`, else the default language of the table. A saved language the
table does not have is ignored. The answer depends on the reader, so it carries
`Cache-Control: no-store` and `Vary: Accept-Language, Cookie`. The loader
checks the table's languages when it is created and throws on one that is not a
language tag, so a table built by hand rather than by `definePagePaths` cannot
redirect to another site.

```ts
// app/routes/language-redirect.ts
import { createLanguageRedirectLoader } from '@lcabrera/ui/server';

import { PAGE_PATHS } from '../pagePaths';

export const loader = createLanguageRedirectLoader({
  appId: 'my-app',
  paths: PAGE_PATHS,
});
```

The cookie is the one `getRootLoaderData` and `useLanguage` read and write, so a
language saved inside `AppProviders` counts here too. Without `appId` it is
`language`.

`saveLanguagePreference` saves the language a reader picks, for their next visit
to `/`. It reads no context, so a page outside `AppProviders` can call it. It
posts to the persist-cookie route with `keepalive`, so the request outlives the
navigation to the other language, and the server's answer sets the
`<appId>-language` cookie. It does not write `document.cookie`: Safari keeps a
cookie that a script writes for seven days at most, so the choice would be
forgotten.

```tsx
import { saveLanguagePreference } from '@lcabrera/ui';
import { translatePathname } from '@lcabrera/utils/language/translate-pathname.util';
import { Link, useLocation } from 'react-router';

export const EnglishLink = () => {
  const { pathname } = useLocation();

  return (
    <Link
      hrefLang='en'
      lang='en'
      onClick={() => {
        void saveLanguagePreference({ appId: 'my-app', language: 'en' });
      }}
      to={translatePathname({ language: 'en', pathname, paths: PAGE_PATHS })}
    >
      English
    </Link>
  );
};
```

On these pages the path decides the language, so pass
`getLanguageFromPathname`'s answer to `AppDocument` as `lang`.

`saveLanguagePreference` and `useLanguage` both post to `PERSIST_COOKIE_ACTION`,
`/_action/persist-cookie`. That is a route of your app, not something
`AppProviders` mounts, so register it once:

```ts
// app/routes.ts
route('_action/persist-cookie', 'routes/persist-cookie.ts'),
```

```ts
// app/routes/persist-cookie.ts
export { action } from '@lcabrera/ui/routing/actions/persist-cookie.action';
```

The route only exports an `action`, so it renders nothing and needs no
provider. It writes only the cookies this package builds, as
[the cookie route](#the-cookie-route) lists, and answers any other cookie name
with a `400`.

A form with a field per language is plain `Tabs`: a tab's `header` takes any
node, such as the language's name next to a `StatusBadge` that says whether its
text is complete.

### Dates, numbers and sorting in your language

Dates, numbers and currency symbols follow the `language` your root loader returns,
in tables, forms and charts. So does the order of text that a table sorts in the
browser: Swedish puts å, ä and ö after z, German puts ä with a. You set nothing
for this.

Pass `locale`, a BCP 47 tag, when the language alone does not say enough:

```tsx
<RootComponent getNavigationItems={getNavigationItems} locale='en-GB' />
```

`AppProviders` takes it too. `TranslationsProvider` takes it for part of a tree, or
for an app without `AppProviders`. The first of these that is set wins:

1. `locale` in a column's format, such as `format: { date: { locale: 'es' } }`
2. `locale` in the table's `metaState`
3. the `locale` prop
4. the language from the root loader
5. `en-US`

A tag that is malformed, or that the runtime has no data for, is skipped. Language
`en` without a `locale` counts as not set, so a chart then writes ISO dates and plain
numbers. With any other language, or with a `locale`, a chart writes both in that
locale.

A table's number filter reads what is typed in the locale its cells are written in,
the way a `number` field of a `Form` does. Text that does not read as a number
filters nothing, and the input shows `filters.notANumber`.

`useLocale` gives the locale in use, for text you format yourself:

```tsx
import { useLocale } from '@lcabrera/ui';
import { formatCurrency } from '@lcabrera/utils/formatters/format-currency.util';

const locale = useLocale();
const price = formatCurrency({ currency: 'EUR', locale, value: 1234.5 });
```

Use it rather than `toLocaleString()` without a locale, which can write one text on
the server and another in the browser. The functions in `translations` receive plain
numbers, so format a count there with the locale of that file.

Three things do not follow the locale:

- The time zone. A date with a time is written in the zone of the runtime, so a server and a
  browser in different zones can show different days. Name a `timeZone` on the column to
  [keep them on one day](#the-time-zone-and-time-of-a-date-column).
- The browser's own date inputs, which follow the browser.
- Text your server already formatted.

### The time zone and time of a date column

A `date` column takes these options in `format.date`, beside `locale`:

| Option      | Sets                                                 | Unset means             |
| ----------- | ---------------------------------------------------- | ----------------------- |
| `preset`    | how the day is written                               | `medium`                |
| `timeStyle` | how the time is written, after the day               | no time                 |
| `timeZone`  | the IANA zone of both, such as `UTC` or `Asia/Tokyo` | the zone of the runtime |

`preset` and `timeStyle` each take `full`, `long`, `medium` or `short`, and neither
changes the other.

```tsx
const columns: readonly TableColumn<Order>[] = [
  {
    dataType: 'date',
    format: { date: { timeStyle: 'short', timeZone: 'UTC' } },
    key: 'orderedAt',
    label: 'Ordered at',
  },
];
```

With the value `2026-01-01T00:30:00Z` that cell reads `Jan 1, 2026, 12:30 AM` in the
`en-US` locale, whatever the zone of the runtime. A minimum or maximum of the column in a
grouped table uses the same options, and so does a column header made from a date of a
column axis.

A table that filters in the browser compares the day the cell shows, so a filter on
January 1 keeps every time of that day, and a range includes both of its days. A date
filter offers these operators: `equals`, `after` (from the next day), `onOrAfter`
(from that day), `before`, `onOrBefore` and `between`. Their labels are
`dateOperators` in the translations, so `onOrAfter` and `onOrBefore` read `On or after`
and `On or before` until your app names them.

A reader from `@lcabrera/server` filters on the same calendar days, starting each day
at midnight in the database session's zone. To start it where the cell's day starts,
give the reader the column's zone too, as `timeZones: { orderedAt: 'UTC' }` beside the
`timeZone: 'UTC'` of `format.date`. Filters that run on a server of your own follow
your query instead.

A day without a time, such as `2026-01-01`, shows as that day in every zone. `timeZone`
does not move it and `timeStyle` adds no time to it. The filter uses the same day.

A time without an offset, such as `2026-01-01T00:30:00`, is read in the zone of the
runtime before `timeZone` applies. Send the offset, or a `Z`.

A `timeZone` the runtime does not know gives a value with a time as an ISO string.

### The period a group key starts at

On a grouped table, a date column can be grouped by its raw value or by a period
its capability offers: day, month, quarter or year. A new group key starts at the
raw value. Set `grouping` on the column to change that:

| Option              | Sets                                               | Unset means         |
| ------------------- | -------------------------------------------------- | ------------------- |
| `defaultPeriod`     | the period a new group key on the column starts at | the raw value       |
| `isRawPeriodHidden` | `true` leaves Raw out of the key's period select   | Raw is listed first |

```tsx
const columns: readonly TableColumn<Order>[] = [
  {
    dataType: 'date',
    grouping: { defaultPeriod: 'day', isRawPeriodHidden: true },
    key: 'placedAt',
    label: 'Placed at',
  },
];
```

Grouping by that column from the header menu or the settings drawer then starts
the key at Day, and its select lists Day, Month and the other
periods the capability offers, with no Raw. The user can still change the period.

A `defaultPeriod` the capability does not offer is ignored. The key starts at the
raw value, or with `isRawPeriodHidden` at the first period offered, which is the
finest. A column refused raw by the capability already starts at its finest
period, and `defaultPeriod` picks another offered one there too.

A key that is already raw keeps Raw in its select until another period is chosen.
That happens when the URL names the key with no period, since the URL is read as
it is. The options are plain data, so a column declared in a loader keeps them on
its way to the browser.

### The label of a period group

A group key grouped by a period shows its period in the table's locale, not the
key the server sends:

| Period  | Key          | Label in `en-GB`          | Label in `es-ES`                   |
| ------- | ------------ | ------------------------- | ---------------------------------- |
| day     | `2026-12-25` | `Friday 25 December 2026` | `viernes, 25 de diciembre de 2026` |
| month   | `2026-12`    | `December 2026`           | `diciembre de 2026`                |
| quarter | `2026-Q4`    | `Q4 2026`                 | `Q4 2026`                          |
| year    | `2026`       | `2026`                    | `2026`                             |

The key names a calendar day, month, quarter or year, not an instant, so the
label shows that same period whatever time zone the browser or the server runs
in. A subtotal row adds its total wording around the label. Drilling into the
group, the URL and the sort order still use the key as the server sent it.

The column's `format.date` adjusts the label:

| Option   | Sets                                      | Unset means        |
| -------- | ----------------------------------------- | ------------------ |
| `locale` | the locale of the label                   | the table's locale |
| `preset` | the style of a day, as for the date cells | `full`             |

Month and weekday names come from `Intl`. A quarter has no `Intl` form, so its
wording is the `grouping.periodQuarter` translation, which receives the quarter
and the year already written in the locale's digits:

```ts
const translationsEs: TranslationOverrides = {
  grouping: {
    periodQuarter: ({ quarter, year }) => `${quarter}.º trimestre de ${year}`,
  },
};
```

A key that does not have its period's form, such as `(empty)`, is shown as it is.

### The digits of a number column

A `number` column takes these options in `format.number`, beside `locale`:

| Option                  | Sets                                     | Unset means                |
| ----------------------- | ---------------------------------------- | -------------------------- |
| `maximumFractionDigits` | the most digits after the decimal mark   | `3`                        |
| `minimumFractionDigits` | the fewest digits after the decimal mark | `0`                        |
| `useGrouping`           | `false` drops the group separators       | grouped as the locale does |

`useGrouping: false` suits a number that names something rather than counts it,
such as an id or a year:

```tsx
const columns: readonly TableColumn<Ticket>[] = [
  {
    dataType: 'number',
    format: { number: { useGrouping: false } },
    key: 'ticketNumber',
    label: 'Ticket',
  },
];
```

With the value `1179` that cell reads `1179` in the `en-US` locale, not `1,179`. The
column's group-row aggregates use the same options. `formatNumber` from
`@lcabrera/utils/formatters/format-number.util` takes them too.

### A link that opens in a new tab, without the theme

`NewTabLink` is a plain `<a>` with no styles of its own, and it needs no
`AppProviders`, no `TranslationsProvider` and no router. It renders
`target="_blank"` and `rel="noopener noreferrer"`, and any `rel` you pass is
added to those two. A visually hidden hint after the children tells assistive
technology that the link opens a new tab; with an `aria-label`, the hint is
appended to the label instead. Both put a space and parentheses between the text
and the hint, so `Book now` with the hint `opens in a new tab` reads
`Book now (opens in a new tab)`. A hint that already starts with a space or sits
in its own parentheses gets them once.

`NavLink`'s `opensInNewTab` follows the same `rel` rule, and so do `HelpLink`
and the `SavedNotice` link built on it: `noopener noreferrer`, with your `rel`
values after them. `noreferrer` stops the browser from sending this page's
address to the site the new tab opens. A link that must send it sets `target`
and `rel` itself on a `NavLink` without `opensInNewTab`, which passes both
through unchanged, and then carries no hint.

The hint is the `hint` prop. Without it, the link reads `navigation.opensInNewTab`
from a mounted `TranslationsProvider`, and with no provider it uses the English
default. `renderHint` replaces the hidden hint with your own node; it receives
the hint as given, without the space and parentheses. `customStylex` styles the
anchor. `NavLink`'s `opensInNewTab` renders the same hint, from the same code.

```tsx
import { NewTabLink } from '@lcabrera/ui/components/NewTabLink';

<NewTabLink href='https://example.com/docs' rel='external'>
  Documentation
</NewTabLink>;
```

### A button as wide as its content

A `Button` takes the full width of its parent. `customStylex` is applied after
its own styles, so it can size the button to its content. A `Button` with an
`icon` is a size container, and with `width` alone it collapses to its padding,
so set both properties:

```tsx
import * as stylex from '@stylexjs/stylex';
import { Button } from '@lcabrera/ui';
import { PlusIcon } from '@lcabrera/ui/components/Icons';

const styles = stylex.create({
  content: { containerType: 'normal', width: 'fit-content' },
});

<Button customStylex={styles.content} icon={<PlusIcon />}>
  Add
</Button>;
```

A button without an `icon` is not a size container, so `width` alone sizes it.

**Override padding with the longhands.** The sizes set `paddingBlock` and
`paddingInline`, and StyleX gives a longhand priority over a shorthand whatever
the order, so a `padding` in `customStylex` loses to them. Write
`paddingBlock` and `paddingInline` instead. The same holds for `NavLink`.

`Select` also sets `paddingInlineEnd`, which keeps the chosen option clear of
the arrow it draws, so `paddingInline` changes only its start. Write
`paddingInlineEnd` to change the end; below 24px a long option can run under the
arrow.

Leave `paddingBlock` out of a `Select` with a fixed height, which every `size`
has. The select sets it to 0, because browsers cut the text of a select at its
padding, and a value in `customStylex` replaces that 0. If you need block
padding, set `height: 'auto'` with it.

### A button's label and icon

`Button` and `NavLink` draw two boxes inside the element. `labelStylex` is
applied after the label's own styles and `iconStylex` after the icon box's, so
either can replace what the package sets, such as the icon box's 20px:

```tsx
import * as stylex from '@stylexjs/stylex';
import { Button } from '@lcabrera/ui';

import { HeartIcon } from './icons/HeartIcon';

const styles = stylex.create({
  icon: { height: 22, width: 22 },
});

<Button icon={<HeartIcon />} iconStylex={styles.icon}>
  Like
</Button>;
```

The label stays on one line and truncates with an ellipsis when it does not fit.
Its clip edge sits a few pixels outside the text, so the last letter of a label
that fits is drawn whole, even when the glyph reaches past its advance width.

The label is one box, so its children cannot be spaced by the element's `gap`.
With `hasLabelWrapper={false}` the children go straight into the element and
each becomes one of its flex items. That leaves no box to truncate with an
ellipsis or to collapse to the icon, so it suits content that keeps its size,
such as an icon, a word and a count. An icon-only button or link keeps its
label box, because that is the box it hides. An `inline` `NavLink` is not a
flex container and has no `gap`, so there its children flow with the
surrounding text instead.

```tsx
<Button hasLabelWrapper={false} icon={<HeartIcon />}>
  Like
  <span>{count}</span>
</Button>
```

`NavLink` takes `activeStylex` too. It is applied after `customStylex`, and only
while the link is active, whether the router matched it or `isActive` set it:

```tsx
const styles = stylex.create({
  active: { textDecorationLine: 'underline' },
});

<NavLink activeStylex={styles.active} to='/reports'>
  Reports
</NavLink>;
```

### A busy button

`isBusy` draws the loading wave over a `Button` and ignores a press and Enter
until it is off. The button keeps the focus, since it takes `aria-disabled`
instead of `disabled`. A busy submit button does not send its form, by Enter in a
field either:

```tsx
<Button isBusy={isSending} type='submit'>
  Send
</Button>
```

While it is busy, neither its `onClick` nor a parent's runs for a press.
Look for `aria-disabled` in a test that waits for a busy button. With
`isDisabled` as well, the button is `disabled`, and a focused one loses the focus.
The buttons of a `Form` follow the same rule while it is sent.

### Tabs as tall as their content

`Tabs` fills the height of its parent, and a panel that is taller scrolls inside
it. That scroll area keeps a scroll bar's width free on both sides, so the bar
neither resizes the panel nor puts it off centre. On a page that scrolls by itself, set `shouldFillHeight` to `false`:

```tsx
import { Tabs } from '@lcabrera/ui';

<Tabs
  shouldFillHeight={false}
  tabs={[
    {
      children: <AddressFields />,
      hasPadding: false,
      header: 'Address',
      key: 'address',
    },
    {
      children: <PaymentFields />,
      hasPadding: false,
      header: 'Payment',
      key: 'payment',
    },
  ]}
/>;
```

The tabs are then as tall as the open panel, and the page scrolls. There is no
scroll area, so the space kept free for its scrollbar on both sides is gone too.
A focus ring at the edge of a panel stays whole.

`hasPadding` is a setting of each tab and works the same in both modes. It is on
by default and insets the panel a little. Set it to `false` as well, as above,
and the content lines up with the tab strip.

Nothing inside the tabs scrolls in this mode. Give a wide table its own scroll
area, and give content that takes its height from its parent, such as a virtual
table, a height of its own.

### The open tab in the URL

Give `Tabs` a `searchParam` and it keeps the open tab in that search parameter,
so a reload or a shared link opens the same tab:

```tsx
import { Tabs } from '@lcabrera/ui';

<Tabs
  defaultSelectedTab='details'
  label='Order sections'
  searchParam='tab'
  tabs={[
    { children: <Details />, header: 'Details', key: 'details' },
    { children: <History />, header: 'History', key: 'history' },
  ]}
/>;
```

Choosing History puts `?tab=history` in the URL. Choosing the default tab takes
the parameter away again. The default is `defaultSelectedTab`, or the first tab
without it, and it also opens when the parameter is missing or names no tab. The
value is the tab's `key`, so a renamed key sends old links to the default.

A choice replaces the history entry instead of adding one. It keeps the scroll
position, `location.state` and every other parameter. It removes the hash,
because React Router would scroll to the element the hash names. `onSelectTab` is
still called. The URL decides which tab is open, so `searchParam` and
`selectedTab` together are a type error.

The last choice wins while loaders are running. A choice adds to a navigation
that is still loading on the same page, so two strips keep both choices, and it
cancels one that is loading another page, even when the tab chosen is the open
one.

A tab chosen while the page reloads after a form submission, or after
`revalidate()`, takes the place of that load. `Tabs` starts the reload again once
the tab is open, so the page still ends with the new data, with or without
`shouldRevalidateTabChange` below. The page shows the old data until then.
`useRevalidator().state` is `'loading'` during that reload, and
`useNavigation().state` is `'idle'`.

A choice does not cancel the action of a navigation form, one sent with `Form` or
`useSubmit`, while it still runs. The tab opens at once, and the URL gets it when
the action and the reload after it are done. The choice is dropped when:

- the action throws, so the error boundary shows;
- the action redirects to another page, and the reader goes there;
- a link, or Back, takes the reader somewhere else first, even on the same page.

There is one exception to the last case. On a page an earlier redirect led to,
where no loader runs, a link with a copy of `location.state`, as in
`state={{ ...location.state }}`, looks like a redirect of the action. The choice
then wins over the tab in that link. Pass `location.state` itself instead.
Framework mode does not have this case.

What such an action returns, a validation error for example, is not an error to
the router. The choice is still written, and `useActionData` is then empty, as
described below.

The action of a `useFetcher` form is not a navigation, so a tab chosen while it
runs goes to the URL at once. React Router then ignores a redirect that this
action returns, and the reader stays on the page.

In these cases a save's reload is still lost:

- A `Link` or Back that changes only the tab, during the save or its reload, is
  not a choice in the strip. It cancels them, and with
  `shouldRevalidateTabChange` the page keeps the old data.
- The reader follows a link to another page during the reload, and chooses a tab
  before that page has loaded. They stay, and with the helper the page keeps the
  old data.
- A tab chosen during the reload after an action that threw cancels that reload,
  and the error boundary does not show.

A choice is a navigation. A `useBlocker` on the page is asked about it, and
`useActionData` is empty afterwards, so keep an action's answer elsewhere if it
has to stay on screen across tabs.

`searchParam` needs React Router around the `Tabs`. Without it, `Tabs` uses no
router and works outside one. Give two `Tabs` on one page a parameter each.

React Router runs the loaders again when a search parameter changes, and the tab
opens once they finish. Where no loader reads the parameter, skip them with
`shouldRevalidateTabChange`:

```tsx
import type { ShouldRevalidateFunctionArgs } from 'react-router';

import { shouldRevalidateTabChange } from '@lcabrera/ui/routing/shared/shouldRevalidateTabChange.util';

export const shouldRevalidate = (args: ShouldRevalidateFunctionArgs) =>
  shouldRevalidateTabChange({ ...args, searchParam: 'tab' });
```

React Router asks each matched route on its own, so export this from every
matched route that has a loader: the page, its parent layouts and `root`. One
that is left out still loads, and the tab waits for it.

It returns `false` only for a navigation, not a form submission, that stays on
the pathname and changes that parameter alone. The hash does not count, because
a loader never sees it. Otherwise it returns
`defaultShouldRevalidate`, so a submission or `revalidate()` loads as before. To
combine it with a rule of your own, pass that rule's answer as
`defaultShouldRevalidate`.

### The name of a tab strip

`label` names the strip for a screen reader. Without it the name is "Sections",
the `common.sections` translation. Pass a `label` that fits the page, and always
when a page shows more than one strip.

### A colour, chosen by name

A `color` field offers a palette as named choices, so nobody has to know a
colour code. The palette and its names come from you:

```tsx
{
  accessor: 'color',
  hasCustomColor: true,
  label: 'Colour in the agenda',
  options: [
    { label: 'Green', value: '#2f855a' },
    { description: 'Used by Sam', label: 'Sun', value: '#fffde7' },
  ],
  previewText: 'Robin',
  type: 'color',
}
```

- **Value.** The form posts the option's `value` under the accessor, or an empty
  text for no colour. Write each one as `#rrggbb`. The choices are radio
  buttons, so they work and post before the scripts load.
- **No colour.** The first choice, unless `clientValidation.required` is set.
- **A value that is not in the palette** stays, as one more choice with its code
  under it. Letter case makes no difference in the comparison.
- **Another colour.** `hasCustomColor` adds a control that opens the browser's
  own colour chooser. What the person picks there becomes one more choice. It is
  disabled until the page has hydrated.
- **Preview.** The chosen colour with `previewText` on it, or the colour's name,
  in black or white, whichever has more contrast.
- **Texts.** `noColor`, `anotherColor` and `ownColor` in the `form` section of
  the translations.

`description` works on the options of a `radio` field as well.

### People in a select

An option of a `select` field takes an `avatar`, drawn as an `Avatar` before its
label:

```tsx
{
  accessor: 'person',
  label: 'Person',
  options: [
    { avatar: { color: '#2f855a', src: '/robin-96.webp' }, label: 'Robin Vos', value: '1' },
    { avatar: {}, label: 'Sam de Wit', value: '2' },
    { label: 'Anyone', value: '' },
  ],
  type: 'select',
}
```

- **What it takes.** `color`, `src`, `srcSet` and `sizes`, as on `Avatar`. The
  initials come from the label, and `{}` draws only those.
- **Where it shows.** In the list, and in the field once the option is chosen. With
  `mode: 'multi'` the chosen options stay text.
- **Names.** The avatar is hidden from assistive technology. The option's name, and
  what the search looks in, stay the label.

`VirtualSelect` takes the same `avatar` on its options.

### A control of your own in a form

A `custom` field draws your control inside the form's label, description and
error. Put the ids it hands you on the control, so a click on the label and a
failed submit reach it, and a screen reader reads the error with it. The control
needs to take the focus itself: a wrapper around it does not:

```tsx
import type { FieldNode } from '@lcabrera/ui/components/Form';

type Values = { readonly rating: number };

const rating: FieldNode<Values> = {
  accessor: 'rating',
  description: 'From 1 to 5.',
  label: 'Rating',
  renderField: ({
    describedBy,
    error,
    fieldId,
    isDisabled,
    onChange,
    value,
  }) => (
    <input
      aria-describedby={describedBy}
      aria-invalid={Boolean(error)}
      disabled={isDisabled}
      id={fieldId}
      max={5}
      min={1}
      name='rating'
      onChange={(event) => {
        onChange(event.target.valueAsNumber);
      }}
      type='range'
      value={Number(value)}
    />
  ),
  type: 'custom',
};
```

### A description on a group of fields

A `group` node takes a `description`, which can be any content: a sentence that
applies to every field in it, or a figure. It shows under the group's heading and
before its first field:

```tsx
import type { FieldNode } from '@lcabrera/ui';

type Values = { readonly caption: string; readonly cover: string };

const photos: FieldNode<Values> = {
  description: (
    <figure>
      <img alt='The cover above the gallery' src='/sketches/gallery.svg' />
      <figcaption>The cover shows above the gallery.</figcaption>
    </figure>
  ),
  fields: [
    { accessor: 'cover', label: 'Cover', type: 'text' },
    { accessor: 'caption', label: 'Caption', type: 'text' },
  ],
  label: 'Photos',
  type: 'group',
};
```

A group with a description is a `role="group"`, named by its label, and its
`aria-describedby` points at the description. A screen reader reads that
description as flat text: a link or a button inside it is announced as its words,
without its role. It still works where it sits, but a reader who hears the
description does not learn it is there.

A collapsed group hides its description from view with its fields, and opening
the group shows both again. The description stays in the group's accessible
description while it is hidden, because `aria-describedby` reads a hidden
element it points at, so a screen reader still announces it on the collapsed
group. A group without a description renders as it did before, with no role and
no `aria-describedby`.

### A back-to-top button

`BackToTopButton` is a round button fixed to the bottom inline-end corner of
the viewport, 20px from both edges or the safe-area inset where that is larger.
It is for a page whose document scrolls: it reads `window` and
`document.documentElement`. It does not follow `AppShell`, whose content
scrolls inside `AppDotted`. Render it once, outside any box that scrolls:

```tsx
import { BackToTopButton } from '@lcabrera/ui';

const Page = () => (
  <>
    <header>
      <a href='/' id='site-title'>
        Home
      </a>
    </header>
    <main>…</main>
    <BackToTopButton focusTargetId='site-title' label='Back to top' />
  </>
);
```

It shows once the end of the page is less than one viewport below the bottom of
the viewport and the page is scrolled past a threshold: half the distance the
page can scroll, but no less than a quarter of a viewport and no more than one
viewport. It hides again above that point. On a page three or more viewports
tall the threshold is one viewport, so the button shows in the whole of the last
viewport. On a page between one and a half and three viewports tall it shows in
the lower half of the scroll, so a page one and a half viewports tall shows it at
its end. A page that scrolls a quarter
of a viewport or less never shows it. The threshold has no step in the page's
total height: a document that changes height while the page scrolls, under a
header that compacts for example, moves the threshold by at most half the change, and a
change of a few pixels does not switch the button on or off.
The server renders it hidden, and while it is hidden it cannot take focus. A
focused button stays shown wherever the page is, so focus never drops to
`<body>` because the button hid.

A click scrolls the document to the top. The button passes the scroll
behaviour itself: `smooth`, or `instant` when the reader asks for reduced
motion. It does not need a `scroll-behavior` on the root, and the package's
reset sets none. With `focusTargetId`, focus then moves to that element without
a second scroll, so the next Tab starts at the top. Name an element that can
take focus, such as the site's title link. Without `focusTargetId`, focus stays
on the button, which stays shown at the top.

`label` is the button's accessible name. The package ships no text for it, so
pass it in the page's language.

`customStylex` is applied last, after the shown and hidden states, so it can
restyle the circle: its fill, border or size, for example. A value it sets for
`opacity`, `translate` or `visibility` replaces the button's own, including the
shown and hidden states.

The button covers the page's bottom inline-end corner. Give the page's last
content about 80px of bottom padding, so it is still clickable at the end of
the page.

### A scroll progress line

`ScrollProgress` is a thin line fixed to the top of the viewport that fills
from the inline-start edge as the reader scrolls. It is decorative: the element
is empty and `aria-hidden`, and it takes no pointer events. Render it once in
the page shell, next to `BackToTopButton`:

```tsx
import { BackToTopButton, ScrollProgress } from '@lcabrera/ui';

const Page = () => (
  <>
    <ScrollProgress />
    <main>…</main>
    <BackToTopButton label='Back to top' />
  </>
);
```

By default it follows the page: it is empty at the top of the document and
full at its end. It reads the document's own scroll, so like `BackToTopButton`
it does not follow `AppShell`, whose content scrolls inside `AppDotted`.

With `follows='element'` it follows one element instead, such as an article
with comments below it. The line is empty until the element's start reaches
the top of the window, and full once the element's end reaches the bottom of
the window. An element shorter than the window goes from empty to full at that
same point. Mark the element with `scrollProgressStyles.followed`. The line
and the element can sit in different components: put
`scrollProgressStyles.scope` on an element that holds both, such as `<html>`
through `AppDocument`'s `customStylex`. A line rendered inside the followed
element needs no scope.

```tsx
import * as stylex from '@stylexjs/stylex';
import { AppDocument } from '@lcabrera/ui';
import {
  ScrollProgress,
  scrollProgressStyles,
} from '@lcabrera/ui/components/ScrollProgress';

<AppDocument customStylex={scrollProgressStyles.scope}>{children}</AppDocument>;

<ScrollProgress follows='element' />;

<article {...stylex.props(scrollProgressStyles.followed)}>…</article>;
```

Mark one element per scope. Two elements with the same timeline name under one
scope leave the line with no timeline, and it stays empty. Leaving out
`scrollProgressStyles.scope` fails the other way: a line outside the followed
element then finds no timeline and shows full at every scroll position. A line
inside the followed element needs no scope.

The line is CSS only, with no script and no fallback:

- It renders only under `prefers-reduced-motion: no-preference` and where
  `@supports ((animation-timeline: scroll()) and (animation-range: 0% 100%))`
  holds. These are `stickyHeaderConditions`, so it shows and hides under the
  same conditions as the sticky header's animations. Anywhere else it is
  `display: none`.
- A page that cannot scroll shows no line, in both modes.
- It sits at `zIndex.sticky` plus one, above the band of the sticky header
  recipe.
- It fills from the left, and from the right under `:dir(rtl)`. A build whose
  browser targets lack `:dir()` lowers that selector to a list of right-to-left
  `lang` values, so set a right-to-left `lang` on the page as well as
  `dir='rtl'`.

`scrollProgressVars` sets its colour and thickness. Both are unset to begin
with, and the line then falls back to `brandSecondary`, the fill
`BackToTopButton` uses, and 3px. Set them with `stylex.createTheme`, on the
line through `customStylex` or on any element above it:

```tsx
import * as stylex from '@stylexjs/stylex';
import { ScrollProgress } from '@lcabrera/ui';
import { scrollProgressVars } from '@lcabrera/ui/design-system/tokens/scrollProgress.stylex';

const lineTheme = stylex.createTheme(scrollProgressVars, {
  color: '#c2410c',
  thickness: '4px',
});

<ScrollProgress customStylex={lineTheme} />;
```

`customStylex` is applied last, so a style in it replaces the line's own value
for the same property. A value it sets for `scale`, `visibility` or an
`animation-*` property breaks the fill, so keep it to the line's look.

### A reading page: header, progress line and back-to-top button

A long page, such as an article, can use the sticky header, the progress line
and the back-to-top button together, on a page whose document scrolls. Each has
its own section in this README; this is one page with all of them.

Three of the recipes have a style for `<html>`. Pass them to `AppDocument` in
one array. They set different properties, so none replaces another, and you
leave out the ones you do not use:

```tsx
import { AppDocument } from '@lcabrera/ui';
import { scrollProgressStyles } from '@lcabrera/ui/components/ScrollProgress';
import { pageTransitionStyles as transition } from '@lcabrera/ui/design-system/tokens/pageTransition.stylex';
import { stickyHeaderStyles as header } from '@lcabrera/ui/design-system/tokens/stickyHeader.stylex';

export const Layout = ({ children }: LayoutProps) => (
  <AppDocument
    customStylex={[header.root, scrollProgressStyles.scope, transition.root]}
  >
    {children}
  </AppDocument>
);
```

The page itself:

```tsx
import { BackToTopButton, ScrollProgress } from '@lcabrera/ui';
import { scrollProgressStyles } from '@lcabrera/ui/components/ScrollProgress';
import { spacing } from '@lcabrera/ui/design-system/tokens/base.stylex';
import { accessibility } from '@lcabrera/ui/design-system/tokens/commons.stylex';
import { pageTransitionStyles as transition } from '@lcabrera/ui/design-system/tokens/pageTransition.stylex';
import { stickyHeaderStyles as header } from '@lcabrera/ui/design-system/tokens/stickyHeader.stylex';
import * as stylex from '@stylexjs/stylex';
import { Link } from 'react-router';

const styles = stylex.create({
  main: {
    marginInline: 'auto',
    paddingBlockEnd: `calc(${spacing.xxxl} + ${spacing.md})`,
    maxWidth: '40rem',
  },
});

export const StoryPage = ({ story }: StoryPageProps) => (
  <div {...stylex.props(header.container)}>
    <a
      href='#content'
      {...stylex.props(
        accessibility.visuallyHiddenUntilFocused,
        header.skipLink,
      )}
    >
      Skip to content
    </a>
    <ScrollProgress follows='element' />
    <header {...stylex.props(header.band, transition.still('site-header'))}>
      <div {...stylex.props(header.row)}>
        <p {...stylex.props(header.title)}>
          <Link
            id='site-title'
            to='/stories'
            viewTransition
            {...stylex.props(header.bandFocusable)}
          >
            Stories
          </Link>
        </p>
      </div>
    </header>
    <main id='content' {...stylex.props(styles.main)}>
      <article {...stylex.props(scrollProgressStyles.followed)}>
        <h1>{story.title}</h1>
        {story.body}
      </article>
      <section>{/* comments, related stories */}</section>
    </main>
    <BackToTopButton focusTargetId='site-title' label='Back to top' />
  </div>
);
```

- The line follows the article, so it is full when the article ends, with the
  comments still to come. For a page that is all article, write
  `<ScrollProgress />` and leave out both `scrollProgressStyles`.
- `header.root` pads the document's scroll, and the line counts from inside that
  padding. It starts to fill once the article's start is that far from the top
  of the window, just under the header, not at the top itself.
- `BackToTopButton` moves focus to the site's link in the header, which has
  `bandFocusable`, so focusing it does not scroll the page.
- The bottom padding on `<main>` is 80px, which keeps the last content clear of
  the button.
- `still` keeps the header from fading when a link with `viewTransition` changes
  the page. Give the header on every such page the same name.
- Under Reduce Motion the header keeps its full height and the line does not
  show. The button still works, and returns to the top at once.
- None of this follows `AppShell`, whose content scrolls inside the shell.

### A notice after a save

`SavedNotice` is a `role="status"` region, so a screen reader announces it
without the focus moving. It reads "Saved." from `savedNotice.message`. With an
`href` it adds a link, labelled from `savedNotice.link`, that opens in a new
tab and says so. Without an `href` there is no link. Override the translations,
or pass `message` and `linkLabel` for one notice. `actions` adds your own
controls after the link, and `tone` (default `success`) and `customStylex`
change how it looks:

```tsx
import { SavedNotice } from '@lcabrera/ui';

type SaveResultProps = {
  readonly onDismiss: () => void;
  readonly resultUrl: string;
};

const SaveResult = ({ onDismiss, resultUrl }: SaveResultProps) => (
  <SavedNotice href={resultUrl} onDismiss={onDismiss} shouldAutoDismiss />
);
```

It stays until you remove it. `shouldAutoDismiss` removes it after
`dismissAfterMs` (5000 by default) and then calls `onDismiss`, so your state can
follow. While focus or the pointer is inside the notice, the timer stops, so
nobody loses the link or an action they are reaching for. It counts the full
duration again once they leave. Give it a new `key` for each save to start the
timer again.

### A confirm dialog that submits a form

With `submit` set, the confirm button of `ConfirmDialog` is the form's submitter:
it is `type="submit"` and carries the `form`, `name` and `value` you pass.
`onConfirm` is the button's click handler, so it runs before the browser submits
the form. A field of that form that `onConfirm` clears or changes is submitted
with its new value. Leave the form's fields alone in `onConfirm`: read or change
the value in the route's action, or set the field before the dialog opens:

```tsx
import { useState } from 'react';
import { Form } from 'react-router';
import { ConfirmDialog } from '@lcabrera/ui/components/ConfirmDialog';

type DeleteRowProps = { readonly id: string };

const DeleteRow = ({ id }: DeleteRowProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Form method='post'>
      <input name='id' type='hidden' value={id} />
      <button
        onClick={() => {
          setIsOpen(true);
        }}
        type='button'
      >
        Delete
      </button>
      <ConfirmDialog
        isOpen={isOpen}
        onCancel={() => {
          setIsOpen(false);
        }}
        onConfirm={() => {
          setIsOpen(false);
        }}
        submit={{ name: 'intent', value: 'delete' }}
        title='Delete this row?'
      />
    </Form>
  );
};
```

Closing the dialog in `onConfirm` does not stop the submit. Keep the dialog
mounted until the submission has started.

Enter in a text box or on a tick box presses the form's first submit button, open
dialog or not. In a form with such a field, a `type="button"` trigger leaves the
confirm button as the only one, so Enter submits without asking. Use
`useConfirmedAction` there, with its `formProps`, described under "Actions that
ask first".

### Actions that ask first

`ConfirmationProvider` takes one setting for the whole application, and every
action below it follows that setting. An action has a kind: `everyday` for a
routine change that is easy to put right, `message` for one that sends something
to a person, or `always`. The setting switches the first two off. `always` cannot be switched off, and a kind the
setting leaves out asks:

```tsx
import { ConfirmationProvider } from '@lcabrera/ui/contexts/ConfirmationContext';

<ConfirmationProvider setting={{ everyday: false, message: true }}>
  <Outlet />
</ConfirmationProvider>;
```

Where the setting is stored is up to you, for example a root loader that reads
it. The setting decides about the question only: the server still checks what a
person may do.

**A button.** `useConfirmedAction` gives the props of the button and of its
`ConfirmDialog`. With `submit`, the button submits the form it is in, with the
same name and value whether it asked or not. `onConfirm` runs in the click that
goes ahead, in both cases. Enter in a field of the form asks too, when this is the
form's first submit button. Before the page hydrates, a button that would ask and
submit is disabled, so neither a press nor Enter sends the form unasked. A button
whose kind is switched off submits from the first paint. This one goes inside a form:

```tsx
import { Button } from '@lcabrera/ui/components/Button';
import { ConfirmDialog } from '@lcabrera/ui/components/ConfirmDialog';
import { useConfirmedAction } from '@lcabrera/ui/hooks';

const RemoveButton = () => {
  const { buttonProps, dialogProps } = useConfirmedAction({
    kind: ['everyday', 'message'],
    submit: { name: 'intent', value: 'remove' },
  });

  return (
    <>
      <Button {...buttonProps}>Remove</Button>
      <ConfirmDialog
        {...dialogProps}
        description='The members get a message.'
        title='Remove this event?'
      />
    </>
  );
};
```

An action with several kinds asks one question when any of them asks. Keep the
`ConfirmDialog` mounted, as here, so the focus goes back to the button when it
closes.

**A form that always asks.** Give the hook's `formProps` to your own form, and it
asks however it is sent: by this button, by another submit button, by Enter in a
field or by `requestSubmit()`. After a yes it goes with the button that sent it,
so that button's name and value are kept. `always` asks whatever the setting says:

```tsx
import { Form } from 'react-router';

const RemoveForm = () => {
  const { buttonProps, dialogProps, formProps, isReady } = useConfirmedAction({
    kind: 'always',
    submit: { name: 'intent', value: 'remove' },
  });

  return (
    <Form method='post' {...formProps}>
      <input aria-label='Reason' name='reason' />
      <Button {...buttonProps}>Remove</Button>
      <Button
        isDisabled={!isReady}
        name='intent'
        type='submit'
        value='removeAll'
      >
        Remove all
      </Button>
      <ConfirmDialog {...dialogProps} title='Remove it?' />
    </Form>
  );
};
```

`isReady` is `false` until the page has hydrated, unless the setting does not ask.
Disable the form's other submit buttons while it is, as here: before that, the
browser sends the form with no question.

**A `Form`.** `toConfirmation` gets the values of a submit that passed
validation. Return a question, or `undefined` to send the form at once:

```tsx
<Form<Values>
  fields={fields}
  mode='edit'
  toConfirmation={({ isPublic }) =>
    isPublic ? { kind: 'message', title: 'Publish this page?' } : undefined
  }
/>
```

`shouldConfirm({ kind, setting })` gives the same answer outside a component.

### A person's picture or initials

`Avatar` draws a round picture, and the initials of `name` when there is none:

```tsx
import { Avatar } from '@lcabrera/ui/components/Avatar';

<Avatar
  color='#2f855a'
  name='Robin Vos'
  sizes='40px'
  src='/people/robin-96.webp'
  srcSet='/people/robin-96.webp 96w, /people/robin-192.webp 192w'
/>;
```

- **Initials.** The first letter of the first and of the last word of `name`.
  They are drawn under the picture, so they show while it loads, and they stay
  when it fails, also when it failed before the page hydrated. A picture with
  transparent parts lets them through.
- **Colour.** With `color` as `#rgb` or `#rrggbb`, the initials are drawn on it
  in black or white, whichever has more contrast, which is never less than 4.5
  to 1. A picture gets a ring in that colour. A thin line of the theme's border
  colour keeps a very light or very dark colour apart from the page. Any other CSS colour draws only
  the ring, and the initials keep the theme's colours.
- **Size.** `sm`, `md` (the default), `lg` or `xl`. For another size, set
  `blockSize`, `inlineSize` and `fontSize` through `customStylex`.
- **Accessible name.** It is an image named `name`. Beside the written name,
  pass `isDecorative`, or a screen reader reads the name twice.

### Moving and zooming an image in its frame

`ImagePositioner` lets a reader choose which part of an image a frame shows.
`PositionedImage` draws that part anywhere else:

```tsx
import type { ImagePosition } from '@lcabrera/ui/components/ImagePositioner';

import { ImagePositioner } from '@lcabrera/ui/components/ImagePositioner';
import { PositionedImage } from '@lcabrera/ui/components/PositionedImage';
import { useState } from 'react';

const Cover = () => {
  const [position, setPosition] = useState<ImagePosition>({
    size: 1,
    x: 0.5,
    y: 0.5,
  });

  return (
    <>
      <ImagePositioner
        aspectRatio={16 / 9}
        label='Cover'
        name='cover'
        onChange={setPosition}
        src='/covers/1.webp'
        value={position}
      />
      <PositionedImage
        alt='The cover'
        aspectRatio={16 / 9}
        src='/covers/1.webp'
        value={position}
      />
    </>
  );
};
```

- **The value.** `x` and `y` are the centre of the part shown, from 0 to 1 of the
  image's width and height. `size` is how much of the largest part with the
  frame's proportions is shown: 1 is no zoom, 0.5 is a zoom of 2. So
  `{ size: 1, x: 0.5, y: 0.5 }` is right for any image and any frame.
- **Cutting the image** is the server's work. For an image of `W` by `H` pixels,
  upright, and a frame of `ratio`, the part is `width = min(W, H * ratio) * size`
  by `width / ratio`, around `x * W` and `y * H`. Keep it inside the image there
  too: the value comes from a browser.
- **`onChange`** is called when the reader does something, never on load, and
  its value keeps the frame filled. A `value` outside the image is drawn inside
  it and not reported.
- **Ways to move it.** Drag, touch, two fingers to zoom, the arrow keys, and a
  zoom slider. For a screen reader each direction is a slider that reads out
  both. A touch that starts on the frame moves the image and does not scroll the
  page, so leave room beside the frame on a phone.
- **Limits.** `minSize` sets the largest zoom, 1/3 (a zoom of 3) when left out.
  With 1 there is no zoom, for an image with no pixels to spare.
- **The button to centre again** goes to `initialValue`, or to the middle.
  While the image is there already, it is disabled and keeps the focus.
- **The shape.** `shape='arch'` rounds the two upper corners by half the frame's
  width, `'round'` draws a circle, or an ellipse when the frame is not square, and
  `'rectangle'` is the default. `isRound` is the same as `'round'`. The previews and
  the focus outline follow it. Give `PositionedImage` the same `shape`.
- **Previews.** `previewWidths={[120, 64]}` draws the result at those widths.
- **In a form,** render it in a `custom` field: give it `fieldId` as `id`,
  `describedBy` as `aria-describedby`, the field's own label as `label`, and
  `onChange` and `value`. `label` names the group: without it a screen reader
  reads the sliders and not which field they belong to. With `name`, a hidden
  input posts the value as JSON.
- **When the image fails,** a text says so, the controls are disabled and
  `onError` is called. A new `src` keeps `value`.
- **Texts** are the `imagePositioner` translations.

### A history of changes

`ActivityList` draws who changed what, when, and from which value to which. It
takes the entries as a prop and draws them in the order given. It has no router,
fetching or paging, so it fits in a tab and on a page of its own:

```tsx
import { ActivityList } from '@lcabrera/ui/components/ActivityList';
import type { ActivityListEntry } from '@lcabrera/ui/components/ActivityList';
import { StatusBadge } from '@lcabrera/ui/components/StatusBadge';
import { formatDate } from '@lcabrera/utils/formatters/format-date.util';

const entries: readonly ActivityListEntry[] = [
  {
    actor: 'Robin',
    at: '2027-01-02T10:00:00Z',
    badge: <StatusBadge label='Changed' tone='info' />,
    changes: [
      { id: 'city', label: 'City', newValue: 'Oslo', oldValue: 'Rome' },
      {
        id: 'apiKey',
        label: 'API key',
        note: 'Changed. The value is not shown.',
      },
    ],
    id: '42',
    summary: 'Edited the profile',
  },
];

const History = () => (
  <ActivityList
    aria-label='History'
    entries={entries}
    formatDateTime={(at) =>
      formatDate({
        locale: 'en-GB',
        preset: 'medium',
        timeStyle: 'short',
        timeZone: 'Europe/Amsterdam',
        value: at,
      })
    }
  />
);
```

- **Changes.** `oldValue` and `newValue` are drawn with an arrow between them. A
  side left out, `null` or an empty string is a dash, read as "Empty". `value`
  draws one value, for a record that was added or deleted. `note` is drawn in
  place of values, for a change whose values the reader may not see. Values
  arrive formatted, so turn a boolean into a text yourself.
- **Long lists.** More than six changes fold after the fifth, behind a button
  with the number of hidden ones. The hidden ones are in the HTML, so do not pass
  a value the reader may not see.
- **Dates.** `formatDateTime` must give the same text on the server and in the
  browser, so name a time zone and a locale in it.
- **Actions.** `action` takes a control of your own under the entry, such as a
  button that restores a version.
- **Texts.** They are the `activity` translations. `emptyText` replaces the text
  of an empty list for one list.

### A roles screen

`RolesScreen` edits the permission keys of one role: a row per resource, a
column per action and a tick box for each key in `permissions`. It is a `Form`
around a static `Table`, so it needs the router a `Form` needs. It saves
nothing itself: `onSave` gets the keys ticked (`addedKeys`), the keys cleared
(`removedKeys`) and every key the role holds after the edit (`grantedKeys`),
and your route action writes them:

```tsx
import { useFetcher } from 'react-router';
import { RolesScreen } from '@lcabrera/ui/components/RolesScreen';
import type { RolesScreenPermission } from '@lcabrera/ui/components/RolesScreen';

type RoleEditorProps = {
  readonly grantableKeys: readonly string[];
  readonly isSystemRole: boolean;
  readonly permissions: readonly RolesScreenPermission[];
  readonly roleKeys: readonly string[];
};

const RoleEditor = ({
  grantableKeys,
  isSystemRole,
  permissions,
  roleKeys,
}: RoleEditorProps) => {
  const fetcher = useFetcher();

  return (
    <RolesScreen
      actionLabels={{ create: 'Create', read: 'Read', void: 'Void' }}
      grantableKeys={grantableKeys}
      isSystemRole={isSystemRole}
      onSave={({ addedKeys, removedKeys }) => {
        fetcher.submit(
          { addedKeys: [...addedKeys], removedKeys: [...removedKeys] },
          { encType: 'application/json', method: 'post' },
        );
      }}
      permissions={permissions}
      resourceLabels={{ invoices: 'Invoices' }}
      roleKeys={roleKeys}
    />
  );
};
```

- **Labels.** `resourceLabels` and `actionLabels` label the rows and the
  columns, by name; a name left out is shown as it is spelled. A tick box is
  named from its column and row labels by the `rolesScreen.permission`
  translation ("Read Invoices"), and `permissionLabels` gives a key a name of its
  own. Pass them from your translations, so a second language changes no
  permission. The other texts are the `rolesScreen` translations, and `labels`
  replaces any of them for one screen.
- **Keys that cannot change.** A permission marked `isRetired` is ticked as the
  role holds it, disabled, and stays in `grantedKeys`. With `grantableKeys`, a
  key outside it is disabled too. Each shows its reason under the box, read as
  the box's description. Disabling a key here does not stop a request that
  grants it: your action still has to refuse it.
- **A missing action.** A resource with no key for an action leaves that cell
  empty, with no tick box, so a screen reader reads it as an empty cell of its
  row.
- **The system role.** `isSystemRole` ticks and disables every box, shows the
  `systemRole` note under the grid and has no Save.
- **Save.** It stays disabled until the ticks differ from `roleKeys`. The ticks
  start from `roleKeys` when the screen mounts, so give it a `key` per role.
  After a save, the `roleKeys` your loader returns disables it again.
- **Keyboard.** Tab moves through the enabled boxes row by row, and Space ticks
  the focused one.

Every action column fits its label. `customStylex` is applied last to the
`<table>`.

### A side panel that closes on a click outside it

A dialog `SidePanel` closes on Escape and on its close button. Set
`isLightDismiss` and it also closes on a press outside it, on the backdrop or,
without an overlay, on the page beside it. It closes through `onClose`, the same
callback Escape calls:

```tsx
import { useState } from 'react';
import {
  SidePanel,
  SidePanelBody,
  SidePanelHeader,
  SidePanelTitle,
} from '@lcabrera/ui/components/SidePanel';

const Details = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => {
          setIsOpen(true);
        }}
        type='button'
      >
        Details
      </button>
      <SidePanel
        aria-labelledby='details-title'
        isLightDismiss
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
        }}
      >
        <SidePanelHeader>
          <SidePanelTitle id='details-title'>Details</SidePanelTitle>
        </SidePanelHeader>
        <SidePanelBody>…</SidePanelBody>
      </SidePanel>
    </>
  );
};
```

The panel renders `closedby="any"`, and in a browser without `closedby`, such
as Safari, it listens for the press itself. Both the press and the release have
to land outside the panel, so selecting text inside it and letting go over the
backdrop leaves it open. The option is off by default, and a pinned panel
ignores it.

### A long side panel and the keyboard

While the content of `SidePanelBody` is taller than its room, the body is a tab
stop, so Page Down, the arrow keys, Home and End scroll it. It has the role
`group` and the panel's name, so give the panel an `aria-labelledby` or an
`aria-label`. A body that fits adds no tab stop.

### A side panel title at another heading level

`SidePanelTitle` renders an `h2`. Pass `level`, from 1 to 6, for another
heading level. The styling is the same at every level, and the `id` still names
the dialog through `aria-labelledby`:

```tsx
<SidePanelHeader>
  <SidePanelTitle id='details-title' level={1}>
    Details
  </SidePanelTitle>
</SidePanelHeader>
```

`level` takes the same values as `Title`'s `level`.

### A side panel title in your own heading type

`SidePanelTitle` takes `customStylex`, applied after its own styles, so a font
family, size or weight set there replaces the title's own on the heading
itself, with no extra element inside it:

```tsx
import * as stylex from '@stylexjs/stylex';
import { SidePanelTitle } from '@lcabrera/ui/components/SidePanel';

const styles = stylex.create({
  heading: {
    fontFamily: 'Georgia, serif',
    fontSize: '1.75rem',
    fontWeight: 400,
  },
});

const DetailsTitle = () => (
  <SidePanelTitle customStylex={styles.heading} id='details-title'>
    Details
  </SidePanelTitle>
);
```

Without it, the title renders as before.

### A preview of an unsaved form

`FormPreview` shows the real page with the form's unsaved values, before anything
is saved. It posts the values into a named `iframe`, and the page's route reads
them as an override of its own data. Two pieces work together: the dialog from
`@lcabrera/ui`, and a middleware from `@lcabrera/ui/server` for the preview
route.

Open the dialog with the form's `FormData`, and close it by setting it back to
`undefined`. Render it outside the form, because the dialog holds a form of its
own and forms do not nest:

```tsx
import { FormPreview } from '@lcabrera/ui';
import { useState } from 'react';
import { Form } from 'react-router';

type ArticleEditorProps = {
  readonly validate: (formData: FormData) => readonly string[];
};

const PAGES = [
  { label: 'Article', value: 'article' },
  { label: 'Front page', value: 'front' },
] as const;

const LANGUAGES = [
  { label: 'English', value: 'en' },
  { label: 'Dutch', value: 'nl' },
] as const;

const SCREENS = [
  { label: 'Phone', value: 'phone', width: 390 },
  { label: 'Desktop', value: 'desktop', width: 1280 },
] as const;

const SAVE_CHOICES = [
  { label: 'Save as draft', overrides: { status: 'draft' } },
  { label: 'Publish', overrides: { status: 'published' } },
] as const;

const ArticleEditor = ({ validate }: ArticleEditorProps) => {
  const [formData, setFormData] = useState<FormData>();

  return (
    <>
      <Form id='article' method='post'>
        <input aria-label='Title' name='title' />
        <button
          onClick={(event) =>
            setFormData(new FormData(event.currentTarget.form ?? undefined))
          }
          type='button'
        >
          Preview
        </button>
      </Form>
      <FormPreview
        errors={formData === undefined ? [] : validate(formData)}
        formData={formData}
        getPath={({ language, page }) => `/${language}/preview/${page}`}
        languages={LANGUAGES}
        onClose={() => setFormData(undefined)}
        pages={PAGES}
        saveChoices={SAVE_CHOICES}
        screens={SCREENS}
      />
    </>
  );
};
```

What the dialog does:

- It posts every text entry of the form, plus the chosen page under
  `preview-page` and the chosen language under `preview-language`, to
  `getPath({ language, page })`, into a frame named `form-preview`. It posts
  again when the page or the language changes. `pageFieldName`,
  `languageFieldName` and `frameName` rename them. A file entry is not posted,
  because a hidden field cannot carry a file.
- Each toggle shows only when it has two or more options. `languages` and
  `screens` are optional. Without a language, `language` is `undefined` and no
  language field is posted. Without screens, the frame takes the dialog's width.
  A screen's `width` sets the frame's width, and the page is scaled down when
  the dialog is narrower than that.
- While `errors` has any entry, the dialog lists them in a warning `InfoBox`
  instead of the frame, posts nothing, and offers only keep editing.
  `renderErrors` replaces the box. Pass the form's `ref` as `formRef`, and after
  the dialog closes with errors the form shows its own errors, opens the tab of the
  first one and focuses it. It needs the `Form` of this package. An error that
  only your `validate` knows does not reach a field.
- The footer has the save choices and then a keep-editing action, which calls
  `onClose`, as outlined buttons of one width aligned to the end, or stacked at
  the full width of a narrow dialog. Each choice submits the values with its `overrides` set on top,
  through the router, to `action` or the current route. The last choice is the
  primary button and is drawn first, where a `Form` has its own. Without `saveChoices` there is one, labelled "Save". The save
  choices are disabled while the router navigates. The dialog stays open after
  a save until you close it, unless `shouldCloseOnSave` is on. It is off by default.
- The texts come from the `formPreview` translations. Override them for the
  whole app, or pass `labels` for one dialog. `customStylex` styles the dialog.

**The preview route** answers at the path `getPath` builds. Add
`formPreviewMiddleware` to it. On a POST, the middleware puts the posted
`FormData` on `formPreviewContext` and leaves the request body readable. On any
other method the context holds `undefined`. Every response of the route gets
`X-Robots-Tag: noindex`, so a search engine does not index a preview.

```ts
// app/routes/article-preview.tsx
import type { LoaderFunctionArgs } from 'react-router';

import { formPreviewContext, formPreviewMiddleware } from '@lcabrera/ui/server';

import { requireEditor } from '~/auth/requireEditor.middleware';
import { findArticle, parseArticleForm } from '~/articles/articles.server';

export const middleware = [requireEditor, formPreviewMiddleware];

export const loader = async ({ context, params }: LoaderFunctionArgs) => {
  const article = await findArticle(params.id);
  const unsaved = context.get(formPreviewContext);

  return unsaved === undefined
    ? article
    : { ...article, ...parseArticleForm(unsaved) };
};

export const action = () => ({});
```

The route needs an `action` so that it accepts the POST, but the action has
nothing to do. On a document POST, React Router runs the action and then the
loaders in the same request, so the loader sees the override.

Two things are yours to add:

- **Authorisation.** The middleware checks nobody. A preview route renders
  whatever is posted to it, so put your own guard before
  `formPreviewMiddleware`, as `requireEditor` is above, and let only an editor
  through.
- **Framing.** The page loads inside a frame on your own origin, so the
  preview route's `Content-Security-Policy` must allow `frame-ancestors 'self'`.
  The policy `createSecurityHeadersMiddleware` sends already does, together with
  `frame-src 'self'`, `form-action 'self'` and `X-Frame-Options: SAMEORIGIN`. If
  you replace `frame-ancestors`, keep `'self'` in it. If you set
  `X-Frame-Options: DENY`, the preview stays blank.

### A day or a week of time slots

`Agenda` draws a grid of time slots with one column per resource. `view='day'`
shows `date`; `view='week'` shows the seven days of the week `date` falls in,
starting on `weekStartsOn` (Monday unless you set it). In a week, each day's
resources sit side by side under that day's header.

```tsx
import { Agenda } from '@lcabrera/ui/components/Agenda';
import { Button } from '@lcabrera/ui/components/Button';
import { CheckIcon } from '@lcabrera/ui/components/Icons';

<Agenda
  date='2026-12-07'
  events={[
    {
      end: '2026-12-07T10:30:00+01:00',
      id: 'b1',
      kind: 'booking',
      label: 'Cut and colour',
      marks: [
        { icon: <CheckIcon />, key: 'confirmed', label: 'Confirmed' },
        { key: 'first', label: 'First visit' },
      ],
      resourceId: 'ana',
      start: '2026-12-07T09:00:00+01:00',
      tone: 'success',
    },
    {
      end: '2026-12-07T14:00:00+01:00',
      id: 'off1',
      kind: 'timeOff',
      label: 'Lunch',
      resourceId: 'ben',
      start: '2026-12-07T13:00:00+01:00',
    },
  ]}
  getDateHref={(date) => `/agenda/${date}`}
  getSlotHref={({ date, resource, time }) =>
    `/book?date=${date}&time=${time}&resource=${resource.id}`
  }
  label='Bookings'
  onSelectEvent={(event) => openBooking(event.id)}
  openRanges={[
    {
      end: '2026-12-07T18:00:00+01:00',
      resourceId: 'ana',
      start: '2026-12-07T09:00:00+01:00',
    },
  ]}
  renderEventDetails={(event, { close }) => (
    <>
      <p>{event.label}</p>
      <Button onClick={close}>Close</Button>
    </>
  )}
  resources={[
    { color: '#2f855a', id: 'ana', label: 'Ana' },
    { id: 'ben', label: 'Ben' },
  ]}
  timeZone='Europe/Amsterdam'
  today='2026-12-07'
  view='day'
/>;
```

- **Time zone.** Every day and time is drawn in `timeZone`, an IANA name, and
  `date` and `today` are `YYYY-MM-DD` dates in it. An event's `start` and `end`
  are instants: a `Date`, or an ISO 8601 string with an offset. Rows are wall
  clock rows, so an event at 10:00 sits in the 10:00 row on the day the clocks
  change as well. On that day, a slot in the hour the clocks skip is closed, and
  a slot in the hour they repeat is its first occurrence: its `start` is the
  first time the clocks show it, and its `end` is `slotMinutes` later. A slot
  the clocks change in the middle of is closed as well.
- **Hours.** `startHour` and `endHour` fix the hours the grid covers. Left
  unset, the grid starts at the hour of the earliest open or booked minute and
  ends at the hour after the latest one, and falls back to 8 and 18 when there
  is neither. `slotMinutes` divides an hour and defaults to 15.
- **Free, busy and closed.** A slot is free when it is open and no event of its
  resource is drawn in its row or overlaps the time from its `start` to its
  `end`. With no `openRanges`, every slot is open; with them, only the slots
  whose `start` to `end` lies inside one of a resource's ranges are, and the
  rest are drawn closed and cannot be selected.
- **Selecting.** A free slot is a link when `getSlotHref` is given, which works
  before the JavaScript loads, and otherwise a button that calls `onSelectSlot`
  with the resource, the `YYYY-MM-DD` date, the `HH:mm` time and the start and
  end. Every event is a button that calls `onSelectEvent`. With neither, the
  grid is a plain table with no tab stop, unless a header is cut.
- **Keyboard.** The grid has one tab stop, on the free slots, the events and
  the day and resource headers, and it starts on the first free slot or event.
  Up and Down move to the previous or next one in the column, Left and Right to
  the one nearest the same time in the nearest column that has one, Home and
  End to the first and last column, Ctrl+Home and Ctrl+End to the first and
  last in the grid, and Page Up and Page Down several at a time. Up from a
  column's first slot or event moves to its resource header and then to its
  day header. Down moves back: from a day header to the resource header of the
  column last focused, or the nearest one under that day, and from a resource
  header to its column's first slot or event. Left and Right move along a
  header row. A header is not a button, so Enter and Space do nothing on it. A
  key that has nowhere to go is left to the browser, so the page still scrolls.
- **Long labels.** A block's label takes as many lines as fit above its times,
  and ends in an ellipsis when it needs more. A short block keeps it on one
  line. The full label, the marks, the resource and the times are its accessible
  name, and a tooltip shows the label, the marks and the times on hover and on
  focus.
- **Events that belong together.** Give events the same `groupId` when they are
  parts of one thing, such as a visit with two professionals that has a block in
  each one's column. While one of them is hovered or focused, all of them get a
  ring. Each one's accessible name and tooltip end with its place among them,
  "part 1 of 2", counted over `events` by start time. An event alone in its
  group is drawn and named like any other. An app in another language sets the
  `part` text of the `agenda` translations.
- **Marks.** An event's `marks` are drawn after its label, level with its first line. A
  mark with an `icon` is drawn as that icon, with its `label` as the icon's
  accessible name; a mark without one is drawn as its `label`. Each `key` is
  unique within the event. The labels follow the event's label in the block's
  accessible name and in its tooltip, so a block too short to draw its marks
  still exposes them.
- **Details.** `renderEventDetails` makes selecting a block, by a click or by
  Enter, open a popover anchored to that block holding what it returns, and
  `onSelectEvent` is still called. Its second argument holds `close`, which
  closes the popover and gives focus back to the block, so the content can hold
  a close button; a function that takes only the event works too. The popover
  is a non-modal dialog named by the block. Focus moves into it when it opens.
  Escape, wherever focus is on the page, or a click outside closes it and gives
  focus back to the block. A click on another control keeps the focus there: a
  link, a button, a field, an editable element or anything in the tab order.
  Escape pressed inside a dialog opened from the content, or already handled
  with `preventDefault()`, is left alone. Selecting another block moves the
  popover to it. Clicking the block whose popover is open closes it and opens
  it again. The block's own tooltip stays hidden while its popover is open.
  Without `renderEventDetails` there is no popover, and an event for which it
  returns `null`, `undefined` or `false` has none either: selecting that event
  calls `onSelectEvent`, closes a popover open for another event and leaves
  focus on the block. An element that renders nothing still opens a popover.
  The function runs on each render while its event is selected, and never for an
  event nobody selected. The popover sits
  beside the block through CSS anchor positioning, before it or below it when
  there is no room there, and in the middle of the viewport, over the block,
  when there is none anywhere. It
  stays inside the viewport, and a popover taller than the viewport scrolls
  inside itself. In Firefox a popover whose block scrolls out of view leaves the
  viewport with it. It stays open while the grid draws a block for its event on the
  same day and resource. New `events` that keep the event's `id` there show the
  event as it is now, beside its block even when its times moved, and a `date`,
  `view` or `events` that no longer draw the block close it.
- **Avatars.** A resource with an `avatar` gets an `Avatar` in its headers, drawn
  from its `label` and `color` in place of the colour marker. Pass `src`,
  `srcSet` and `sizes` for a picture, or `{}` for the initials. When the label says
  more than the name, `name` gives the initials their own. The label stays as
  text, and the avatar is hidden from assistive technology.
- **Long headers.** A day or resource header too long for its column is cut
  with an ellipsis, and then shows its whole text in a tooltip on hover and
  while it has focus. The tooltip repeats the header's name, so it is hidden
  from assistive technology. A header that fits has no tooltip. In a grid where
  nothing can be selected, the headers can take focus only while one is cut,
  and the grid then has one tab stop, on the first cut header.
- **The date controls.** `getDateHref` draws previous, next and today links
  above the grid, and `onNavigate` makes them buttons that call it with the
  date to show; give either. The today control appears only when `today` is
  given. The title between them is announced when it changes.
- **Text.** The day and time formats come from `useLocale`, and every other
  word from the `agenda` section of the translations, so a translation that
  sets that section changes the closed, time off, control and name texts. The
  `event` and `timeOff` texts receive the mark labels as `marks`, and a
  translation that leaves them out drops the marks from the block's name.

#### Your own sizes and colours

`agendaVars` sizes and colours the grid. Every variable is unset to begin with,
and the agenda draws its own value for any a theme leaves out:

| Variable            | Sets                                       | Unset                              |
| ------------------- | ------------------------------------------ | ---------------------------------- |
| `slotHeight`        | The height of one slot row                 | `spacing.lg`                       |
| `timeColumnWidth`   | The width of the time column               | `4.5rem`                           |
| `columnMinWidth`    | The narrowest a resource column gets       | `7rem`                             |
| `eventRadius`       | The corner radius of an event              | `borderRadius.sm`                  |
| `lineColor`         | The line between slots                     | `borderSecondary` at 50%           |
| `hourLineColor`     | The line at the start of each hour and day | `borderSecondary`                  |
| `headerBackground`  | The background of the headers              | `backgroundSecondary`              |
| `openBackground`    | The background of an open slot             | `backgroundPrimary`                |
| `closedBackground`  | The background of a closed slot            | `backgroundTertiary`, with a hatch |
| `todayBackground`   | The background of today's slots            | `brandPrimaryBackground` at 40%    |
| `timeOffBackground` | The background of a time off block         | `backgroundSecondary`              |

```tsx
import * as stylex from '@stylexjs/stylex';
import { agendaVars } from '@lcabrera/ui/components/Agenda/Agenda.vars.stylex';

const agendaTheme = stylex.createTheme(agendaVars, {
  columnMinWidth: '9rem',
  slotHeight: '2rem',
});

<Agenda customStylex={agendaTheme} {...props} />;
```

`customStylex` is merged last, after the agenda's own styles. It takes the
theme on its own, as above, or in a list with styles:
`customStylex={[styles.agenda, agendaTheme]}`.

### A picture of its own on a not-found page

`RouteErrorBoundary` shows a broken data connection for every error. When the
error is a 404 response, such as one a loader throws with
`data(null, { status: 404 })`, `notFoundIllustration` takes the place of that
picture, and `null` shows none. Every other error keeps the broken connection,
including a thrown `Error` and a response with any other status. Without
`notFoundIllustration`, a 404 shows the broken connection too.

```tsx
import { RouteErrorBoundary } from '@lcabrera/ui';

import type { Route } from './+types/not-found';

import { MissingPage } from './MissingPage';

export const ErrorBoundary = ({ error }: Route.ErrorBoundaryProps) => (
  <RouteErrorBoundary
    defaultMessage='This page does not exist.'
    error={error}
    notFoundIllustration={<MissingPage />}
  />
);
```

Each route exports its own boundary. To show the same picture on every route,
wrap `RouteErrorBoundary` in one component of your own and export that.

### Virtualization on its own

The table's virtualization is available as a hook if that is the only part you
want. It measures the container itself and re-measures on resize, so you supply
the item height and total count and render the window it hands back.

```tsx
import { useVirtualization } from '@lcabrera/ui/hooks';

const { bottomSpacerHeight, endIndex, offsetY, startIndex, totalHeight } =
  useVirtualization({
    containerRef,
    itemHeight: 36,
    overscan: 8,
    totalItems: rows.length,
  });
```

## How it is built

Four decisions explain most of the code, and they are worth knowing before you
extend anything:

- **Split contexts + external stores, not prop drilling.** Table state lives in
  `useSyncExternalStore`-backed stores split by concern, and components subscribe
  through selectors. A cell that depends on one column's width re-renders when
  that width changes — not when any table state changes.
- **No memoization by hand.** There is almost no `useMemo` or `memo()` here by
  design. Performance comes from the subscription granularity above, from row
  virtualization, and from streaming. The React Compiler can add memoization,
  but it skips an installed package unless
  [your build turns it on](#the-react-compiler-is-off-for-this-package-unless-you-turn-it-on).
- **StyleX only.** No CSS modules, no styled-components, no inline styles, no
  Tailwind. Styles are colocated in `*.stylex.ts` files and composed in a fixed
  order so overrides are predictable.
- **Client-safe by construction.** A publish gate fails the build if anything in
  this package's dependency closure reaches for `node:*`. That is why the HTTP
  helpers live in `@lcabrera/api` and the Postgres code in `@lcabrera/server`,
  rather than all three sharing one package.

The install carries the source and this page. Everything else — the per-system
write-ups of wiring that is not visible from one file (Table, Form,
VirtualSelect), the conventions shared across them, and the catalogue of every
artifact — stays in the repository and is linked below.

## Links

- [Repository](https://github.com/luciocabrera/lcabrera-stack) ·
  [this package's source](https://github.com/luciocabrera/lcabrera-stack/tree/main/packages/ui)
- [Changelog](https://github.com/luciocabrera/lcabrera-stack/blob/main/packages/ui/CHANGELOG.md)
- [Component patterns](https://github.com/luciocabrera/lcabrera-stack/blob/main/packages/ui/src/PATTERNS.md)
  · [Artifact inventory](https://github.com/luciocabrera/lcabrera-stack/blob/main/packages/ui/src/INVENTORY.md)
- Companion packages: [`@lcabrera/utils`](https://www.npmjs.com/package/@lcabrera/utils)
  (pure helpers), [`@lcabrera/api`](https://www.npmjs.com/package/@lcabrera/api)
  (browser HTTP), [`@lcabrera/server`](https://www.npmjs.com/package/@lcabrera/server)
  (Node + Postgres)

MIT © Lucio Cabrera
