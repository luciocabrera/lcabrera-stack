import type { ReactNode } from 'react';

type AgendaEventText = {
  readonly label: string;
  readonly marks: readonly string[];
  readonly resource: string;
  readonly times: string;
};

type AgendaPartText = {
  readonly number: number;
  readonly total: number;
};

type AgendaSlotText = {
  readonly day: string;
  readonly resource: string;
  readonly times: string;
};

type ImagePlaceText = {
  readonly left: number;
  readonly top: number;
};

type LimitLabel = (limit: number) => string;

type PermissionLabel = (args: PermissionLabelArgs) => string;

type PermissionLabelArgs = {
  readonly action: string;
  readonly resource: string;
};

type PinnedSide = 'left' | 'right';

type ShownRowsArgs = {
  readonly shown: number;
  readonly total: number;
};

type SortDirectionOfArgs = {
  readonly column: string;
  readonly direction: string;
};

type SortedByArgs = {
  readonly column: string;
  readonly others: number;
};

type SortPlaceArgs = {
  readonly count: number;
  readonly place: number;
};

type ToCountArgs = {
  readonly count: number;
  readonly limit?: number;
};

const toCount = ({ count, limit }: ToCountArgs) =>
  limit === undefined ? `(${count})` : `(${count}/${limit})`;

export const DEFAULT_TRANSLATIONS = {
  activity: {
    empty: 'No activity yet',
    emptyValue: 'Empty',
    newValue: 'New value:',
    oldValue: 'Old value:',
    showFewer: 'Show fewer',
    showMore: (count: number) => `Show ${count} more`,
  },
  agenda: {
    closed: 'Closed',
    event: ({ label, marks, resource, times }: AgendaEventText) =>
      [label, ...marks, resource, times].join(', '),
    next: { day: 'Next day', week: 'Next week' },
    part: ({ number, total }: AgendaPartText) => `part ${number} of ${total}`,
    previous: { day: 'Previous day', week: 'Previous week' },
    slot: ({ day, resource, times }: AgendaSlotText) =>
      `${resource}, ${day}, ${times}`,
    time: 'Time',
    timeOff: ({ label, marks, resource, times }: AgendaEventText) =>
      `Time off: ${[label, ...marks, resource, times].join(', ')}`,
    today: 'Today',
  },
  aggregates: {
    avg: 'Average',
    boolAnd: 'All True',
    boolOr: 'Any True',
    count: 'Count',
    countDistinct: 'Distinct Count',
    max: 'Maximum',
    min: 'Minimum',
    sum: 'Sum',
  },
  alwaysAskOptions: {
    order: {
      description: 'Keep prompting every time column order breaks pinning',
      label: 'Always ask',
    },
    pin: {
      description: 'Keep prompting every time there is a pin conflict',
      label: 'Always ask',
    },
    pinSide: {
      description: 'Keep prompting every time you pin a column',
      label: 'Always ask',
    },
    unpin: {
      description: 'Keep prompting every time there is an unpin conflict',
      label: 'Always ask',
    },
  },
  chartAxisLabelSteps: {
    1: 'Every label',
    2: 'Every 2nd label',
    5: 'Every 5th label',
  },
  chartChoices: {
    axisLabelStep: 'Column labels',
    density: 'Density',
    points: 'Points',
    tickCount: 'Axis ticks',
  },
  chartPoints: {
    always: 'Every point',
    auto: 'Automatic',
    never: 'Linked points only',
  },
  charts: {
    missingValue: 'No value',
    series: 'Series',
    settings: (chart: string) => `Settings for ${chart}`,
    show: 'Show',
    x: 'x',
    y: 'y',
  },
  chartTickCounts: { 3: 'Few', 5: 'Standard', 8: 'Many' },
  chartToggles: {
    hasLegend: 'Legend',
    hasMarkerLabels: 'Marker labels',
    isConnected: 'Line between points',
    isDataTableVisible: 'Data table',
  },
  columnGroupingRefusals: {
    'already-a-key': 'This column is already one of the grouping keys.',
    'column-exhausted':
      'Every function this column supports is already applied. Remove one to add another.',
    'count-distinct-spent': ((limit) =>
      `A grouped read carries at most ${limit} Distinct Count: it re-sorts every group, and again for each subtotal level, so another repeats the most expensive step of the query. Remove an applied Distinct Count to add it here.`) satisfies LimitLabel,
    'key-cap-reached': ((limit) =>
      `Grouping is limited to ${limit} keys, and this column has no aggregate left to add. Remove a group key to add it as one.`) satisfies LimitLabel,
    'not-offered':
      'This column is offered neither as a group key nor as an aggregate, so a grouping cannot show it.',
  },
  columnLayoutLocks: {
    'group-key':
      'a grouped column is always shown and always pinned to the left',
    measure: 'a measure shares the pinning of the column it measures',
  },
  columnSettings: {
    dataType: 'Data Type',
    detailsTab: 'Details',
    filter: 'Column Filter',
    filterable: 'Filterable',
    filterClear: 'Clear Filter',
    filterReset: 'Reset Filter',
    filterTab: 'Filter',
    generalTab: 'General',
    key: 'Key',
    label: 'Label',
    maxWidth: 'Max Width',
    minWidth: 'Min Width',
    pinning: 'Column Pinning',
    pinningClear: 'Clear Pinning',
    pinningReset: 'Reset Pinning',
    pinningTab: 'Pinning',
    resize: 'Resize column settings panel',
    sortable: 'Sortable',
    sortDirection: 'Sort Direction',
    sorting: 'Column Sorting',
    sortingClear: 'Clear Sorting',
    sortingReset: 'Reset Sorting',
    sortingTab: 'Sorting',
    width: 'Column Width',
    widthHint:
      "Select a preset to adjust this column's width. Changes will be reflected after clicking Accept.",
    widthReset: 'Reset to Default Width',
    widthToMax: 'Set to Max Width',
    widthToMin: 'Set to Min Width',
  },
  commands: {
    clearAggregate: 'No Aggregate',
    clearGrouping: 'Clear Grouping',
    clearPinning: 'Clear Pinning',
    clearSorting: 'Clear Sorting',
    collapseAllGroups: 'Collapse All Groups',
    collapseGroupLevel: 'Collapse This Level',
    expandAllGroups: 'Expand All Groups',
    expandGroupLevel: 'Expand This Level',
    groupByColumn: 'Group by This',
    hideColumn: 'Hide Column',
    manageColumn: 'Manage Column',
    pinLeft: 'Pin Left',
    pinRight: 'Pin Right',
    removeGroupKey: 'Remove This Group',
    resetColumnWidths: 'Reset Column Widths',
    sortAscending: 'Ascending',
    sortDescending: 'Descending',
  },
  common: {
    accept: 'Accept',
    add: 'Add',
    allSettings: 'All Settings',
    cancel: 'Cancel',
    clearAllSettings: 'Clear All Settings',
    close: 'Close',
    confirm: 'Confirm',
    dismissNotification: 'Dismiss notification',
    moveDown: (name: string) => `Move ${name} down`,
    movedTo: ({
      count,
      name,
      position,
    }: {
      readonly count: number;
      readonly name: string;
      readonly position: number;
    }) => `${name}, ${position} of ${count}`,
    moveUp: (name: string) => `Move ${name} up`,
    no: 'No',
    none: 'None',
    pixels: (count: number) => `${count} pixels`,
    remove: (name: string) => `Remove ${name}`,
    resetAllSettings: 'Reset All Settings',
    sections: 'Sections',
    settingsTabs: 'Settings tabs',
    yes: 'Yes',
  },
  copy: {
    copied: 'Copied',
    copiedTooltip: 'Copied!',
    copy: 'Copy',
    rawJson: 'Copy raw JSON',
  },
  dataTypes: {
    boolean: 'boolean',
    currency: 'currency',
    date: 'date',
    number: 'number',
    string: 'string',
  },
  dateOperators: {
    after: 'After',
    before: 'Before',
    between: 'Between',
    equals: 'Equals',
    onOrAfter: 'On or after',
    onOrBefore: 'On or before',
  },
  densities: {
    comfortable: 'Comfortable',
    compact: 'Compact',
    dense: 'Dense',
    spacious: 'Spacious',
  },
  emptyOperators: {
    isEmpty: 'Is empty',
    isNotEmpty: 'Is not empty',
  },
  errors: {
    home: 'Home',
    imageDescription:
      'Two data blocks with a breaking link and a subtle warning badge indicating a fetch error.',
    imageTitle: 'Data fetch error',
    notification: 'Something went wrong.',
    notificationTitle: 'Error occurred',
    retry: 'Retry',
    rootMessage: 'An unexpected error occurred.',
    rootTitle: 'Oops!',
    routeTitle: 'An error occurred',
  },
  fileInput: {
    choose: 'Choose file',
    chooseMultiple: 'Choose files',
    empty: 'No file chosen',
  },
  filters: {
    all: 'All',
    columnFiltered: (label: string) => `${label} ⚠️ (filtered)`,
    false: 'False',
    max: 'Max',
    min: 'Min',
    notANumber: 'Not a number.',
    numberPlaceholder: 'Enter number...',
    operatorPlaceholder: 'Select operator...',
    rangeSeparator: 'to',
    textPlaceholder: 'Enter text...',
    true: 'True',
  },
  form: {
    anotherColor: 'Another color',
    cancel: 'Cancel',
    discardCancel: 'Keep Editing',
    discardConfirm: 'Discard Changes',
    discardDescription: 'You have unsaved changes. Leaving now will lose them.',
    discardTitle: 'Discard changes?',
    invalid: (fieldLabel: string) => `${fieldLabel} is invalid.`,
    noColor: 'No color',
    notANumber: (fieldLabel: string) => `${fieldLabel} is not a number.`,
    ownColor: 'Own color',
    required: (fieldLabel: string) => `${fieldLabel} is required.`,
    submit: 'Accept',
    toggleSection: 'Toggle section',
  },
  formPreview: {
    errors: 'Fix these before the page can be shown:',
    frameTitle: 'Preview of the page',
    keepEditing: 'Keep editing',
    language: 'Language',
    page: 'Page',
    save: 'Save',
    screen: 'Screen',
    title: 'Preview',
  },
  groupFoldDescriptions: {
    collapsed:
      'Every group opens closed, so a grouped table lands on its summary rows.',
    expanded: 'Every group opens on load, showing the rows beneath it.',
  },
  groupFolds: { collapsed: 'Start collapsed', expanded: 'Start expanded' },
  grouping: {
    add: 'Add Aggregate',
    addKey: 'Add Group Key',
    advancedTab: 'Advanced',
    aggregateOf: ({
      aggregate,
      column,
    }: {
      readonly aggregate: string;
      readonly column: string;
    }) => `${aggregate} of ${column}`,
    aggregates: (count: number) => `Aggregates ${toCount({ count })}`,
    aggregatesClear: 'Clear Aggregates',
    aggregatesEmpty:
      'No aggregates selected. Every group still shows how many rows it covers.',
    aggregatesReset: 'Reset Aggregates',
    aggregatesTab: 'Aggregates',
    choiceAggregateDescription: (aggregate: string) =>
      `Renders one column summarising each group by ${aggregate.toLowerCase()}.`,
    choiceKey: 'Group by this column',
    choiceKeyDescription:
      'Renders the column as a group key, one level of the grouping.',
    choicePrompt: (column: string): ReactNode => (
      <>
        The grouping decides which columns the grid shows. Add{' '}
        <strong>{column}</strong> to it as:
      </>
    ),
    choiceTitle: 'Show Column',
    clear: 'Clear Grouping',
    columnAxis: 'Column axis',
    filteredAggregate: 'Filtered — this total covers the filtered rows only',
    functionPlaceholder: 'Select a function...',
    grandTotal: 'Grand total',
    group: 'Group',
    keyLimit: (limit: number) =>
      `Grouping is limited to ${limit} keys. Remove one to add another.`,
    keys: ({
      count,
      limit,
    }: {
      readonly count: number;
      readonly limit?: number;
    }) => `Group Keys ${toCount({ count, limit })}`,
    keysClear: 'Clear Group Keys',
    keysEmpty: 'No grouping applied. Add a column above to group the rows.',
    keysEmptyLocked: 'No grouping applied, and it cannot be changed here.',
    keysReset: 'Reset Group Keys',
    keysTab: 'Group Keys',
    noAggregate: 'No aggregate',
    notInGrouping: (column: string) => `${column} is not in this grouping`,
    period: (column: string) => `${column} grouping granularity`,
    periodQuarter: ({
      quarter,
      year,
    }: {
      readonly quarter: string;
      readonly year: string;
    }) => `Q${quarter} ${year}`,
    periodRaw: 'Raw',
    remove: (aggregate: string) => `Remove ${aggregate}`,
    removeKey: (column: string) => `Remove ${column} group key`,
    reset: 'Reset Grouping',
    shareOfTotal: (percent: string) => `${percent} of the grand total`,
    shareOfTotalToggle: (aggregate: string) =>
      `Show share of grand total for ${aggregate}`,
    shareUnavailable: 'No share available',
    subtotal: (group: string) => `${group} total`,
    tabs: 'Grouping settings tabs',
    totals: 'Totals',
    totalsPlacement: 'Totals position',
  },
  groupingModeDescriptions: {
    flat: 'Group rows only. Each group shows its own measures and nothing else.',
    rollup:
      'Add a subtotal row per level and a grand total, so each group totals the rows beneath it.',
  },
  groupingModes: {
    flat: 'Groups only',
    rollup: 'Groups with subtotals',
  },
  groupKeyRefusals: {
    'no-equality-operator':
      'the database cannot compare its values for equality',
    'not-a-dimension': 'its data type cannot be used as a group key',
    'stats-unavailable': 'the database has no statistics for it yet',
    'too-many-distinct':
      'it holds too many distinct values — filter the table down first',
    'unique-ish': 'nearly every row has its own value',
  },
  groupPeriods: {
    day: 'Day',
    month: 'Month',
    quarter: 'Quarter',
    year: 'Year',
  },
  help: {
    backToIndex: 'Back to topics',
    index: 'Topics',
    link: 'How do I do this?',
    notes: 'Good to know',
  },
  imagePositioner: {
    center: 'Center again',
    failed: 'The image could not be loaded.',
    hint: 'Drag the image, or use the arrow keys. Zoom in to move it further.',
    horizontal: 'Position from left to right',
    position: ({ left, top }: ImagePlaceText) =>
      `${left}% from the left, ${top}% from the top`,
    previews: 'Preview',
    vertical: 'Position from top to bottom',
    zoom: 'Zoom',
  },
  navigation: {
    breadcrumb: 'Breadcrumb',
    collapse: 'Collapse navigation',
    darkMode: 'Dark Mode',
    expand: 'Expand navigation',
    label: 'Main navigation',
    lightMode: 'Light Mode',
    links: 'Main navigation links',
    logOut: 'Log out',
    opensInNewTab: 'opens in a new tab',
    skipToContent: 'Skip to main content',
    systemMode: 'System Mode',
    theme: 'Theme',
    title: 'Navigation',
  },
  navigationSizeOptions: {
    compact: {
      description: 'Smallest icons and tightest padding',
      label: 'Compact',
    },
    large: { description: 'Larger icons and more padding', label: 'Large' },
    medium: { description: 'Default icon sizes and spacing', label: 'Medium' },
    small: { description: 'Smaller icons and reduced padding', label: 'Small' },
  },
  navigationStartOptions: {
    collapsed: {
      description: 'Navigation bar starts collapsed on page load',
      label: 'Start Collapsed',
    },
    expanded: {
      description: 'Navigation bar starts expanded on page load',
      label: 'Start Expanded',
    },
  },
  numberOperators: {
    between: 'Between',
    equals: 'Equals',
    greaterThan: 'Greater than',
    greaterThanOrEqual: 'Greater than or equal',
    lessThan: 'Less than',
    lessThanOrEqual: 'Less than or equal',
    notEquals: 'Not equals',
  },
  orderConflictOptions: {
    'pin-to-match-order': {
      description:
        'Move pinned columns to the edges so both the new order and all existing pins are preserved.',
      label: 'Apply order & keep all pins',
    },
    'remove-conflicting-pins': {
      description:
        'Apply the new column order and remove any pinning that no longer matches.',
      label: 'Apply order & remove conflicting pins',
    },
    'reset-all-pins': {
      description: 'Apply the new column order and clear all column pinning.',
      label: 'Apply order & reset all pins',
    },
  },
  pinConflictOptions: {
    'move-column': {
      description:
        'Reorder the column to sit adjacent to the current pinned group',
      label: 'Move column next to pinned columns',
    },
    'pin-all-between': {
      description:
        'Extend the pinned zone by also pinning all columns in between',
      label: 'Pin all columns between edge and this column',
    },
    'pin-only': {
      description:
        'Pin this column in place without reordering any other columns',
      label: 'Pin without changing column order',
    },
  },
  pinning: {
    moveNextTo: (side: PinnedSide) =>
      `Move column next to ${side}-pinned columns`,
    orderConflictDragged:
      'Dragging this column broke the pinning layout. Pinned columns must stay at the edges. Choose how to proceed:',
    orderConflictSorted:
      'Reordering columns by sorting will move pinned columns out of their pinned positions. Choose how to proceed:',
    orderConflictTitle: 'Order & Pinning Conflict',
    pinConflictPrompt: ({
      column,
      side,
    }: {
      readonly column: string;
      readonly side: PinnedSide;
    }): ReactNode => (
      <>
        <strong>{column}</strong> is not adjacent to the {side}-pinned columns.
        Choose how to resolve this:
      </>
    ),
    pinConflictTitle: 'Pin Conflict',
    sidePrompt: (column: string): ReactNode => (
      <>
        Choose which side to pin <strong>{column}</strong> to:
      </>
    ),
    sideTitle: 'Pin Column',
    unpinConflictPrompt: ({
      column,
      side,
    }: {
      readonly column: string;
      readonly side: PinnedSide;
    }): ReactNode => (
      <>
        Unpinning <strong>{column}</strong> would leave a gap in the {side}
        -pinned columns. Choose how to resolve this:
      </>
    ),
    unpinConflictTitle: 'Unpin Conflict',
  },
  pinSideOptions: {
    'closest-edge': {
      description: 'Pin to the nearest edge based on column position',
      label: 'Closest edge',
    },
    left: {
      description: 'Pin this column to the left side of the table',
      label: 'Pin to the left',
    },
    right: {
      description: 'Pin this column to the right side of the table',
      label: 'Pin to the right',
    },
  },
  rolesScreen: {
    notGrantable: 'You cannot change this',
    permission: (({ action, resource }) =>
      `${action} ${resource}`) satisfies PermissionLabel,
    resource: 'Resource',
    retired: 'Retired',
    save: 'Save',
    systemRole: 'This role holds every permission and cannot be changed.',
    title: 'Permissions',
  },
  savedNotice: {
    link: 'See the result',
    message: 'Saved.',
  },
  select: {
    clearSearch: 'Clear search',
    deselectAll: 'Deselect All',
    empty: 'No options found',
    listLabel: 'Options',
    loaded: ({
      count,
      total,
    }: {
      readonly count: number;
      readonly total?: number;
    }) =>
      total === undefined ? `Loaded: ${count}` : `Loaded: ${count} / ${total}`,
    loading: 'Loading...',
    loadingMore: 'Loading more...',
    overflow: (count: number) => `+${count} more`,
    placeholder: 'Select...',
    searchPlaceholder: 'Search options...',
    selectAll: 'Select All',
    showAll: 'Show all options',
    showSelected: 'Show only selected options',
    showUnselected: 'Show only unselected options',
  },
  settingsPage: {
    densityHint:
      'How tall each part of a table is. A table that sets its own density, or one you changed in its settings, keeps that one.',
    description: 'Preferences in this page are global and apply to all tables.',
    groupFold: 'Default Group Fold',
    groupFoldHint:
      'Which way a group sits before anyone has opened or closed it.',
    groupingMode: 'Totals Mode',
    groupingModeHint:
      'Used when a table is grouped for the first time. A table already carrying a mode in its link keeps that one.',
    groupingTab: 'Grouping',
    headerSameAsRowsHint:
      'The column header row takes the same height as the rows.',
    navigationSize: 'Navbar Size',
    navigationSizeHint:
      'Controls the global navigation width and density across the app.',
    navigationStart: 'Collapsed/Expanded',
    navigationStartHint:
      'Determines the initial state of the navigation bar when the page loads.',
    navigationTab: 'Navigation',
    orderConflict: 'Order Conflict Preference',
    orderConflictHint:
      'Used when dragging a column creates an order and pinning conflict.',
    pinConflict: 'Pin Conflict Preference',
    pinConflictHint: 'Used when a pin action creates a contiguity conflict.',
    pinningTab: 'Pinning',
    pinSide: 'Pin Side Preference',
    pinSideHint:
      'Used when pinning a column. If set to Always ask, the pin side modal will be shown every time.',
    tableDisplayTab: 'Table Display',
    tablePanelTab: 'Table Panel',
    tabOrder: 'Settings Tabs Order',
    tabOrderHint:
      'The order every table settings panel opens its tabs in. It is set here and applies to every table.',
    title: 'Global Settings',
    titleSameAsRowsHint: 'The title bar follows the row density.',
    totalsPlacement: 'Totals Position',
    totalsPlacementHint:
      'Where a subtotal row sits relative to the rows it totals. Only applies with subtotals switched on.',
    unpinConflict: 'Unpin Conflict Preference',
    unpinConflictHint:
      'Used when unpinning a column would leave a gap in a pinned block.',
  },
  sidePanel: {
    close: 'Close drawer',
    label: 'Settings panel',
    pin: 'Pin drawer',
    resize: 'Resize panel',
    unpin: 'Unpin drawer',
  },
  sortDirections: {
    asc: 'asc',
    desc: 'desc',
  },
  table: {
    actions: 'Actions',
    addSort: 'Add another sort',
    allSettings: 'All settings',
    backToStartingSort: ({ column, others }: SortedByArgs) =>
      others === 0
        ? `Back to the starting order: ${column}`
        : `Back to the starting order: ${column} +${others}`,
    cannotGroup: (reason: string) => `Cannot group by this column: ${reason}.`,
    cannotHide: (reason: string) => `Cannot hide this column: ${reason}.`,
    cannotPin: (reason: string) => `Cannot pin this column: ${reason}.`,
    checked: 'Checked',
    clearFilters: 'Clear filters',
    clearGrouping: 'Clear grouping',
    clearOtherFilters: 'Clear other filters',
    clearSearch: 'Clear search',
    clearSort: 'Clear sorting',
    clearsWholeBand: (reason: string) =>
      `Clears every measure in the band: ${reason}.`,
    columnActions: (column: string) => `${column} column actions`,
    create: (record: string) => `Create ${record}`,
    dateFrom: (column: string) => `${column} from`,
    datesReversed: 'The first day is later than the last one.',
    dateTo: (column: string) => `${column} to`,
    delete: (record: string) => `Delete ${record}`,
    deleteConfirm: (record: string) =>
      `Are you sure you want to delete this ${record.toLowerCase()}?`,
    edit: (record: string) => `Edit ${record}`,
    empty: 'There are no records to show.',
    emptyFilters: 'No rows match these filters',
    emptyFiltersHint: 'Change the filters, or clear them.',
    emptyImageDescription:
      'An empty table sheet with a magnifying glass, indicating that no records matched.',
    emptyImageTitle: 'No data found',
    emptySearch: (search: string) => `No results for “${search}”`,
    emptySearchHint: 'Check the spelling, or clear the search.',
    filterLoadFailed: 'Failed to load filter data',
    groupedByColumn:
      'Already grouped by this column — use Remove This Group to drop it.',
    groupingByColumnRefused: (column: string) =>
      `Grouping by ${column} was refused`,
    groupingRefused: 'This grouping was refused',
    loadFailed: 'This table could not be loaded',
    loadingMore: 'Loading more...',
    loadMoreFailed: 'Failed to load more data',
    measureScope:
      'these functions are the measures of the column this one measures',
    moreFilters: (count: number) =>
      count === 1 ? '1 more filter' : `${count} more filters`,
    notSorted: 'Not sorted',
    quickFilters: 'Quick filters',
    record: 'Record',
    removeSort: (column: string) => `Remove the sort by ${column}`,
    resizeColumn: (column: string) => `Resize ${column} column`,
    retry: 'Retry',
    row: 'Row',
    rowActions: 'Row actions',
    rowActionsFor: (row: string) => `Row actions: ${row}`,
    rowCount: (count: number) => (count === 1 ? '1 row' : `${count} rows`),
    scrollArea: 'Table rows',
    settings: 'Table settings',
    shownRows: ({ shown, total }: ShownRowsArgs) =>
      total === 1 ? `${shown} of 1 row` : `${shown} of ${total} rows`,
    shownRowsShort: ({ shown, total }: ShownRowsArgs) => `${shown} of ${total}`,
    sortBy: 'Sort by',
    sortDirection: (direction: string) => `Sort direction: ${direction}`,
    sortDirectionOf: ({ column, direction }: SortDirectionOfArgs) =>
      `Sort direction of ${column}: ${direction}`,
    sortedBy: ({ column, others }: SortedByArgs) =>
      others === 0 ? `Sorted by ${column}` : `Sorted by ${column} +${others}`,
    sortPlace: ({ count, place }: SortPlaceArgs) =>
      `Sort order: ${place} of ${count}`,
    sortSigns: 'Sort signs in the headers',
    sortSignsInCards: 'Cards have no headers',
    sortThenBy: 'Then by',
    stateSaved: 'This table state has been updated successfully.',
    stateSavedTitle: 'Table updated',
    stateTooLarge:
      'This table state is too large to save safely. Remove some filters or sorting before applying the change.',
    stateTooLargeTitle: 'Table state too large',
    timedOut: 'This query took too long',
    unchecked: 'Unchecked',
    view: (record: string) => `View ${record}`,
    viewMode: 'View',
    viewModeHints: {
      adaptive: 'A table if it fits, cards if not',
      cards: 'Also when there is plenty of room',
      table: 'Even if you have to scroll sideways',
    },
    viewModes: { adaptive: 'Adaptive', cards: 'Cards', table: 'Table' },
    wholeBand: (reason: string) => `Applies to the whole band: ${reason}.`,
  },
  tableSettings: {
    activeFilters: (count: number) => `Active Filters ${toCount({ count })}`,
    addFilter: 'Add Filter',
    addSort: 'Add Sort Column',
    bordered: 'Bordered',
    columnLines: 'Column Lines',
    columnOrder: ({
      total,
      visible,
    }: {
      readonly total: number;
      readonly visible: number;
    }) =>
      `Column Order & Visibility ${toCount({ count: visible, limit: total })}`,
    columnOrderBySorting: 'Order by Sorting',
    columnOrderClear: 'Clear Order, Visibility & Pinning',
    columnOrderReset: 'Reset Order & Visibility',
    columnPlaceholder: 'Select a column...',
    columnsTab: 'Columns',
    columnWidths: 'Column Widths',
    density: 'Density',
    densityDefault: (density: string) => `Default (${density})`,
    densityHeaders: 'Column headers',
    densityHeadersHeight: (pixels: number) => `${pixels}px tall`,
    densityRows: 'Rows',
    densityRowsHeight: (pixels: number) => `${pixels}px rows`,
    densitySameAsRows: 'Same as rows',
    densityTitle: 'Title bar',
    details: 'Table Details',
    detailsTab: 'Details',
    displayTab: 'Display',
    filterBar: (args: ToCountArgs) => `Filters in the Bar ${toCount(args)}`,
    filterBarHint:
      'Choose the filters above the rows, and their order. A filter that is off can still be set in this tab.',
    filterBarReset: 'Reset Filter Bar',
    filtersClear: 'Clear Filters',
    filtersCollapseAll: 'Collapse All Filters',
    filtersEmpty: 'No filters applied. Add a filter above to start filtering.',
    filtersExpandAll: 'Expand All Filters',
    filtersReset: 'Reset Filters',
    filtersTab: 'Filters',
    generalTab: 'General',
    groupingTab: 'Grouping',
    initialPageSize: 'Initial Page Size',
    invalidFilter: 'Invalid',
    invalidFilters: 'Fix invalid filters before accepting table settings.',
    invalidFiltersTitle: 'Invalid filters',
    loadMorePageSize: 'Load More Page Size',
    lockedFilters: (count: number) => `Locked Filters ${toCount({ count })}`,
    lockedFiltersUnreadable:
      'These rows are restricted, and the link does not say what to.',
    numberOfColumns: 'Number of Columns',
    overscan: 'Overscan',
    persistenceKey: 'Persistence Key',
    pinColumn: 'Pin',
    prefetchEnabled: 'Prefetch Enabled',
    quickActions: 'Quick actions',
    quickActionsShow: 'Show quick actions in the gear',
    removeFilter: (column: string) => `Remove ${column} filter`,
    removeSort: (column: string) => `Remove ${column} sort`,
    resize: 'Resize table settings panel',
    rowHeight: 'Row Height',
    schemaName: 'Schema Name',
    showColumn: 'Show',
    sortBy: ({
      column,
      direction,
    }: {
      readonly column: string;
      readonly direction: 'asc' | 'desc';
    }) => `Sort ${column} ${direction === 'asc' ? 'ascending' : 'descending'}`,
    sortByColumnOrder: 'Sort by Column Order',
    sortingClear: 'Clear Sorting',
    sortingEmpty: 'No sorting applied. Add a column above to start sorting.',
    sortingReset: 'Reset Sorting',
    sortingTab: 'Sorting',
    sortOrder: (count: number) => `Sort Order ${toCount({ count })}`,
    sortSigns: 'Sort signs',
    striped: 'Striped',
    tableName: 'Table Name',
    threshold: 'Threshold',
    title: 'Table Settings',
    titleRow: 'Title',
    totalLoaded: 'Total Loaded',
    totalRecords: 'Total Records',
    widthHint:
      'Select a preset to adjust all column widths at once. Changes will be reflected after clicking Accept.',
    widthsReset: 'Reset to Default Widths',
    widthsToMax: 'Set All to Max Width',
    widthsToMin: 'Set All to Min Width',
  },
  textOperators: {
    contains: 'Contains',
    endsWith: 'Ends with',
    equals: 'Equals',
    notContains: 'Does not contain',
    notEquals: 'Does not equal',
    startsWith: 'Starts with',
  },
  totalsPlacementDescriptions: {
    first: 'A subtotal heads the rows it totals.',
    last: 'A subtotal closes the rows it totals.',
  },
  totalsPlacements: {
    first: 'Above their rows',
    last: 'Below their rows',
  },
  unpinConflictOptions: {
    'reorder-to-fill': {
      description:
        'Move remaining pinned columns together to keep them contiguous',
      label: 'Reorder to fill the gap',
    },
    'unpin-beyond': {
      description:
        'Also unpin columns between this one and the center of the table',
      label: 'Unpin this and columns beyond',
    },
  },
};
