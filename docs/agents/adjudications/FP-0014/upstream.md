# Draft: fallow reports security-sink on code it should not

> Not posted. Nothing here goes to the analyzer's tracker without the repository owner's explicit yes.

## The finding

```json
[
  {
    "finding_id": "da260f84a3dc2261",
    "stable_finding_id": "sec1:66748e54d7c8c682",
    "kind": "tainted-sink",
    "category": "react-router-open-redirect",
    "cwe": 601,
    "path": "apps/showcase/src/routes/enterprise-orders/utils/redirectToOrder.util.ts",
    "line": 13,
    "col": 9,
    "evidence": "Non-literal target passed to React Router redirect(). Candidate for verification: confirm the redirect target is a relative path or allowlisted host, not attacker-controlled.",
    "severity": "medium",
    "trace": [
      {
        "path": "apps/showcase/src/routes/enterprise-orders/utils/redirectToOrder.util.ts",
        "line": 13,
        "col": 9,
        "role": "sink"
      }
    ],
    "actions": [
      {
        "type": "suppress-file",
        "auto_fixable": false,
        "description": "Suppress with a file-level comment at the top of the file",
        "comment": "// fallow-ignore-file security-sink"
      }
    ],
    "reachability": {
      "reachable_from_entry": true,
      "reachable_from_untrusted_source": true,
      "taint_confidence": "module-level",
      "untrusted_source_hop_count": 0,
      "untrusted_source_trace": [
        {
          "path": "apps/showcase/src/routes/enterprise-orders/utils/redirectToOrder.util.ts",
          "line": 1,
          "col": 0,
          "role": "module-source"
        },
        {
          "path": "apps/showcase/src/routes/enterprise-orders/utils/redirectToOrder.util.ts",
          "line": 13,
          "col": 9,
          "role": "sink"
        }
      ],
      "blast_radius": 9,
      "crosses_boundary": false
    },
    "candidate": {
      "sink": {
        "path": "apps/showcase/src/routes/enterprise-orders/utils/redirectToOrder.util.ts",
        "line": 13,
        "col": 9,
        "category": "react-router-open-redirect",
        "cwe": 601,
        "callee": "redirect",
        "url_shape": "dynamic-origin"
      },
      "boundary": {
        "client_server": false,
        "cross_module": false
      }
    },
    "taint_flow": {
      "source": {
        "path": "apps/showcase/src/routes/enterprise-orders/utils/redirectToOrder.util.ts",
        "line": 1,
        "col": 0
      },
      "sink": {
        "path": "apps/showcase/src/routes/enterprise-orders/utils/redirectToOrder.util.ts",
        "line": 13,
        "col": 9
      },
      "path": {
        "intra_module": true,
        "cross_module_hops": 0
      }
    }
  }
]
```

## The code

```
    3  import { ENTERPRISE_ORDERS_PATH } from '../config';
    4
    5  type RedirectToOrderArgs = {
    6    readonly orderId: number;
    7    readonly request: Request;
    8  };
    9
   10  export const redirectToOrder = ({ orderId, request }: RedirectToOrderArgs) => {
   11    const { search } = new URL(request.url);
   12
   13    return redirect(`${ENTERPRISE_ORDERS_PATH}/view/${orderId}${search}`);
   14  };
   15
```

## Why it is a false positive

### judge (claude-sonnet-5-5)

- The sink is `redirect(`${ENTERPRISE_ORDERS_PATH}/view/${orderId}${search}`)` at `redirectToOrder.util.ts:13`.
- `ENTERPRISE_ORDERS_PATH` is the literal `'/enterprise-orders'`, defined in `enterpriseOrders.constants.ts:20`. The target therefore always starts with a fixed single-slash path, so it is always a same-origin relative path.
- `orderId` is typed `number`.
- `search` comes from `new URL(request.url).search`. That value is either empty or begins with `?`, so it can only extend the query string. It can't change the host or scheme, or turn the path into `//host`.
- The only callers are `edit-order.action.ts:49` and `new-order.action.ts:38`. Both pass the request and an order id.
- The analyzer's own trace is `module-level` taint confidence with a `dynamic-origin` URL shape. The rule's explanation says these findings are unverified candidates. The evidence line asks to confirm the target is a relative path, and it is.

### judge (claude-fable-5-2)

The flagged call is `redirect(`${ENTERPRISE_ORDERS_PATH}/view/${orderId}${search}`)` at `apps/showcase/src/routes/enterprise-orders/utils/redirectToOrder.util.ts:13`. The rule (CWE-601, `react-router-open-redirect`) protects against an attacker choosing the host of the redirect target; the analyzer itself labels this an unverified syntactic candidate with only module-level taint confidence.

- `ENTERPRISE_ORDERS_PATH` is the string literal `'/enterprise-orders'` in `apps/showcase/src/routes/enterprise-orders/config/enterpriseOrders.constants.ts:20`, re-exported unchanged through `config/index.ts`. Every target therefore starts with the fixed prefix `/enterprise-orders/view/`: a single leading slash and a literal first segment, so it can never be absolute or protocol-relative (`//host`).
- `orderId` is typed `number` and both callers supply a real number. `edit-order/edit-order.action.ts:26` gets it from `parseOrderIdParam`, which does `Number(value)` and throws a 400 unless it is a positive safe integer. `new-order/new-order.action.ts:29` gets it from `getNextOrderId()` (`.server/enterpriseOrders.service.ts:86`), which is the database maximum plus one.
- The only request-controlled part is `search`, taken from `new URL(request.url).search`. The URL parser returns either an empty string or a string beginning with `?`, and it is appended after the fixed path, so it can change only the query string of a same-origin path, not the origin or path.
- `utils/redirectToOrder.util.test.ts` asserts the `Location` header is `/enterprise-orders/view/7` and `/enterprise-orders/view/7?sort=order_date`.

### adversary (claude-haiku-5-5)

- The flagged line is `redirect(\`${ENTERPRISE_ORDERS_PATH}/view/${orderId}${search}\`)`in`redirectToOrder.util.ts:13`. The target always starts with the constant `ENTERPRISE_ORDERS_PATH`, which `enterpriseOrders.constants.ts:20`defines as the literal`'/enterprise-orders'`. The result is always a same-origin, root-relative path. An attacker cannot make it start with `//` or a scheme, so the open-redirect pattern (CWE-601) does not apply.
- `orderId` is typed `number`. Its callers pass it from `parseOrderIdParam(params.orderId)` in `edit-order.action.ts:26` and from `getNextOrderId()` in `new-order.action.ts:29`. Only digits or NaN can reach the path segment.
- `search` comes from `new URL(request.url).search`. It can only be an empty string or start with `?`. It sits after `/view/<id>`, so it cannot change the host or scheme. The WHATWG URL parser strips raw CR/LF/tab and percent-encodes spaces, so it cannot inject headers into `Location`. The fragment is excluded from `.search`.
- The existing test `redirectToOrder.util.test.ts` checks both the no-search and with-search cases and asserts the exact `Location` value (`/enterprise-orders/view/7` and `/enterprise-orders/view/7?sort=order_date`). That matches the analysis.
- The analyzer's own evidence asks whether the target is "a relative path or allowlisted host". It is a fixed relative path, so the question is answered.
