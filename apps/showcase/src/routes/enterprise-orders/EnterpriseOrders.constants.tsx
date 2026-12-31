import type {
  TableCellPalette,
  TableColumn,
  TableCrudConfig,
} from '@lcabrera/ui/components/Table/Table.types';

import { createBasicColumn } from '@lcabrera/ui/components/Table/utils';
import { createStaticFilterOptions } from '@lcabrera/ui/utils/filters';

import type { EnterpriseOrderTableRow } from './config';

export const TITLE = {
  plural: 'Enterprise Orders',
  singular: 'Order',
};
export const TABLE_NAME = 'enterprise_orders';
export const SCHEMA_NAME = 'public';

export const PERSISTENCE_KEY = 'enterprise-orders-table';

export const GROUP_DETAILS_PERSISTENCE_KEY = 'enterprise-orders-group-table';

export const DELETE_ACTION_PATH = '/_action/enterprise-orders/delete';

export const CRUD: TableCrudConfig = {
  create: true,
  delete: true,
  isNested: true,
  read: true,
  update: true,
};

export const CELL_PALETTE: TableCellPalette = {
  held: {
    dark: { background: 'oklch(0.5 0.12 300)', text: 'oklch(0.97 0.01 300)' },
    light: { background: 'oklch(0.72 0.12 300)', text: 'oklch(0.22 0.04 300)' },
  },
};

export const COLUMNS: TableColumn<EnterpriseOrderTableRow>[] = [
  createBasicColumn({
    dataType: 'number',
    isPrimaryKey: true,
    key: 'order_id',
    label: 'Order ID',
    maxWidth: 120,
    minWidth: 90,
  }),
  createBasicColumn({
    dataType: 'string',
    key: 'order_number',
    label: 'Order #',
    maxWidth: 180,
    minWidth: 130,
  }),
  createBasicColumn({
    dataType: 'date',
    key: 'order_date',
    label: 'Order Date',
    maxWidth: 150,
    minWidth: 120,
  }),
  {
    cell: {
      kind: 'badge',
      params: {
        rules: [
          { equals: 'Delivered', tone: 'success' },
          { equals: 'Shipped', tone: 'info' },
          { equals: 'Processing', tone: 'info' },
          { equals: 'Pending', tone: 'warning' },
          { equals: 'On Hold', tone: 'held' },
          { equals: 'Cancelled', tone: 'error' },
          { equals: 'Refunded', tone: 'error' },
          { equals: 'Returned', tone: 'error' },
        ],
      },
    },
    dataType: 'string',
    ...createStaticFilterOptions<EnterpriseOrderTableRow>([
      'Cancelled',
      'Delivered',
      'On Hold',
      'Pending',
      'Processing',
      'Refunded',
      'Returned',
      'Shipped',
    ]),
    key: 'order_status',
    label: 'Status',
    maxWidth: 150,
    minWidth: 110,
  },
  {
    dataType: 'string',
    ...createStaticFilterOptions<EnterpriseOrderTableRow>([
      'Critical',
      'High',
      'Low',
      'Normal',
      'Urgent',
    ]),
    key: 'priority',
    label: 'Priority',
    maxWidth: 130,
    minWidth: 100,
  },
  createBasicColumn({
    dataType: 'string',
    key: 'customer_name',
    label: 'Customer',
    maxWidth: 250,
    minWidth: 150,
  }),
  createBasicColumn({
    dataType: 'string',
    key: 'customer_email',
    label: 'Email',
    maxWidth: 280,
    minWidth: 180,
  }),
  createBasicColumn({
    dataType: 'string',
    key: 'customer_type',
    label: 'Customer Type',
    maxWidth: 180,
    minWidth: 130,
  }),
  createBasicColumn({
    dataType: 'boolean',
    key: 'is_vip_customer',
    label: 'VIP',
    maxWidth: 100,
    minWidth: 70,
  }),
  createBasicColumn({
    dataType: 'number',
    key: 'loyalty_points',
    label: 'Loyalty Points',
    maxWidth: 150,
    minWidth: 120,
  }),
  createBasicColumn({
    dataType: 'currency',
    key: 'total_amount',
    label: 'Total Amount',
    maxWidth: 180,
    minWidth: 130,
  }),
  createBasicColumn({
    dataType: 'currency',
    key: 'subtotal',
    label: 'Subtotal',
    maxWidth: 150,
    minWidth: 110,
  }),
  createBasicColumn({
    dataType: 'currency',
    key: 'tax_amount',
    label: 'Tax',
    maxWidth: 130,
    minWidth: 100,
  }),
  createBasicColumn({
    dataType: 'currency',
    key: 'shipping_cost',
    label: 'Shipping',
    maxWidth: 130,
    minWidth: 100,
  }),
  createBasicColumn({
    dataType: 'currency',
    key: 'discount_amount',
    label: 'Discount',
    maxWidth: 130,
    minWidth: 100,
  }),
  {
    dataType: 'string',
    ...createStaticFilterOptions<EnterpriseOrderTableRow>([
      'Cancelled',
      'Failed',
      'Paid',
      'Partially Paid',
      'Pending',
      'Refunded',
    ]),
    key: 'payment_status',
    label: 'Payment Status',
    maxWidth: 160,
    minWidth: 130,
  },
  {
    dataType: 'string',
    ...createStaticFilterOptions<EnterpriseOrderTableRow>([
      'Bank Transfer',
      'Cash',
      'Check',
      'Credit Card',
      'Cryptocurrency',
      'Debit Card',
      'PayPal',
    ]),
    key: 'payment_method',
    label: 'Payment Method',
    maxWidth: 180,
    minWidth: 140,
  },
  createBasicColumn({
    dataType: 'string',
    key: 'product_category',
    label: 'Category',
    maxWidth: 220,
    minWidth: 140,
  }),
  createBasicColumn({
    dataType: 'string',
    key: 'product_subcategory',
    label: 'Subcategory',
    maxWidth: 180,
    minWidth: 130,
  }),
  createBasicColumn({
    dataType: 'number',
    key: 'quantity',
    label: 'Quantity',
    maxWidth: 120,
    minWidth: 90,
  }),
  createBasicColumn({
    dataType: 'currency',
    key: 'unit_price',
    label: 'Unit Price',
    maxWidth: 150,
    minWidth: 110,
  }),
  createBasicColumn({
    dataType: 'string',
    key: 'shipping_city',
    label: 'Ship City',
    maxWidth: 180,
    minWidth: 120,
  }),
  createBasicColumn({
    dataType: 'string',
    key: 'shipping_state',
    label: 'Ship State',
    maxWidth: 150,
    minWidth: 110,
  }),
  createBasicColumn({
    dataType: 'string',
    key: 'shipping_country',
    label: 'Ship Country',
    maxWidth: 180,
    minWidth: 130,
  }),
  createBasicColumn({
    dataType: 'string',
    key: 'carrier',
    label: 'Carrier',
    maxWidth: 150,
    minWidth: 100,
  }),
  createBasicColumn({
    dataType: 'string',
    key: 'warehouse_location',
    label: 'Warehouse',
    maxWidth: 180,
    minWidth: 130,
  }),
  createBasicColumn({
    dataType: 'boolean',
    key: 'is_rush_order',
    label: 'Rush',
    maxWidth: 90,
    minWidth: 70,
  }),
  createBasicColumn({
    dataType: 'boolean',
    key: 'is_gift',
    label: 'Gift',
    maxWidth: 90,
    minWidth: 70,
  }),
  createBasicColumn({
    dataType: 'number',
    key: 'customer_rating',
    label: 'Rating',
    maxWidth: 110,
    minWidth: 80,
  }),
  createBasicColumn({
    dataType: 'date',
    key: 'delivery_date',
    label: 'Delivery Date',
    maxWidth: 150,
    minWidth: 130,
  }),
  createBasicColumn({
    dataType: 'date',
    key: 'shipped_date',
    label: 'Shipped Date',
    maxWidth: 150,
    minWidth: 130,
  }),
];
