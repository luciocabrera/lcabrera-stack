FALSE_POSITIVE

Evidence:

- The sink is `redirect(`${ENTERPRISE_ORDERS_PATH}/view/${orderId}${search}`)` at `redirectToOrder.util.ts:13`.
- `ENTERPRISE_ORDERS_PATH` is the literal `'/enterprise-orders'`, defined in `enterpriseOrders.constants.ts:20`. The target therefore always starts with a fixed single-slash path, so it is always a same-origin relative path.
- `orderId` is typed `number`.
- `search` comes from `new URL(request.url).search`. That value is either empty or begins with `?`, so it can only extend the query string. It can't change the host or scheme, or turn the path into `//host`.
- The only callers are `edit-order.action.ts:49` and `new-order.action.ts:38`. Both pass the request and an order id.
- The analyzer's own trace is `module-level` taint confidence with a `dynamic-origin` URL shape. The rule's explanation says these findings are unverified candidates. The evidence line asks to confirm the target is a relative path, and it is.

Check: For the rule to be real, an attacker would need to control the start of the redirect target. That would need a caller passing a non-constant prefix, or `ENTERPRISE_ORDERS_PATH` being built from input. I searched `apps/showcase/src` for `redirectToOrder(` and found only the two action callers and the test. I searched `apps/showcase/src/routes/enterprise-orders` for `ENTERPRISE_ORDERS_PATH =` and found only the constant literal in `config/enterpriseOrders.constants.ts`. Neither route is there.
