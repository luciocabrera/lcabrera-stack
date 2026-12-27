import { expect, it } from 'vite-plus/test';

import { buildStoredOrder } from '../config/enterpriseOrders.fixtures';
import { toOrderFormValues } from './toOrderFormValues.util';

it('fills every field of the form from its own column, an empty one as an empty text', () => {
  expect(toOrderFormValues(buildStoredOrder())).toStrictEqual({
    balance_due: 149.4,
    billing_address_line1: '221B Baker Street',
    billing_city: 'London',
    billing_country: 'UK',
    billing_postal_code: 'NW1 6XE',
    billing_state: 'Greater London',
    carrier: 'FedEx',
    created_at: '2024-03-04 10:00:00',
    customer_email: 'ada@example.com',
    customer_id: 42,
    customer_name: 'Ada Lovelace',
    customer_phone: '+1 (555) 123-4567',
    customer_rating: 5,
    customer_since: '2020-01-01',
    customer_type: 'Individual',
    delivery_date: '',
    discount_amount: 20,
    discount_percentage: 10,
    estimated_delivery_days: 3,
    internal_notes: '',
    is_fragile: false,
    is_gift: false,
    is_rush_order: true,
    is_vip_customer: true,
    last_modified_by: 'system',
    loyalty_points: 120,
    order_date: '2024-02-01',
    order_id: 7,
    order_notes: 'Leave at the door.',
    order_number: 'ORD-00000007',
    order_status: 'Pending',
    order_timestamp: '2024-03-04T10:00:00.000Z',
    paid_amount: 50,
    payment_date: '',
    payment_method: 'Credit Card',
    payment_reference: '',
    payment_status: 'Partially Paid',
    priority: 'High',
    product_category: 'Electronics',
    product_subcategory: 'Laptops',
    quantity: 2,
    requires_signature: false,
    shipped_date: '',
    shipping_address_line1: '1 Infinite Loop',
    shipping_address_line2: '',
    shipping_city: 'Cupertino',
    shipping_cost: 5,
    shipping_country: 'USA',
    shipping_postal_code: '95014',
    shipping_state: 'CA',
    subtotal: 200,
    tax_amount: 14.4,
    total_amount: 199.4,
    tracking_number: '',
    unit_price: 100,
    updated_at: '2024-03-04 10:00:00',
    volume_m3: 0.5,
    warehouse_location: 'Warehouse A',
    weight_kg: 1.2,
  });
});

it('writes each date column as its day and each timestamp as an instant or, without a zone, as stored', () => {
  const values = toOrderFormValues(
    buildStoredOrder({
      delivery_date: new Date(2024, 1, 9),
      payment_date: new Date(2024, 1, 2),
      shipped_date: new Date(2024, 1, 5),
    }),
  );

  expect(values).toMatchObject({
    created_at: '2024-03-04 10:00:00',
    customer_since: '2020-01-01',
    delivery_date: '2024-02-09',
    order_date: '2024-02-01',
    order_timestamp: '2024-03-04T10:00:00.000Z',
    payment_date: '2024-02-02',
    shipped_date: '2024-02-05',
    updated_at: '2024-03-04 10:00:00',
  });
});
