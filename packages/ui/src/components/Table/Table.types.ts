import type { OlapGroupPeriod } from '@lcabrera/api/olap/olap.types';
import type {
  CurrencyFormatOptions,
  DateFormatOptions,
  NumberFormatOptions,
} from '@lcabrera/utils/formatters/formatters.types';
import type { StyleXStyles } from '@stylexjs/stylex';
import type { ComponentPropsWithRef, ReactNode } from 'react';

import type { ColumnAxisEmittedAggregate } from '#ui/components/Table/utils/columnAxisEmitted.types';
import type { TitleLevel } from '#ui/components/Title/Title.types';
import type { ColumnFilter } from '#ui/types/filterOperators.types';
import type { Pagination, Sorting } from '#ui/types/ui.types';

export type AggregateColumnKey = `${string}:${TableAggregateFn}`;

export type ColumnFiltersState<TData = Record<string, unknown>> = Record<
  DataKey<TData>,
  ColumnFilter
>;

export type ColumnOrderState<TData = Record<string, unknown>> =
  readonly DataKey<TData>[];

export type ColumnPinningState<TData = Record<string, unknown>> = {
  readonly left: readonly DataKey<TData>[];
  readonly right: readonly DataKey<TData>[];
};

export type ColumnSizingState<TData = Record<string, unknown>> = Record<
  DataKey<TData>,
  number
>;

export type ColumnVisibilityState<TData = Record<string, unknown>> = Set<
  DataKey<TData>
>;

export type DataKey<TData> =
  | 'actions'
  | AggregateColumnKey
  | (keyof TData & string);

export type DistinctFilterOptionsDescriptor = {
  readonly kind: 'distinct';
  readonly params: {
    readonly columnName: string;
    readonly schemaName?: string;
    readonly tableName: string;
  };
  readonly transport: FilterOptionsTransport;
};

export type FilterData = {
  readonly data: string[];
  readonly error: TableResponseError | undefined;
  readonly hasMore: boolean;
  readonly isLoading: boolean;
  readonly isLoadingMore: boolean;
  readonly totalLoadedRows: number;
  readonly totalRows: number;
};

export type FilterOptionsDescriptor =
  | DistinctFilterOptionsDescriptor
  | StaticFilterOptionsDescriptor;

export type FilterOptionsResponse = {
  readonly hasMore: boolean;
  readonly values: string[];
};

export type FilterOptionsTransport = 'bff' | 'loader';

export type FiltersDataState<TData = Record<string, unknown>> = Record<
  DataKey<TData>,
  FilterData
>;

export type NormalizedColumnsState<TData = Record<string, unknown>> = Record<
  DataKey<TData>,
  TableColumn<TData> & {
    readonly sortDirection?: 'asc' | 'desc';
    readonly sortIndex?: number;
  }
>;

export type PinnedColumnInfo = {
  readonly isFirstPinnedRight: boolean;
  readonly isLastPinnedLeft: boolean;
  readonly offset: number;
  readonly side: 'left' | 'right';
};

export type PinnedColumnOffsetsState<TData = Record<string, unknown>> = Partial<
  Record<DataKey<TData>, PinnedColumnInfo>
>;

export type PinnedColumnPartitionState<TData = Record<string, unknown>> = {
  readonly centerCols: readonly TableColumn<TData>[];
  readonly leftPinnedCols: readonly TableColumn<TData>[];
  readonly rightPinnedCols: readonly TableColumn<TData>[];
};

export type SortingState<TData = Record<string, unknown>> = Sorting<TData>[];

export type StandardSchemaV1<TOutput = unknown> = {
  readonly '~standard': {
    readonly validate: (
      value: unknown,
    ) =>
      | Promise<StandardSchemaV1Result<TOutput>>
      | StandardSchemaV1Result<TOutput>;
    readonly vendor: string;
    readonly version: 1;
  };
};

export type StandardSchemaV1Issue = {
  readonly message: string;
};

export type StandardSchemaV1Result<TOutput> =
  | { readonly issues: readonly StandardSchemaV1Issue[] }
  | { readonly issues?: undefined; readonly value: TOutput };

export type StaticFilterOptionsDescriptor = {
  readonly kind: 'static';
  /** The text the filter shows for a value, keyed by that value. A value with no entry shows as itself. Each label must be unique. */
  readonly labels?: Readonly<Record<string, string>>;
  readonly values: readonly string[];
};

export type StorageType = 'cookie' | 'localStorage';

/** `'hidden-in-bar'` names the filters `quickFilters` has no control for, `'all'` every filter, `'none'` only the number of rows. */
export type TableActiveFilterChips = 'all' | 'hidden-in-bar' | 'none';

export type TableAggregateFn =
  | 'avg'
  | 'boolAnd'
  | 'boolOr'
  | 'count'
  | 'countDistinct'
  | 'max'
  | 'min'
  | 'sum';

export type TableCapabilityState = {
  readonly additionalMetadata?: Readonly<
    Record<string, null | TableMetadataValue | undefined>
  >;
  readonly crud?: TableCrudConfig;
  readonly deleteActionPath?: string;
  readonly enablePrefetch: boolean;
  readonly groupDetailsPath?: string;
  readonly groupingCapabilities?: Readonly<
    Record<string, TableColumnGroupingCapability>
  >;
  readonly hasDefaultFilters?: boolean;
  readonly hasDefaultGrouping?: boolean;
  readonly hasDefaultSorting?: boolean;
  /** The rows are in the starting order, a route's `defaultSorting` or a `Table`'s `initialSorting`: the reader has not sorted them yet. */
  readonly isDefaultSortingActive?: boolean;
  readonly isGroupingEnabled?: boolean;
  /** Locks keys, mode and per-key granularity — not aggregates. */
  readonly isGroupingLocked?: boolean;
  readonly isKeysetEnabled?: boolean;
  readonly isServerFilterEnabled?: boolean;
  readonly isUrlStateNested?: boolean;
  readonly locale?: string;
  readonly lockedFilters?: TableLockedFilters;
  /** Endpoint that answers a next-page query; used when the route view is given no `fetchPage`. */
  readonly pagePath?: string;
  readonly schemaName?: string;
  /** The order the route's `defaultSorting` opens the table in. */
  readonly startingSorting?: SortingState<Record<string, unknown>>;
  readonly tableName?: string;
  readonly title?: TableTitle;
};

export type TableCardColumnField<TData> = TableCardFieldPlacing & {
  /** What the card shows in place of the column's own cell; resolved like a column's `cell`. */
  readonly cell?: TableCellCall;
  readonly columnKey: DataKey<TData>;
  readonly id?: undefined;
  /** Unset, it is the label of the column. */
  readonly label?: string;
  /** What the card shows in place of the column's own cell. */
  readonly render?: (row: TData) => ReactNode;
};

export type TableCardField<TData> =
  | TableCardColumnField<TData>
  | TableCardOwnField<TData>;

export type TableCardFieldPlace = Exclude<TableColumnCompact, 'hidden'>;

export type TableCardOwnField<TData> = TableCardFieldPlacing &
  (
    | {
        /** Plain data like a column's `cell`; the renderer gets the row and an empty `value`. */
        readonly cell: TableCellCall;
        readonly render?: undefined;
      }
    | {
        readonly cell?: undefined;
        readonly render: (row: TData) => ReactNode;
      }
  ) & {
    readonly columnKey?: undefined;
    /** Names the field among those of the card. */
    readonly id: string;
    readonly label: string;
  };

export type TableCellCall = {
  readonly kind: string;
  readonly params?: Readonly<Record<string, unknown>>;
};

export type TableCellPalette = Readonly<Record<string, TableCellPaletteEntry>>;

export type TableCellPaletteEntry = {
  readonly dark: TableCellToneColors;
  readonly light: TableCellToneColors;
};

export type TableCellRenderArgs<TParams> = {
  /** The cell's `dataType` default rendering of `value`. */
  readonly formatted: ReactNode;
  /** The locale the table writes its cells in. */
  readonly locale: string;
  readonly params: TParams;
  readonly row: unknown;
  /** Resolves a tone name for the active theme; an unknown name answers `neutral`. Under the `system` theme a palette colour is a `light-dark()` value. */
  readonly tone: (name: string) => TableCellToneColors;
  readonly value: unknown;
};

export type TableCellRenderer<TParams = unknown> = {
  readonly kind: string;
  readonly params: StandardSchemaV1<TParams>;
  readonly render: TableCellRenderFunction<TParams>;
  /** The text `render` shows for a value, used where only a string fits: a group key's tooltip and screen-reader copy. Unset or blank falls back to the text inside `render`'s output. */
  readonly toText?: TableCellToTextFunction<TParams>;
};

export type TableCellToneColors = {
  readonly background: string;
  readonly text: string;
};

export type TableCellToTextArgs<TParams> = Omit<
  TableCellRenderArgs<TParams>,
  'tone'
>;

export type TableChromeState = {
  /** Namespaces persisted keys so apps sharing a `persistenceKey` do not clash. */
  readonly appId?: string;
  readonly columnSelectedKey?: string;
  readonly columnSettingsSelectedTab: string;
  readonly defaultGroupFold?: TableGroupFold;
  /** Unset falls back to the `Table`'s `density` prop, then to the global default, then to `compact`. */
  readonly density?: TableDensity;
  readonly drawersSyncNonce?: number;
  /** Unset falls back to the `Table`'s `hasColumnLines` prop, then to on. */
  readonly hasColumnLines?: boolean;
  /** Unset is on; `false` leaves out a subtotal with one group under it, which repeats that group's figures. The grand total always stays. */
  readonly hasSingleRowSubtotals?: boolean;
  /** Unset falls back to the `Table`'s `headerDensity` prop, then to the global default, then to the density. */
  readonly headerDensity?: TableDensity;
  readonly initialPageSize: number;
  readonly isBordered: boolean;
  readonly isColumnLayoutTransient?: boolean;
  readonly isColumnSettingsOpen: boolean;
  readonly isColumnSettingsPinned: boolean;
  /** Off by default — the table is square. */
  readonly isRounded: boolean;
  /** Unset falls back to the `Table`'s `isStriped` prop, then to on. */
  readonly isStriped?: boolean;
  readonly isTableSettingsOpen: boolean;
  readonly isTableSettingsPinned: boolean;
  readonly loadMorePageSize: number;
  /** `'column'` heads a sum or count with the label of its column alone, in one header row, while every measured column has one measure; unset is `'function'`, the function under the column's label. */
  readonly measureHeadings?: TableMeasureHeadings;
  readonly overscan: number;
  readonly persistenceKey: string;
  /** Set only by the table, in px and never saved: the widest a pinned settings panel may be beside its rows, `0` where it does not fit and unset until measured. */
  readonly pinnedPanelRoom?: number;
  readonly placeholderRowCount: number;
  readonly preferredGroupingMode?: TableGroupingMode;
  /** Unset takes the density's row height; a number set here wins over it. */
  readonly rowHeight?: number;
  /** Width the settings drawers open at, clamped to the panel's own band. */
  readonly settingsPanelWidth?: number;
  /** The reader's tab order, applied to both settings drawers. */
  readonly settingsTabOrder?: readonly string[];
  readonly tableSettingsExpandedFilters: readonly string[];
  readonly tableSettingsSelectedTab: string;
  readonly threshold: number;
  /** Unset falls back to the `Table`'s `titleDensity` prop, then to the global default, then to the density. */
  readonly titleDensity?: TableDensity;
  readonly wasTableSettingsOpenBeforeColumnSettings?: boolean;
};

export type TableColumn<TData> = {
  /** Unset aligns as the `dataType` gives. */
  readonly align?: TableColumnAlign;
  /** Set only on a derived measure read under a date of the column axis. */
  readonly axisDate?: Date;
  /** `format.date` of the column the axis is read from; set only beside `axisDate`. */
  readonly axisDateFormat?: DateFormatOptions;
  /** Plain data like `filterOptionsDescriptor`; resolved against the renderers registered on the client. */
  readonly cell?: TableCellCall;
  /** The column's place in a card of `compactLayout='cards'`: `'title'` heads it, any further `'title'` sits at the end of the same row, on a column with `renderLines` it heads each line instead, `'field'` shows the label beside the value, `'full'` gives the value the card's whole width under the fields and `'hidden'` leaves the column out. Defaults to `'field'`; row actions are in the title row unless `'full'` or `'hidden'`. */
  readonly compact?: TableColumnCompact;
  readonly dataType?: TableColumnDataType;
  /** Read by a table that sorts its rows in memory: where rows with no value in the column stand, in either direction. Defaults to `'last'`. */
  readonly emptyValues?: 'first' | 'last';
  /** Never a function: columns must cross the loader serialization boundary. */
  readonly filterOptionsDescriptor?: FilterOptionsDescriptor;
  readonly format?: TableColumnFormat;
  readonly grouping?: TableColumnGrouping;
  /** Band label; set only by `withAggregateColumns` on a derived measure. */
  readonly headerGroupLabel?: string;
  /** Makes a text filter tell `María` from `maria`, in a `Table` that has all its rows. Off by default. */
  readonly isAccentSensitive?: boolean;
  /** Set only by the table, in the static layout: the column grows with its cells, so a measure of it needs no room kept in advance. */
  readonly isContentSized?: boolean;
  readonly isFilterable?: boolean;
  readonly isGroupable?: boolean;
  readonly isHeaderHidden?: boolean;
  /** Identifies the row for CRUD; always appended to the query sort for stable pagination. */
  readonly isPrimaryKey?: boolean;
  readonly isResizable?: boolean;
  readonly isSortable?: boolean;
  /** Locked from reorder/pin/resize/hide; not a runtime toggle. */
  readonly isStatic?: boolean;
  readonly key: DataKey<TData>;
  readonly label: string;
  /** The column never gets wider than this. The sort sign takes its room from the label with less than 16px above the minimum width, and in the static layout possibly with any maximum; raise the maximum or set `features.sortSign` to `false`. */
  readonly maxWidth?: number;
  /** Set only on a derived measure whose label names its aggregate function. */
  readonly measure?: TableColumnMeasure;
  readonly minWidth?: number;
  readonly render?: (row: TData) => ReactNode;
  /** Static layout only: the column's value for each line of the row, drawn as `render` draws one value and in place of it. A row has as many lines as its longest list, a shorter list leaves empty cells, and the columns without it span the lines. Ignored on the `actions` column. */
  readonly renderLines?: (row: TData) => readonly ReactNode[];
  /** Read on the `actions` column only: what can be done with the row. One visible action shows as a button, two or more in the row's menu, together with `crud`; nodes from `render` go under them in the menu. */
  readonly rowActions?: (row: TData) => readonly TableRowAction[];
  /** Read on the `actions` column only: the row's name in the accessible names of its actions. Unset, it is the text or number of the column that heads the card. */
  readonly rowLabel?: (row: TData) => string;
  /** Static layout only: the column is at least as wide as its label, which is otherwise cut to the width its cells give. */
  readonly shouldFitLabel?: boolean;
  /** Read by a table that sorts its rows in memory: the value to sort the column by, in place of the one under `key`. The filter keeps reading `key`. Ignored on a list the server sorts. */
  readonly sortValue?: (row: TData) => TableColumnSortValue;
  /** A number is the starting width in pixels; `'fill'` takes the width the other columns leave. */
  readonly width?: 'fill' | number;
};

export type TableColumnAggregate = {
  readonly columnKey: string;
  readonly fn: TableAggregateFn;
};

export type TableColumnAlign = 'center' | 'end' | 'start';

export type TableColumnAnalyticalRole = 'dimension' | 'fact' | 'unsupported';

export type TableColumnCompact = 'field' | 'full' | 'hidden' | 'title';

export type TableColumnDataType =
  | 'boolean'
  | 'currency'
  | 'date'
  | 'number'
  | 'string';

export type TableColumnFormat = {
  readonly currency?: CurrencyFormatOptions;
  readonly date?: DateFormatOptions;
  readonly number?: NumberFormatOptions;
};

export type TableColumnGrouping = {
  /** The period a new group key on the column starts at; ignored unless the column's capability offers it. */
  readonly defaultPeriod?: TableGroupPeriod;
  /** Leaves Raw out of the key's period select, so a new key starts at `defaultPeriod` or else the first period offered. */
  readonly isRawPeriodHidden?: boolean;
};

export type TableColumnGroupingCapability =
  | (TableColumnCapabilityShared & {
      readonly canGroup: false;
      readonly refusal: TableGroupKeyRefusalReason;
    })
  | (TableColumnCapabilityShared & {
      readonly canGroup: true;
      readonly refusal?: never;
    });

export type TableColumnLayoutLock = 'group-key' | 'measure';

export type TableColumnMeasure = {
  readonly axisHeader?: string;
  readonly fn: TableAggregateFn;
};

export type TableColumnSortValue =
  | boolean
  | Date
  | null
  | number
  | string
  | undefined;

export type TableColumnsState<TData = Record<string, unknown>> = {
  /** Emitted aliases from the last column-axis paint. */
  readonly columnAxisEmitted?: readonly ColumnAxisEmittedAggregate[];
  readonly columnFilters: ColumnFiltersState<TData>;
  readonly columnOrder: ColumnOrderState<TData>;
  readonly columnPinning: ColumnPinningState<TData>;
  readonly columns: TableColumn<TData>[];
  readonly columnSizing: ColumnSizingState<TData>;
  readonly columnVisibility: ColumnVisibilityState<TData>;
  readonly effectiveColumns: TableColumn<TData>[];
  readonly normalizedColumns: NormalizedColumnsState<TData>;
  readonly pinnedColumnOffsets: PinnedColumnOffsetsState<TData>;
  readonly pinnedColumnPartition: PinnedColumnPartitionState<TData>;
  readonly sorting: SortingState<TData>;
  readonly staticKeys: Set<string>;
};

export type TableColumnsStateInput<TData = Record<string, unknown>> = Omit<
  TableColumnsState<TData>,
  | 'columnAxisEmitted'
  | 'effectiveColumns'
  | 'normalizedColumns'
  | 'pinnedColumnOffsets'
  | 'pinnedColumnPartition'
  | 'staticKeys'
> & {
  /** Tones the columns' `cell` calls name; a client `cellPalette` entry of the same name wins. */
  readonly cellPalette?: TableCellPalette;
};

export type TableCompactBelow = '40rem' | '48rem' | '56rem' | '64rem';

export type TableCompactLayout = 'cards' | 'none';

export type TableCrudConfig = {
  readonly create?: boolean;
  readonly delete?: boolean;
  readonly read?: boolean;
  readonly update?: boolean;
};

export type TableDataState<TData> = {
  readonly data: readonly TData[];
  readonly error: TableResponseError | undefined;
  readonly hasMore: boolean;
  readonly isLoading: boolean;
  readonly isLoadingMore: boolean;
  readonly totalLoadedRows: number;
  readonly totalRows: number;
  readonly unfilteredRows?: number;
};

export type TableDensity = 'comfortable' | 'compact' | 'dense' | 'spacious';

export type TableDensityDefaults = Pick<
  TableChromeState,
  'density' | 'headerDensity' | 'titleDensity'
>;

export type TableDensityFontSize = 'fontSizeMd' | 'fontSizeSm' | 'fontSizeXs';

/** A key present with `undefined` clears that level; an absent key leaves it. */
export type TableDensityPatch = Pick<
  TableChromeState,
  'density' | 'headerDensity' | 'titleDensity'
>;

export type TableDensitySpacing = 'md' | 'sm' | 'xs' | 'xxs';

export type TableDensityStep = {
  /** A `typography` token name. */
  readonly bodyFontSize: TableDensityFontSize;
  readonly headerBandFontSize: TableDensityFontSize;
  readonly headerFontSize: TableDensityFontSize;
  /** A `spacing` token name. */
  readonly paddingInline: TableDensitySpacing;
  readonly rowHeight: number;
};

export type TableEmptyNotice = {
  /** In this order; the first one is the main button. */
  readonly actions?: readonly TableEmptyNoticeAction[];
  /** The sentence under the heading; defaults to the one of a table without rows. */
  readonly message?: string;
  /** The heading; defaults to the table's title. */
  readonly title?: string;
};

export type TableEmptyNoticeAction = TableRowActionTarget & {
  readonly icon?: ReactNode;
  readonly id: string;
  readonly label: string;
};

export type TableEmptySearch = {
  /** In this order; the first one is the main button. */
  readonly actions?: readonly TableEmptySearchAction[];
  /** The sentence under the heading; defaults to a hint to check the spelling. */
  readonly message?: string;
};

export type TableEmptySearchAction = TableEmptyNoticeAction & {
  /** The keys of the columns whose filters this action removes. With every other active filter named, "Clear other filters" is left out. */
  readonly clears?: readonly string[];
};

export type TableFeatures = {
  readonly columnMenu?: boolean;
  /** The "Details" tab of the settings: technical facts about the table. Off by default in both layouts. */
  readonly details?: boolean;
  readonly resize?: boolean;
  /** The full settings: the drawers, and the way to them from the settings button. */
  readonly settings?: boolean;
  /** The sign that shows how a header's column is sorted, its number, and the room for them. On by default in both layouts; the reader can turn it off where the table has a settings button. */
  readonly sortSign?: boolean;
  /** The title bar. */
  readonly toolbar?: boolean;
};

export type TableFocusState = {
  readonly columnKey: string | undefined;
  /** Bumped so re-entering the cell that already holds focus is still a change. */
  readonly focusRequestId: number;
  /** Written from the container's focus/blur, not inferred from the DOM. */
  readonly isGridFocused: boolean;
  readonly rowIndex: number | undefined;
  readonly rowKey: string | undefined;
};

export type TableGridRow<TData> =
  | (TableGroupRow & { readonly [K in keyof TData]?: never })
  | (TData & { readonly tableGroup?: never });

export type TableGroupAggregateValue = {
  readonly alias?: string;
  readonly axis?: { readonly value: unknown };
  readonly columnKey: string;
  readonly fn: TableAggregateFn;
  readonly value: unknown;
};

export type TableGroupExpansionState = {
  readonly defaultFold: TableGroupFold;
  readonly hasSingleRowSubtotals?: boolean;
  /** The groups folded the other way from `defaultFold`, and only those; path keys, never row indexes. */
  readonly toggledGroupPaths: ReadonlySet<string>;
};

export type TableGroupFold = 'collapsed' | 'expanded';

export type TableGroupingMode = 'flat' | 'rollup';

export type TableGroupingRefusalReason =
  | 'aggregate-not-legal'
  | 'column-axis-too-wide'
  | 'column-not-groupable'
  | 'duplicate-keys'
  | 'estimate-too-large'
  | 'no-keys'
  | 'row-limit-reached'
  | 'too-many-keys'
  | 'unknown-column';

export type TableGroupingState = {
  /** Order is listing/render order; it shapes no SQL. */
  readonly aggregates: readonly TableColumnAggregate[];
  /** Distinct values of this column become measure headers; omitted when unset. */
  readonly columnAxis?: string;
  /** Order is the grouped query's nesting order. */
  readonly keys: readonly string[];
  readonly mode: TableGroupingMode;
  readonly periods: Readonly<Record<string, TableGroupPeriod>>;
  readonly shares: readonly TableColumnAggregate[];
  /** Query setting, not display: emitted as the `GROUPING()` `ORDER BY` direction. */
  readonly totalsPlacement: TableTotalsPlacement;
};

export type TableGroupKeyRefusalReason =
  | 'no-equality-operator'
  | 'not-a-dimension'
  | 'stats-unavailable'
  | 'too-many-distinct'
  | 'unique-ish';

export type TableGroupKeyValue = {
  readonly columnKey: string;
  readonly label: string;
  /** `null` is a legitimate group, not a missing value; `label` renders it as `(empty)`. */
  readonly value: unknown;
};

export type TableGroupPeriod = OlapGroupPeriod;

export type TableGroupRow = Record<'tableGroup', TableGroupRowSummary>;

export type TableGroupRowSummary = {
  readonly aggregates: readonly TableGroupAggregateValue[];
  readonly count: number;
  readonly isSubtotal: boolean;
  readonly path: readonly TableGroupKeyValue[];
};

export type TableLayoutChoice<TData = Record<string, unknown>> =
  | {
      /** What a card shows, in this order; the wide table does not change. A column that is not named is left out of the card, except `actions`. Unset, each column's `compact` decides. Not read on a table with `renderLines`. */
      readonly cardFields?: readonly TableCardField<TData>[];
      /** The width a row becomes a card under, measured on the table and not on the window; defaults to `'40rem'`. */
      readonly compactBelow?: TableCompactBelow;
      /** `'cards'` shows each row as a card while the table is narrower than `compactBelow`; defaults to `'none'`. */
      readonly compactLayout: 'cards';
      readonly layout: 'static';
      /** The view a reader who has not picked one gets: `'adaptive'` follows `compactBelow`, `'table'` and `'cards'` hold at any width; defaults to `'adaptive'`. */
      readonly viewMode?: TableViewMode;
      /** Shows the reader a control for the view, and is the name their choice is saved under. Tables with the same key share it. Needs a router and, to be saved, `AppProviders`. */
      readonly viewSwitchKey?: string;
    }
  | {
      readonly cardFields?: undefined;
      readonly compactBelow?: undefined;
      readonly compactLayout?: 'none';
      /** `'static'` renders every row at its content's height, as `role="table"`; defaults to `'virtual'`. */
      readonly layout?: TableLayoutMode;
      readonly viewMode?: undefined;
      readonly viewSwitchKey?: undefined;
    };

export type TableLayoutMode = 'static' | 'virtual';

export type TableLockedFilter = {
  readonly columnKey: string;
  readonly label: string;
  readonly value: string;
};

export type TableLockedFilters = {
  readonly entries: readonly TableLockedFilter[];
  readonly refusal?: string;
};

export type TableMeasureHeadings = 'column' | 'function';

export type TableMetadataValue = boolean | number | string;

export type TableMetaState = TableCapabilityState & TableChromeState;

export type TablePersistenceConfig = {
  readonly columnFilters?: StorageType;
  readonly columnOrder?: StorageType;
  readonly columnPinning?: StorageType;
  readonly columnSizing?: StorageType;
  readonly columnVisibility?: StorageType;
  readonly sorting?: StorageType;
};

export type TablePersistenceEntry<
  TSlice extends keyof TablePersistenceConfig = keyof TablePersistenceConfig,
> = {
  readonly persistenceKey?: string;
  readonly searchParamKey?: string;
  readonly searchParamValue?: string;
  readonly slice?: TSlice;
  readonly valueSlice?: unknown;
};

export type TablePersistenceSliceEntry<
  TSlice extends keyof TablePersistenceConfig = keyof TablePersistenceConfig,
> = Required<
  Pick<TablePersistenceEntry<TSlice>, 'persistenceKey' | 'slice' | 'valueSlice'>
>;

export type TableProps<
  TData extends Record<string, unknown>,
  TResponse,
> = BaseProps &
  TableLayoutChoice<TData> &
  (
    | TableRowsSource<TData>
    | TableSelectedSource<TData, TResponse, Promise<TResponse> | TResponse>
  ) & {
    /** Which filters the line above the rows names. Defaults to `'hidden-in-bar'` with `quickFilters`; without them there is no line until this is set. */
    readonly activeFilterChips?: TableActiveFilterChips;
    /** `false` keeps the bar of `quickFilters` as declared: the settings offer no choice, and a saved one is not read. Goes before the app's `tableDefaults`; on by default. */
    readonly canChooseQuickFilters?: boolean;
    /** Seeds the providers the Table mounts when none are above it. */
    readonly columns: readonly TableColumn<TData>[];
    /** Keeps the column widths a reader sets, in a cookie, under this name. Tables with the same name share them. Needs `AppProviders`, and the root loader to read them before the first paint. Not read under a `TableLayout`, which keeps its widths under its `persistenceKey`. */
    readonly columnWidthsKey?: string;
    /** The level when the meta state holds none; outranks the global default. */
    readonly density?: TableDensity;
    /** What the table says and offers when it has no rows, no error and no active filter of its own, for rows the app filtered itself. */
    readonly emptyNotice?: TableEmptyNotice;
    /** What the table offers when a search of `quickFilters` finds nothing, beside "Clear search". */
    readonly emptySearch?: TableEmptySearch;
    /** Each one unset is on in the virtual layout and off in the static one. */
    readonly features?: TableFeatures;
    /** One row spanning every column, in `<tfoot>`. */
    readonly footer?: ReactNode;
    /** The lines between columns when the meta state holds no choice; on by default in both layouts. */
    readonly hasColumnLines?: boolean;
    /** The header row's level when the meta state holds none; outranks the global default, then defaults to the density. */
    readonly headerDensity?: TableDensity;
    /** The starting order of the providers the Table mounts for itself, read once, on mount: the first column the reader picks replaces it, a stack above keeps its own sort, and clearing returns the given order. */
    readonly initialSorting?: Readonly<SortingState<TData>>;
    /** Defaults to on in the virtual layout and off in the static one. */
    readonly isFlexWrapperEnabled?: boolean;
    readonly isLoading?: boolean;
    /** The alternating row background when the meta state holds no choice; on by default in both layouts. */
    readonly isStriped?: boolean;
    /** What the settings button offers in a small menu, in place of opening the full settings at once. Goes before the app's `tableDefaults`; the reader's own choice goes first. */
    readonly quickActions?: readonly TableQuickAction[];
    /** Controls above the rows, each writing the filter of its column. The reader's own choice of them goes first. */
    readonly quickFilters?: readonly TableQuickFilter<TData>[];
    /** Static layout only: content under the lines of a row, as wide as the columns with `renderLines` when those stand next to each other. A row for which it returns nothing has no such line. */
    readonly renderLinesFooter?: (row: TData) => ReactNode;
    /** Static layout only, and off by default: takes the parent's height and scrolls inside it, the header in view and the scroll area a Tab stop. The virtual layout always scrolls inside itself. */
    readonly shouldFillHeight?: boolean;
    /** `'single'` sorts by one column at a time, so picking a column replaces the sort; defaults to `'multiple'`, where a pick adds a sort key, or replaces a starting order. */
    readonly sortMode?: TableSortMode;
    /** Read only when the Table mounts its own providers. */
    readonly title?: string;
    /** The title bar's level when the meta state holds none; outranks the global default, then defaults to the density. */
    readonly titleDensity?: TableDensity;
    /** The title bar heading's level; defaults to 2. */
    readonly titleLevel?: TitleLevel;
    /** Static layout only: `'top'` lines the cells of a row up on their first line of text; defaults to `'middle'`. A table with `renderLines` is always `'top'`. */
    readonly verticalAlign?: TableVerticalAlign;
  };

export type TableQueryRefusalReason =
  | 'column-not-allowed'
  | 'group-filter-alias-unknown'
  | 'group-filter-column-axis'
  | 'group-filter-grouping-unsupported'
  | 'group-filter-operator-unsupported'
  | 'join-alias-taken'
  | 'join-allowlist-missing'
  | 'join-ambiguous'
  | 'join-kind-unsupported'
  | 'join-not-declared'
  | 'join-relations-missing'
  | 'join-source-unknown'
  | 'keyset-cursor-mismatch'
  | 'keyset-sort-missing'
  | 'keyset-sort-not-unique'
  | 'keyset-unique-column-joined'
  | 'keyset-unique-value-missing'
  | 'projected-alias-too-long';

export type TableQuickAction = 'sortSigns' | 'view';

/** One control of the bar above the rows, for the filter of one column. */
export type TableQuickFilter<TData = Record<string, unknown>> = {
  /** Text gets a search box, `static` filter options and yes/no a list, a date two dates; any other column gets nothing. The column may be hidden. */
  readonly columnKey: keyof TData & string;
  /** The reader cannot take it out of the bar or move it; the first search box never leaves it. */
  readonly isAlwaysShown?: boolean;
  readonly placeholder?: string;
};

export type TableResponseError =
  | {
      /** Present when the refusal is about exactly one column. */
      readonly column?: string;
      readonly estimatedRows?: number;
      readonly kind: 'grouping-refused';
      readonly message: string;
      readonly reason: TableGroupingRefusalReason;
    }
  | {
      /** Raw SQLSTATE when supplied. Never the message. */
      readonly code?: string;
      readonly kind: 'db-failed';
      readonly message: string;
    }
  | { readonly kind: 'db-canceled'; readonly message: string }
  | {
      readonly kind: 'query-refused';
      readonly message: string;
      readonly reason: TableQueryRefusalReason;
    }
  | { readonly kind: 'unexpected'; readonly message: string };

export type TableRowAction = TableRowActionTarget & {
  /** Why the action cannot be used on this row; set, it stays in reach, shows the reason and does nothing. */
  readonly disabledReason?: string;
  readonly icon?: ReactNode;
  readonly id: string;
  /** Marks an action that removes something. */
  readonly isDanger?: boolean;
  /** Leaves the action out for this row. */
  readonly isHidden?: boolean;
  readonly label: string;
};

export type TableRowsSource<TData> = {
  readonly dataErrorSelector?: never;
  readonly dataSelector?: never;
  readonly dataTotalSelector?: never;
  readonly onLoadMore?: never;
  /** The rows, or a promise of them; sorted and filtered in memory outside a `TableLayout`. */
  readonly response: Promise<readonly TData[]> | readonly TData[];
};

export type TableSelectedSource<TData, TResponse, TInput> = {
  readonly dataErrorSelector?: (
    response: TResponse,
  ) => TableResponseError | undefined;
  readonly dataSelector: (response: TResponse) => readonly TData[];
  /** May return `undefined` to keep the total already in the store. */
  readonly dataTotalSelector?: (response: TResponse) => number | undefined;
  readonly onLoadMore?: (params: Pagination<TData>) => Promise<TResponse>;
  readonly response: TInput;
};

export type TableSettingsTabRole =
  | 'columns'
  | 'details'
  | 'display'
  | 'filters'
  | 'general'
  | 'grouping'
  | 'sorting';

export type TableSortMode = 'multiple' | 'single';

export type TableTitle = {
  readonly plural: string;
  readonly singular: string;
};

export type TableTotalsPlacement = 'first' | 'last';

export type TableVerticalAlign = 'middle' | 'top';

export type TableViewMode = 'adaptive' | 'cards' | 'table';

type BaseProps = ComponentPropsWithRef<'table'> & {
  readonly actions?: ReactNode;
  readonly cellPalette?: TableCellPalette;
  /** Merged over the built-in renderers by `kind`; a later entry replaces an earlier one. */
  readonly cellRenderers?: readonly TableCellRenderer[];
  readonly customStylex?: StyleXStyles;
  readonly icon?: ReactNode;
};

type TableCardFieldPlacing = {
  /** `'title'` puts it on the first line, `'full'` gives it the card's whole width without a visible label; defaults to `'field'`, a line with its label. */
  readonly place?: TableCardFieldPlace;
};

type TableCellRenderFunction<TParams> = {
  bivarianceHack(args: TableCellRenderArgs<TParams>): ReactNode;
}['bivarianceHack'];

type TableCellToTextFunction<TParams> = {
  bivarianceHack(args: TableCellToTextArgs<TParams>): string | undefined;
}['bivarianceHack'];

type TableColumnCapabilityShared = {
  readonly aggregates: readonly TableAggregateFn[];
  readonly column: string;
  readonly distinctEstimate?: number;
  /** Read instead of `canGroup`, not after it. */
  readonly periods: readonly TableGroupPeriod[];
  readonly role: TableColumnAnalyticalRole;
  readonly typeName: string;
};

type TableRowActionTarget =
  | {
      /** In a menu, runs after it has closed and the focus is back on its button. */
      readonly onSelect: () => void;
      readonly to?: undefined;
    }
  | {
      readonly onSelect?: undefined;
      /** An address for a real link, relative to the route like any router link. */
      readonly to: string;
    };
