---
governs:
  - server
---

# ADR-187 — An own permission is an action ending in `_own`, and its wider key covers it

**Status:** Accepted

**Date:** 2026-12-25

**Issue:** [#1828](https://github.com/luciocabrera/lcabrera-stack/issues/1828), parent [#1819](https://github.com/luciocabrera/lcabrera-stack/issues/1819)

**Relates to:** [ADR-166](ADR-166-support-users-tenants-a-change-log-and-permissions-without-owning-a-table.md)

## Context

ADR-166 makes a person's permissions the union of their roles' keys, with no
deny rules, and says the checks live in `@lcabrera/server`. It leaves four
questions open, and each answer becomes part of the public API:

1. A permission can be limited to a person's own rows. How does a key say so,
   and how does a key without the limit cover it? A key is `action_resource`,
   either part may hold an underscore, and nothing splits a key back into its
   parts.
2. Which rows are a person's? Every schema says it differently: a column that
   holds the user id, a column on a row this one points at, or a link through
   another table.
3. How does a pure check know that the granter is the tenant's owner? The
   owner role grants every key through no rows at all.
4. How does a check stop two concurrent changes from removing a tenant's last
   two owners?

## Decision

**An own key is an action ending in `_own` on the same resource.** Declare
`{ notes: ['read', 'read_own'] }` to get `read_notes` and `read_own_notes`.
`loadUserPermissions` adds the own key of every wider key the person holds. It
does this in SQL, by joining `permissions` to itself on `resource` and on
`action || '_own'`, so no key is ever parsed. The set it answers already holds
every key the person may check, and `hasPermission` is a lookup.

**The rule for a person's rows is the caller's, one per resource, and has no
default.** `toOwnFilters` takes `{ column }`, which may name a column of one of
the read's joins, or `{ column, values }` for a link the caller reads first. It
answers query-builder filters, so a list and its count apply the same
condition. For an empty `values` it answers `IS NULL AND IS NOT NULL` on the
column, because the builder writes `IN ()` for an empty list and Postgres
rejects that.

**The set carries `isOwner`.** `loadUserPermissions` answers a `ReadonlySet`
of keys with an `isOwner` property. `canGrant` refuses the system role to
anyone without it, and `isSystemRole` is a required argument. If it were
optional, a caller who left it out would be checking the owner role's empty
key list, and every granter holds all of an empty list.

**Only an active member is an owner** (added 2026-12-26, #2085).
`loadUserPermissions` first read the role alone, while `isLastOwner` also asked
for an `active` membership, so an invited person was an owner in one read and
not in the other. Both now ask for it. Counting an invited owner in
`isLastOwner` instead would let a tenant drop its last active owner and keep
one who may never sign in. `loadUserPermissions` takes `membersTable` for this,
as a required argument: if it were optional, leaving it out would silently
bring back the rights of an inactive owner.

**Acting on a person counts the roles they hold, not the rights they have**
(added 2026-12-27, #2165). Since an inactive owner reads as no owner, a caller
that passed another person's `loadUserPermissions` answer to `canGrant` stopped
protecting that owner, and a new password for them would give every owner right.
`canActOn` reads the person's roles whatever their membership status and applies
`canGrant`'s rule. Two sets are needed because the questions differ: the
granter's rights must be live, and the other person's roles need not be.
Someone with no membership in the tenant is refused to everyone, because an
empty role list would otherwise let any granter act on them.

**`isLastOwner` locks the owner rows.** It selects the `user_roles` and
membership rows of every active owner of the tenant `FOR UPDATE`, in `user_id`
order. Two transactions that each check before removing an owner then
serialize, and the second sees one owner left. Both the permission read and
the owner read also filter on the transaction's tenant themselves, so a role
that bypasses row-level security still sees one tenant.

## Consequences

- An app names its own keys with the `_own` suffix. A key such as
  `read_own_notes` declared as action `read` on resource `own_notes` gets no
  cover from `read_notes`.
- A retired wider key covers nothing, and no set holds a retired key. So a
  non-owner cannot give a role that still grants one. The caller passes the
  role's live keys.
- `isLastOwner` holds row locks on the owner rows until the transaction ends.
  A role grant to an owner waits for those locks, because its foreign key check
  reads the membership row.
- The members table needs the `status` column with the value `active`, which
  the login functions already require.

## Alternatives considered

- **Parse `own` out of the key.** Rejected: `read_own_own_items` has two
  readings, and a wrong reading grants something.
- **An `own_` prefix on the resource.** Rejected: the rule is per resource, and
  the declaration would then list a second resource for each own action.
- **A default own column such as `created_by`.** Rejected: a backfill can leave
  it empty, and an app's rows can belong to a person through another column.
- **Answer `{ isOwner, keys }` instead of a set.** Rejected: every key check
  would then reach into `keys`, while a set with `isOwner` beside it serves the
  lookups and the grant check alike.
- **`SERIALIZABLE` for the owner change.** Rejected: it makes every caller retry
  on a serialization failure, while the row lock only makes the second change
  wait.
