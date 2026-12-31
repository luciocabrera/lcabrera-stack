import type { TranslationOverrides } from '@lcabrera/ui';

import { formatNumber } from '@lcabrera/utils/formatters/format-number.util';

type ToCountArgs = {
  readonly count: number;
  readonly limit?: number;
};

const write = (value: number) => formatNumber({ locale: 'es', value });

const toCount = ({ count, limit }: ToCountArgs) =>
  limit === undefined
    ? `(${write(count)})`
    : `(${write(count)}/${write(limit)})`;

const toSide = (side: 'left' | 'right') =>
  side === 'left' ? 'la izquierda' : 'la derecha';

export const translationsEs: TranslationOverrides = {
  aggregates: {
    avg: 'Promedio',
    boolAnd: 'Todos verdaderos',
    boolOr: 'Alguno verdadero',
    count: 'Cantidad',
    countDistinct: 'Cantidad de valores distintos',
    max: 'Máximo',
    min: 'Mínimo',
    sum: 'Suma',
  },
  alwaysAskOptions: {
    order: {
      description:
        'Seguir preguntando cada vez que el orden de las columnas rompa la fijación',
      label: 'Preguntar siempre',
    },
    pin: {
      description: 'Seguir preguntando cada vez que haya un conflicto al fijar',
      label: 'Preguntar siempre',
    },
    pinSide: {
      description: 'Seguir preguntando cada vez que se fije una columna',
      label: 'Preguntar siempre',
    },
    unpin: {
      description:
        'Seguir preguntando cada vez que haya un conflicto al desfijar',
      label: 'Preguntar siempre',
    },
  },
  chartAxisLabelSteps: {
    1: 'Todas las etiquetas',
    2: 'Una de cada 2 etiquetas',
    5: 'Una de cada 5 etiquetas',
  },
  chartChoices: {
    axisLabelStep: 'Etiquetas de las columnas',
    density: 'Densidad',
    points: 'Puntos',
    tickCount: 'Marcas del eje',
  },
  chartPoints: {
    always: 'Todos los puntos',
    auto: 'Automático',
    never: 'Solo los puntos con enlace',
  },
  charts: {
    missingValue: 'Sin valor',
    series: 'Serie',
    settings: (c) => `Configuración de ${c}`,
    show: 'Mostrar',
    x: 'x',
    y: 'y',
  },
  chartTickCounts: { 3: 'Pocas', 5: 'Estándar', 8: 'Muchas' },
  chartToggles: {
    hasLegend: 'Leyenda',
    hasMarkerLabels: 'Etiquetas de los marcadores',
    isConnected: 'Línea entre los puntos',
    isDataTableVisible: 'Tabla de datos',
  },
  columnGroupingRefusals: {
    'already-a-key': 'Esta columna ya es una clave de agrupación.',
    'column-exhausted':
      'Ya se aplicaron todas las funciones de esta columna. Quite una para agregar otra.',
    'count-distinct-spent': (limit) =>
      `Una agrupación admite como máximo ${limit} cantidades de valores distintos. Quite una para agregar esta.`,
    'key-cap-reached': (limit) =>
      `La agrupación admite ${limit} claves. Quite una para agregar esta columna.`,
    'not-offered': 'Esta columna no se puede usar en una agrupación.',
  },
  columnLayoutLocks: {
    'group-key':
      'una columna agrupada siempre se muestra y se fija a la izquierda',
    measure: 'una medida se fija igual que la columna que mide',
  },
  columnSettings: {
    dataType: 'Tipo de dato',
    detailsTab: 'Detalles',
    filter: 'Filtro de la columna',
    filterable: 'Se puede filtrar',
    filterClear: 'Borrar el filtro',
    filterReset: 'Restablecer el filtro',
    filterTab: 'Filtro',
    generalTab: 'General',
    key: 'Clave',
    label: 'Etiqueta',
    maxWidth: 'Ancho máximo',
    minWidth: 'Ancho mínimo',
    pinning: 'Fijación de la columna',
    pinningClear: 'Quitar la fijación',
    pinningReset: 'Restablecer la fijación',
    pinningTab: 'Fijación',
    resize: 'Cambiar el tamaño del panel de la columna',
    sortable: 'Se puede ordenar',
    sortDirection: 'Dirección del orden',
    sorting: 'Orden de la columna',
    sortingClear: 'Quitar el orden',
    sortingReset: 'Restablecer el orden',
    sortingTab: 'Orden',
    width: 'Ancho de la columna',
    widthHint:
      'Elija un ancho predefinido para esta columna. Los cambios se aplican al pulsar Aceptar.',
    widthReset: 'Restablecer el ancho predeterminado',
    widthToMax: 'Usar el ancho máximo',
    widthToMin: 'Usar el ancho mínimo',
  },
  commands: {
    clearAggregate: 'Sin agregación',
    clearGrouping: 'Quitar la agrupación',
    clearPinning: 'Quitar la fijación',
    clearSorting: 'Quitar el orden',
    collapseAllGroups: 'Contraer todos los grupos',
    collapseGroupLevel: 'Contraer este nivel',
    expandAllGroups: 'Expandir todos los grupos',
    expandGroupLevel: 'Expandir este nivel',
    groupByColumn: 'Agrupar por esta columna',
    hideColumn: 'Ocultar la columna',
    manageColumn: 'Administrar la columna',
    pinLeft: 'Fijar a la izquierda',
    pinRight: 'Fijar a la derecha',
    removeGroupKey: 'Quitar esta agrupación',
    resetColumnWidths: 'Restablecer los anchos de las columnas',
    sortAscending: 'Ascendente',
    sortDescending: 'Descendente',
  },
  common: {
    accept: 'Aceptar',
    add: 'Agregar',
    allSettings: 'Toda la configuración',
    cancel: 'Cancelar',
    clearAllSettings: 'Borrar toda la configuración',
    close: 'Cerrar',
    confirm: 'Confirmar',
    dismissNotification: 'Descartar la notificación',
    moveDown: (x) => `Bajar ${x}`,
    movedTo: ({ count, name, position }) => `${name}, ${position} de ${count}`,
    moveUp: (x) => `Subir ${x}`,
    no: 'No',
    none: 'Ninguno',
    pixels: (c) => `${c} píxeles`,
    remove: (x) => `Quitar ${x}`,
    resetAllSettings: 'Restablecer toda la configuración',
    sections: 'Secciones',
    settingsTabs: 'Pestañas de configuración',
    yes: 'Sí',
  },
  copy: {
    copied: 'Copiado',
    copiedTooltip: '¡Copiado!',
    copy: 'Copiar',
    rawJson: 'Copiar el JSON original',
  },
  dataTypes: {
    boolean: 'sí o no',
    currency: 'moneda',
    date: 'fecha',
    number: 'número',
    string: 'texto',
  },
  dateOperators: {
    after: 'Después de',
    before: 'Antes de',
    between: 'Entre',
    equals: 'Igual a',
    onOrAfter: 'Desde el',
    onOrBefore: 'Hasta el',
  },
  densities: {
    comfortable: 'Cómoda',
    compact: 'Compacta',
    dense: 'Densa',
    spacious: 'Espaciosa',
  },
  emptyOperators: { isEmpty: 'Está vacío', isNotEmpty: 'No está vacío' },
  errors: {
    home: 'Inicio',
    imageDescription: 'Dos bloques de datos con un enlace roto.',
    imageTitle: 'Error al obtener los datos',
    notification: 'Algo salió mal.',
    notificationTitle: 'Ocurrió un error',
    retry: 'Reintentar',
    rootMessage: 'Ocurrió un error inesperado.',
    rootTitle: '¡Vaya!',
    routeTitle: 'Ocurrió un error',
  },
  filters: {
    all: 'Todos',
    columnFiltered: (label) => `${label} ⚠️ (con filtro)`,
    false: 'Falso',
    max: 'Máx.',
    min: 'Mín.',
    notANumber: 'No es un número.',
    numberPlaceholder: 'Escriba un número...',
    operatorPlaceholder: 'Elija un operador...',
    rangeSeparator: 'a',
    textPlaceholder: 'Escriba un texto...',
    true: 'Verdadero',
  },
  form: {
    cancel: 'Cancelar',
    discardCancel: 'Seguir editando',
    discardConfirm: 'Descartar los cambios',
    discardDescription: 'Hay cambios sin guardar. Si sale ahora, los perderá.',
    discardTitle: '¿Descartar los cambios?',
    invalid: (field) => `${field} no es válido.`,
    notANumber: (field) => `${field} no es un número.`,
    required: (field) => `${field} es obligatorio.`,
    submit: 'Aceptar',
    toggleSection: 'Mostrar u ocultar la sección',
  },
  groupFoldDescriptions: {
    collapsed:
      'Cada grupo se abre contraído, así una tabla agrupada muestra primero sus filas de resumen.',
    expanded: 'Cada grupo se abre al cargar y muestra las filas que contiene.',
  },
  groupFolds: { collapsed: 'Empezar contraído', expanded: 'Empezar expandido' },
  grouping: {
    add: 'Agregar una agregación',
    addKey: 'Agregar una clave de agrupación',
    advancedTab: 'Avanzado',
    aggregateOf: ({ aggregate, column }) => `${aggregate} de ${column}`,
    aggregates: (count) => `Agregaciones ${toCount({ count })}`,
    aggregatesClear: 'Borrar las agregaciones',
    aggregatesEmpty:
      'No hay agregaciones. Cada grupo muestra cuántas filas contiene.',
    aggregatesReset: 'Restablecer las agregaciones',
    aggregatesTab: 'Agregaciones',
    choiceAggregateDescription: (aggregate) =>
      `Muestra una columna que resume cada grupo: ${aggregate.toLowerCase()}.`,
    choiceKey: 'Agrupar por esta columna',
    choiceKeyDescription:
      'Muestra la columna como clave, un nivel de la agrupación.',
    choicePrompt: (column) => (
      <>
        La agrupación decide qué columnas muestra la tabla. Agregue{' '}
        <strong>{column}</strong> como:
      </>
    ),
    choiceTitle: 'Mostrar la columna',
    clear: 'Borrar la agrupación',
    columnAxis: 'Eje de columnas',
    filteredAggregate: 'Filtrado: este total solo cuenta las filas filtradas',
    functionPlaceholder: 'Elija una función...',
    grandTotal: 'Total general',
    group: 'Grupo',
    keyLimit: (limit) =>
      `La agrupación admite ${limit} claves. Quite una para agregar otra.`,
    keys: (a) => `Claves de agrupación ${toCount(a)}`,
    keysClear: 'Borrar las claves de agrupación',
    keysEmpty:
      'No hay agrupación. Agregue una columna arriba para agrupar las filas.',
    keysEmptyLocked: 'No hay agrupación y no se puede cambiar aquí.',
    keysReset: 'Restablecer las claves de agrupación',
    keysTab: 'Claves de agrupación',
    noAggregate: 'Sin agregación',
    notInGrouping: (column) => `${column} no está en esta agrupación`,
    period: (column) => `Período de agrupación de ${column}`,
    periodRaw: 'Sin agrupar',
    remove: (aggregate) => `Quitar ${aggregate}`,
    removeKey: (column) => `Quitar la clave ${column}`,
    reset: 'Restablecer la agrupación',
    shareOfTotal: (percent) => `${percent} del total general`,
    shareOfTotalToggle: (aggregate) =>
      `Mostrar el porcentaje del total para ${aggregate}`,
    shareUnavailable: 'Porcentaje no disponible',
    subtotal: (group) => `Total de ${group}`,
    tabs: 'Pestañas de agrupación',
    totals: 'Totales',
    totalsPlacement: 'Posición de los totales',
  },
  groupingModeDescriptions: {
    flat: 'Solo agrupa filas. Cada grupo muestra sus propias medidas y nada más.',
    rollup: 'Agrega una fila de subtotal por nivel y un total general.',
  },
  groupingModes: { flat: 'Solo grupos', rollup: 'Grupos con subtotales' },
  groupKeyRefusals: {
    'no-equality-operator': 'la base de datos no puede comparar sus valores',
    'not-a-dimension': 'su tipo de dato no sirve como clave',
    'stats-unavailable': 'la base de datos aún no tiene estadísticas de ella',
    'too-many-distinct':
      'tiene demasiados valores distintos; filtre la tabla primero',
    'unique-ish': 'casi cada fila tiene su propio valor',
  },
  groupPeriods: { day: 'Día', month: 'Mes', quarter: 'Trimestre', year: 'Año' },
  navigation: {
    breadcrumb: 'Ruta de navegación',
    collapse: 'Contraer la navegación',
    darkMode: 'Modo oscuro',
    expand: 'Expandir la navegación',
    label: 'Navegación principal',
    lightMode: 'Modo claro',
    links: 'Enlaces de navegación',
    logOut: 'Cerrar sesión',
    systemMode: 'Modo del sistema',
    theme: 'Tema',
    title: 'Navegación',
  },
  navigationSizeOptions: {
    compact: {
      description: 'Los iconos más pequeños y el menor espacio',
      label: 'Compacta',
    },
    large: { description: 'Iconos más grandes y más espacio', label: 'Grande' },
    medium: {
      description: 'Tamaño y espacio predeterminados',
      label: 'Mediana',
    },
    small: {
      description: 'Iconos más pequeños y menos espacio',
      label: 'Pequeña',
    },
  },
  navigationStartOptions: {
    collapsed: {
      description:
        'La barra de navegación empieza contraída al cargar la página',
      label: 'Empezar contraída',
    },
    expanded: {
      description:
        'La barra de navegación empieza expandida al cargar la página',
      label: 'Empezar expandida',
    },
  },
  numberOperators: {
    between: 'Entre',
    equals: 'Igual a',
    greaterThan: 'Mayor que',
    greaterThanOrEqual: 'Mayor o igual que',
    lessThan: 'Menor que',
    lessThanOrEqual: 'Menor o igual que',
    notEquals: 'Distinto de',
  },
  orderConflictOptions: {
    'pin-to-match-order': {
      description:
        'Mueve las columnas fijadas a los bordes para conservar el nuevo orden y la fijación.',
      label: 'Aplicar el orden y conservar todas las columnas fijadas',
    },
    'remove-conflicting-pins': {
      description:
        'Aplica el nuevo orden y quita la fijación que ya no coincide.',
      label: 'Aplicar el orden y quitar las fijaciones en conflicto',
    },
    'reset-all-pins': {
      description:
        'Aplica el nuevo orden y quita la fijación de todas las columnas.',
      label: 'Aplicar el orden y quitar toda la fijación',
    },
  },
  pinConflictOptions: {
    'move-column': {
      description: 'Reordena la columna para que quede junto al grupo fijado',
      label: 'Mover la columna junto a las columnas fijadas',
    },
    'pin-all-between': {
      description: 'Amplía la zona fijada con todas las columnas intermedias',
      label: 'Fijar todas las columnas entre el borde y esta columna',
    },
    'pin-only': {
      description: 'Fija esta columna en su lugar sin reordenar las demás',
      label: 'Fijar sin cambiar el orden de las columnas',
    },
  },
  pinning: {
    moveNextTo: (side) =>
      `Mover junto a las columnas fijadas a ${toSide(side)}`,
    orderConflictDragged:
      'Mover esta columna rompió la fijación. Las columnas fijadas deben quedar en los bordes. Elija qué hacer:',
    orderConflictSorted:
      'Este orden saca las columnas fijadas de su lugar. Elija qué hacer:',
    orderConflictTitle: 'Conflicto entre orden y fijación',
    pinConflictPrompt: ({ column, side }) => (
      <>
        <strong>{column}</strong> no está junto a las columnas fijadas a{' '}
        {toSide(side)}. Elija qué hacer:
      </>
    ),
    pinConflictTitle: 'Conflicto al fijar',
    sidePrompt: (column) => (
      <>
        Elija a qué lado fijar <strong>{column}</strong>:
      </>
    ),
    sideTitle: 'Fijar la columna',
    unpinConflictPrompt: ({ column, side }) => (
      <>
        Desfijar <strong>{column}</strong> deja un hueco en las columnas fijadas
        a {toSide(side)}. Elija qué hacer:
      </>
    ),
    unpinConflictTitle: 'Conflicto al desfijar',
  },
  pinSideOptions: {
    'closest-edge': {
      description: 'Fijar al borde más cercano según la posición de la columna',
      label: 'Borde más cercano',
    },
    left: {
      description: 'Fijar esta columna al lado izquierdo de la tabla',
      label: 'Fijar a la izquierda',
    },
    right: {
      description: 'Fijar esta columna al lado derecho de la tabla',
      label: 'Fijar a la derecha',
    },
  },
  select: {
    clearSearch: 'Borrar la búsqueda',
    deselectAll: 'Deseleccionar todo',
    empty: 'No se encontraron opciones',
    listLabel: 'Opciones',
    loaded: ({ count, total }) =>
      total === undefined
        ? `Cargadas: ${write(count)}`
        : `Cargadas: ${write(count)} / ${write(total)}`,
    loading: 'Cargando...',
    loadingMore: 'Cargando más...',
    overflow: (count) => `+${write(count)} más`,
    placeholder: 'Seleccione...',
    searchPlaceholder: 'Buscar opciones...',
    selectAll: 'Seleccionar todo',
    showAll: 'Mostrar todas las opciones',
    showSelected: 'Mostrar solo las seleccionadas',
    showUnselected: 'Mostrar solo las no seleccionadas',
  },
  settingsPage: {
    densityHint:
      'La altura de cada parte de una tabla. Una tabla con su propia densidad conserva la suya.',
    description:
      'Las preferencias de esta página son globales y se aplican a todas las tablas.',
    groupFold: 'Estado inicial de los grupos',
    groupFoldHint:
      'Cómo aparece un grupo antes de que alguien lo abra o lo cierre.',
    groupingMode: 'Modo de los totales',
    groupingModeHint: 'Se usa la primera vez que se agrupa una tabla.',
    groupingTab: 'Agrupación',
    headerSameAsRowsHint:
      'La fila de encabezados toma la misma altura que las filas.',
    navigationSize: 'Tamaño de la barra de navegación',
    navigationSizeHint:
      'Controla el ancho y la densidad de la navegación en toda la aplicación.',
    navigationStart: 'Contraída o expandida',
    navigationStartHint:
      'Determina el estado inicial de la barra de navegación al cargar la página.',
    navigationTab: 'Navegación',
    orderConflict: 'Preferencia para conflictos de orden',
    orderConflictHint:
      'Se usa cuando arrastrar una columna crea un conflicto entre el orden y la fijación.',
    pinConflict: 'Preferencia para conflictos al fijar',
    pinConflictHint:
      'Se usa cuando fijar una columna crea un conflicto de contigüidad.',
    pinningTab: 'Fijación de columnas',
    pinSide: 'Preferencia de lado al fijar',
    pinSideHint: 'Se usa al fijar una columna.',
    tableDisplayTab: 'Presentación de las tablas',
    tablePanelTab: 'Panel de las tablas',
    tabOrder: 'Orden de las pestañas de configuración',
    tabOrderHint: 'El orden en que cada panel abre sus pestañas.',
    title: 'Configuración global',
    titleSameAsRowsHint: 'La barra de título sigue la densidad de las filas.',
    totalsPlacement: 'Posición de los totales',
    totalsPlacementHint:
      'Dónde queda una fila de subtotal respecto a las filas que suma.',
    unpinConflict: 'Preferencia para conflictos al desfijar',
    unpinConflictHint:
      'Se usa cuando desfijar una columna deja un hueco en el bloque fijado.',
  },
  sidePanel: {
    close: 'Cerrar el panel',
    label: 'Panel de configuración',
    pin: 'Fijar el panel',
    resize: 'Cambiar el tamaño del panel',
    unpin: 'Desfijar el panel',
  },
  sortDirections: { asc: 'asc.', desc: 'desc.' },
  table: {
    actions: 'Acciones',
    addSort: 'Añadir otro orden',
    allSettings: 'Toda la configuración',
    backToStartingSort: ({ column, others }) =>
      others === 0
        ? `Volver al orden inicial: ${column}`
        : `Volver al orden inicial: ${column} +${others}`,
    cannotGroup: (reason) => `No se puede agrupar por esta columna: ${reason}.`,
    cannotHide: (reason) => `No se puede ocultar esta columna: ${reason}.`,
    cannotPin: (reason) => `No se puede fijar esta columna: ${reason}.`,
    checked: 'Marcado',
    clearFilters: 'Borrar los filtros',
    clearGrouping: 'Quitar la agrupación',
    clearOtherFilters: 'Borrar los otros filtros',
    clearSearch: 'Borrar la búsqueda',
    clearSort: 'Quitar el orden',
    clearsWholeBand: (reason) =>
      `Quita todas las medidas del grupo de columnas: ${reason}.`,
    columnActions: (c) => `Acciones de la columna ${c}`,
    create: (r) => `Crear ${r.toLowerCase()}`,
    dateFrom: (column) => `${column} desde`,
    datesReversed: 'El primer día es posterior al último.',
    dateTo: (column) => `${column} hasta`,
    delete: (record) => `Eliminar ${record.toLowerCase()}`,
    deleteConfirm: (record) =>
      `¿Seguro que quiere eliminar este registro (${record.toLowerCase()})?`,
    edit: (record) => `Editar ${record.toLowerCase()}`,
    empty: 'No hay registros para mostrar.',
    emptyFilters: 'Ninguna fila coincide con estos filtros',
    emptyFiltersHint: 'Cambie los filtros o bórrelos.',
    emptyImageDescription:
      'Una tabla vacía con una lupa: ningún registro coincide.',
    emptyImageTitle: 'No hay datos',
    emptySearch: (search) => `Sin resultados para «${search}»`,
    emptySearchHint: 'Revise la ortografía o borre la búsqueda.',
    filterLoadFailed: 'No se pudieron cargar los datos del filtro',
    groupedByColumn:
      'Ya está agrupado por esta columna. Use Quitar esta agrupación para quitarla.',
    groupingByColumnRefused: (column) => `No se pudo agrupar por ${column}`,
    groupingRefused: 'No se pudo aplicar esta agrupación',
    loadFailed: 'No se pudo cargar esta tabla',
    loadingMore: 'Cargando más...',
    loadMoreFailed: 'No se pudieron cargar más datos',
    measureScope: 'estas funciones son las medidas de la columna que esta mide',
    moreFilters: (count) =>
      count === 1 ? '1 filtro más' : `${count} filtros más`,
    notSorted: 'Sin ordenar',
    quickFilters: 'Filtros rápidos',
    record: 'Registro',
    removeSort: (column) => `Quitar el orden por ${column}`,
    resizeColumn: (column) => `Cambiar el ancho de ${column}`,
    retry: 'Reintentar',
    row: 'Fila',
    rowActions: 'Acciones de la fila',
    rowActionsFor: (row) => `Acciones de la fila: ${row}`,
    rowCount: (count) => (count === 1 ? '1 fila' : `${count} filas`),
    scrollArea: 'Filas de la tabla',
    settings: 'Configuración de la tabla',
    shownRows: ({ shown, total }) =>
      total === 1 ? `${shown} de 1 fila` : `${shown} de ${total} filas`,
    shownRowsShort: ({ shown, total }) => `${shown} de ${total}`,
    sortBy: 'Ordenar por',
    sortDirection: (direction) => `Dirección del orden: ${direction}`,
    sortDirectionOf: ({ column, direction }) =>
      `Dirección del orden de ${column}: ${direction}`,
    sortedBy: ({ column, others }) =>
      others === 0
        ? `Ordenado por ${column}`
        : `Ordenado por ${column} +${others}`,
    sortPlace: ({ count, place }) => `Orden: ${place} de ${count}`,
    sortSigns: 'Signos de orden en los encabezados',
    sortSignsInCards: 'Las tarjetas no tienen encabezados',
    sortThenBy: 'Después por',
    stateSaved: 'La configuración de la tabla se guardó.',
    stateSavedTitle: 'Tabla actualizada',
    stateTooLarge:
      'La configuración es demasiado grande para guardarla. Quite algunos filtros u órdenes.',
    stateTooLargeTitle: 'Configuración demasiado grande',
    timedOut: 'La consulta tardó demasiado',
    unchecked: 'Sin marcar',
    view: (record) => `Ver ${record.toLowerCase()}`,
    viewMode: 'Vista',
    viewModeHints: {
      adaptive: 'Tabla si cabe, tarjetas si no',
      cards: 'También cuando sobra espacio',
      table: 'Aunque haya que desplazarse hacia los lados',
    },
    viewModes: { adaptive: 'Adaptable', cards: 'Tarjetas', table: 'Tabla' },
    wholeBand: (reason) => `Se aplica a todo el grupo de columnas: ${reason}.`,
  },
  tableSettings: {
    activeFilters: (count) => `Filtros activos ${toCount({ count })}`,
    addFilter: 'Agregar un filtro',
    addSort: 'Agregar una columna de orden',
    bordered: 'Con bordes',
    columnLines: 'Con líneas entre columnas',
    columnOrder: ({ total, visible }) =>
      `Orden y visibilidad de las columnas ${toCount({ count: visible, limit: total })}`,
    columnOrderBySorting: 'Ordenar según la clasificación',
    columnOrderClear: 'Borrar el orden, la visibilidad y la fijación',
    columnOrderReset: 'Restablecer el orden y la visibilidad',
    columnPlaceholder: 'Elija una columna...',
    columnsTab: 'Columnas',
    columnWidths: 'Anchos de las columnas',
    density: 'Densidad',
    densityDefault: (d) => `Predeterminada (${d})`,
    densityHeaders: 'Encabezados de las columnas',
    densityHeadersHeight: (p) => `${p}px de alto`,
    densityRows: 'Filas',
    densityRowsHeight: (p) => `filas de ${p}px`,
    densitySameAsRows: 'Igual que las filas',
    densityTitle: 'Barra de título',
    details: 'Detalles de la tabla',
    detailsTab: 'Detalles',
    displayTab: 'Presentación',
    filterBar: (args) => `Filtros en la barra ${toCount(args)}`,
    filterBarHint:
      'Elija los filtros sobre las filas y su orden. Un filtro apagado se puede seguir usando en esta pestaña.',
    filterBarReset: 'Restablecer la barra de filtros',
    filtersClear: 'Borrar los filtros',
    filtersCollapseAll: 'Contraer todos los filtros',
    filtersEmpty: 'No hay filtros. Agregue uno arriba para empezar a filtrar.',
    filtersExpandAll: 'Expandir todos los filtros',
    filtersReset: 'Restablecer los filtros',
    filtersTab: 'Filtros',
    generalTab: 'General',
    groupingTab: 'Agrupación',
    initialPageSize: 'Tamaño de la primera página',
    invalidFilter: 'No válido',
    invalidFilters: 'Corrija los filtros no válidos antes de aceptar.',
    invalidFiltersTitle: 'Filtros no válidos',
    loadMorePageSize: 'Filas por carga adicional',
    lockedFilters: (count) => `Filtros bloqueados ${toCount({ count })}`,
    lockedFiltersUnreadable:
      'Estas filas están restringidas, y el enlace no dice a qué.',
    numberOfColumns: 'Número de columnas',
    overscan: 'Filas de margen',
    persistenceKey: 'Clave de persistencia',
    pinColumn: 'Fijar',
    prefetchEnabled: 'Carga anticipada',
    quickActions: 'Acciones rápidas',
    quickActionsShow: 'Mostrar acciones rápidas en el engranaje',
    removeFilter: (column) => `Quitar el filtro ${column}`,
    removeSort: (column) => `Quitar el orden ${column}`,
    resize: 'Cambiar el tamaño del panel de la tabla',
    rowHeight: 'Alto de las filas',
    schemaName: 'Nombre del esquema',
    showColumn: 'Mostrar',
    sortBy: ({ column, direction }) =>
      `Orden de ${column}: ${direction === 'asc' ? 'ascendente' : 'descendente'}`,
    sortByColumnOrder: 'Ordenar según las columnas',
    sortingClear: 'Borrar el orden',
    sortingEmpty: 'No hay orden. Agregue una columna arriba.',
    sortingReset: 'Restablecer el orden',
    sortingTab: 'Orden',
    sortOrder: (count) => `Criterios de orden ${toCount({ count })}`,
    sortSigns: 'Signos de orden',
    striped: 'Con franjas',
    tableName: 'Nombre de la tabla',
    threshold: 'Umbral',
    title: 'Configuración de la tabla',
    titleRow: 'Título',
    totalLoaded: 'Filas cargadas',
    totalRecords: 'Filas en total',
    widthHint: 'Elija un ancho para todas las columnas a la vez.',
    widthsReset: 'Restablecer los anchos predeterminados',
    widthsToMax: 'Usar el ancho máximo en todas',
    widthsToMin: 'Usar el ancho mínimo en todas',
  },
  textOperators: {
    contains: 'Contiene',
    endsWith: 'Termina con',
    equals: 'Igual a',
    notContains: 'No contiene',
    notEquals: 'Distinto de',
    startsWith: 'Empieza con',
  },
  totalsPlacementDescriptions: {
    first: 'El subtotal va antes de las filas que suma.',
    last: 'El subtotal va después de las filas que suma.',
  },
  totalsPlacements: {
    first: 'Encima de sus filas',
    last: 'Debajo de sus filas',
  },
  unpinConflictOptions: {
    'reorder-to-fill': {
      description:
        'Junta las columnas fijadas restantes para que sigan contiguas',
      label: 'Reordenar para llenar el hueco',
    },
    'unpin-beyond': {
      description:
        'También desfija las columnas entre esta y el centro de la tabla',
      label: 'Desfijar esta columna y las siguientes',
    },
  },
};
