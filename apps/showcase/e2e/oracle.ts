import { Client } from 'pg';

type CountRow = {
  readonly count: number;
};

type OrderFilter =
  | { readonly prefix: string; readonly type: 'orderNumberStartsWith' }
  | { readonly type: 'gift' }
  | { readonly type: 'orderDateAfter'; readonly value: string }
  | { readonly type: 'orderNumberEquals'; readonly value: string }
  | { readonly type: 'priorityEquals'; readonly value: string }
  | { readonly type: 'quantityGreaterThan'; readonly value: number }
  | { readonly type: 'statusEquals'; readonly value: string };

type OrderNumberRow = {
  readonly order_number: string;
};

type OrderSort =
  | 'dateDescQuantityAsc'
  | 'orderDateDesc'
  | 'orderIdAsc'
  | 'orderIdDesc'
  | 'quantityDesc';

type ReadOrderSampleArgs = {
  readonly filters?: readonly OrderFilter[];
  readonly sort?: OrderSort;
};

const requireEnv = (name: string, value: string | undefined) => {
  if (value === undefined || value === '') {
    throw new Error(`Missing ${name} for the table oracle`);
  }

  return value;
};

const readDatabaseSettings = () => {
  const port = Number(process.env.DB_PORT);

  if (!Number.isSafeInteger(port) || port <= 0) {
    throw new TypeError('DB_PORT must be an integer');
  }

  return {
    database: requireEnv('DB_NAME', process.env.DB_NAME),
    host: requireEnv('DB_HOST', process.env.DB_HOST),
    password: requireEnv('DB_PASSWORD', process.env.DB_PASSWORD),
    port,
    user: requireEnv('DB_USER', process.env.DB_USER),
  };
};

const withClient = async <T>(run: (client: Client) => Promise<T>) => {
  const client = new Client(readDatabaseSettings());
  await client.connect();

  try {
    return await run(client);
  } finally {
    await client.end();
  }
};

const sortSql = (sort: OrderSort) => {
  switch (sort) {
    case 'dateDescQuantityAsc': {
      return 'order_date DESC, quantity ASC, order_id ASC';
    }
    case 'orderDateDesc': {
      return 'order_date DESC, order_id ASC';
    }
    case 'orderIdAsc': {
      return 'order_id ASC';
    }
    case 'orderIdDesc': {
      return 'order_id DESC';
    }
    case 'quantityDesc': {
      return 'quantity DESC, order_id ASC';
    }
    default: {
      const unexpected: never = sort;
      throw new Error(`Unexpected sort ${String(unexpected)}`);
    }
  }
};

const compileFilter = (filter: OrderFilter, index: number) => {
  switch (filter.type) {
    case 'gift': {
      return { clause: 'is_gift IS TRUE', values: [] };
    }
    case 'orderDateAfter': {
      return { clause: `order_date > $${index}`, values: [filter.value] };
    }
    case 'orderNumberEquals': {
      return { clause: `order_number = $${index}`, values: [filter.value] };
    }
    case 'orderNumberStartsWith': {
      return {
        clause: `order_number ILIKE $${index}`,
        values: [`${filter.prefix}%`],
      };
    }
    case 'priorityEquals': {
      return { clause: `priority = $${index}`, values: [filter.value] };
    }
    case 'quantityGreaterThan': {
      return { clause: `quantity > $${index}`, values: [filter.value] };
    }
    case 'statusEquals': {
      return { clause: `order_status = $${index}`, values: [filter.value] };
    }
    default: {
      const unexpected: never = filter;
      throw new Error(`Unexpected filter ${String(unexpected)}`);
    }
  }
};

const compileFilters = (filters: readonly OrderFilter[]) => {
  const clauses: string[] = [];
  const values: unknown[] = [];

  for (const filter of filters) {
    const compiled = compileFilter(filter, values.length + 1);
    clauses.push(compiled.clause);

    for (const value of compiled.values) {
      values.push(value);
    }
  }

  return { clauses, values };
};

type OrderDaysRow = {
  readonly customerSince: string;
  readonly deliveryDate: string;
  readonly orderDate: string;
  readonly paymentDate: string;
  readonly shippedDate: string;
};

export const readCustomerName = (orderNumber: string) =>
  withClient(async (client) => {
    const result = await client.query<{ readonly name: string }>(
      'SELECT customer_name AS name FROM enterprise_orders WHERE order_number = $1',
      [orderNumber],
    );

    return result.rows[0]?.name;
  });

export const writeCustomerName = (orderNumber: string, name: string) =>
  withClient((client) =>
    client.query(
      'UPDATE enterprise_orders SET customer_name = $2 WHERE order_number = $1',
      [orderNumber, name],
    ),
  );

export const withLockedOrder = <T>(
  orderNumber: string,
  run: () => Promise<T>,
) =>
  withClient(async (client) => {
    await client.query('BEGIN');
    await client.query(
      'SELECT 1 FROM enterprise_orders WHERE order_number = $1 FOR UPDATE',
      [orderNumber],
    );

    try {
      return await run();
    } finally {
      await client.query('ROLLBACK');
    }
  });

export const readOrderDays = (orderId: number) =>
  withClient(async (client) => {
    const result = await client.query<OrderDaysRow>(
      `SELECT customer_since::text AS "customerSince",
              COALESCE(delivery_date::text, '') AS "deliveryDate",
              order_date::text AS "orderDate",
              COALESCE(payment_date::text, '') AS "paymentDate",
              COALESCE(shipped_date::text, '') AS "shippedDate"
         FROM enterprise_orders WHERE order_id = $1`,
      [orderId],
    );
    const row = result.rows[0];

    if (row === undefined) throw new Error(`No order ${String(orderId)}`);

    return row;
  });

export const readOrderDates = (orderNumbers: readonly string[]) =>
  withClient(async (client) => {
    const result = await client.query<{
      readonly day: string;
      readonly orderNumber: string;
    }>(
      `SELECT order_number AS "orderNumber", order_date::text AS day
         FROM enterprise_orders WHERE order_number = ANY($1)`,
      [orderNumbers],
    );

    return Object.fromEntries(
      result.rows.map(({ day, orderNumber }) => [orderNumber, day]),
    );
  });

export const readDeliveredOrderId = () =>
  withClient(async (client) => {
    const result = await client.query<{ readonly id: number }>(
      `SELECT order_id AS id FROM enterprise_orders
        WHERE num_nulls(delivery_date, payment_date, shipped_date) = 0
        ORDER BY order_id LIMIT 1`,
    );
    const row = result.rows[0];

    if (row === undefined) throw new Error('No order has all of its dates');

    return row.id;
  });

export const readOrderSample = async ({
  filters = [],
  sort = 'orderIdAsc',
}: ReadOrderSampleArgs = {}) => {
  const { clauses, values } = compileFilters(filters);
  const where = clauses.length === 0 ? '' : `WHERE ${clauses.join(' AND ')}`;

  return withClient(async (client) => {
    const countResult = await client.query<CountRow>(
      `SELECT count(*)::int AS count FROM enterprise_orders ${where}`,
      values,
    );
    const rowResult = await client.query<OrderNumberRow>(
      `SELECT order_number FROM enterprise_orders ${where} ORDER BY ${sortSql(sort)} LIMIT 1`,
      values,
    );
    const countRow = countResult.rows[0];

    if (countRow === undefined) {
      throw new Error('enterprise_orders count returned no row');
    }

    return {
      count: Number(countRow.count),
      orderNumber: rowResult.rows[0]?.order_number,
    };
  });
};
