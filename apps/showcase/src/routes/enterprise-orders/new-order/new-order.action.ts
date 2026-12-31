import type { ActionFunctionArgs } from 'react-router';

import { getErrorMessage } from '@lcabrera/utils/errors/get-error-message.util';

import { SYSTEM_ACTOR } from '@/auth/auth.constants';
import { authContext } from '@/auth/authContext';

import {
  getNextOrderId,
  insertOrder,
} from '../.server/enterpriseOrders.service';
import {
  parseOrderFormData,
  toOrderFieldErrors,
  toOrderInsertValues,
} from '../config';
import { redirectToOrder } from '../utils/redirectToOrder.util';

export const action = async ({ context, request }: ActionFunctionArgs) => {
  const formData = await request.formData();
  const parsed = parseOrderFormData(formData);

  if (!parsed.success) {
    return { errors: toOrderFieldErrors({ error: parsed.error }) };
  }

  try {
    const actor = context.get(authContext).sub ?? SYSTEM_ACTOR;
    const orderId = await getNextOrderId();
    const values = toOrderInsertValues({
      actor,
      input: parsed.data,
      now: new Date(),
      orderId,
    });
    await insertOrder({ values });

    return redirectToOrder({ orderId, request });
  } catch (error) {
    return {
      errors: {
        customer_name: getErrorMessage({
          error,
          fallback: 'Failed to create the order.',
        }),
      },
    };
  }
};
