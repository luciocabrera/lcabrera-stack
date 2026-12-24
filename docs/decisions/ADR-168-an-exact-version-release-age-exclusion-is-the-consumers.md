---
governs:
  - devkit
---

# ADR-168 — An exact-version release-age exclusion is the consumer's

**Status:** Accepted

## Context

`@lcabrera/devkit` hashes every file it materialises and reports a file whose
hash moved as `modified`, which fails `doctor --check`.
[ADR-126](./ADR-126-the-default-catalog-is-a-region-the-consumer-owns.md) took
the default `catalog:` block out of that hash for `pnpm-workspace.yaml`, because
the package manager writes there when a dependency is added. It left every key
the shipped file carries inside the hash.

`minimumReleaseAgeExclude` is one of those keys, and the package manager writes
there too. When an install needs a version younger than the minimum release age
and no older version satisfies the range, pnpm installs it anyway and records it
in the list as an exact-version item: `- '@scope/name@1.2.3'`, or
`- name@1.2.3` for an unscoped name. When the list already holds an exact item
for that package, pnpm rewrites it in place to `name@1.2.3 || 1.2.4` instead of
adding a second line. It adds the new items after the list's last line.

`create` makes a tree whose `@lcabrera/*` floors are the versions released with
the kit that runs it. On the day of a release no older version satisfies those
floors, so the first install appends one item per package. `create` commits the
file with the lockfile, so git is clean, but the hash no longer matches and the
new tree fails its own `devkit:check` from its first commit.

The shipped list holds name patterns only, such as `'@biomejs/cli-*'`, and never
an exact version.

## Decision

`consumer-region.mjs` maps `workspace/pnpm-workspace.yaml` to two parts its
consumer owns: the default `catalog` key, as before, and the **pinned items** of
`minimumReleaseAgeExclude`. `planSync` takes both out before it hashes the file.
`applySync` writes the pinned items back after the last line of that list in the
kit's new content, then appends the catalog block.

An item is pinned when it is one indented `- <value>` line inside that key's
block and the value, with one matching pair of quotes removed, is a package name
followed by `@` and one or more exact versions joined by `||`. A package name
here is `@scope/name` or `name`, with no wildcard. An exact version is one the
`semver` parser reads back to the same string, build metadata included. Anything
else stays in the hashed part, so it still reports a change: a name pattern, a
version range, a version with a leading `v`, a wildcard with a version, an item
with a trailing comment, and any change to or removal of a shipped pattern.

**Any package name qualifies, not only `@lcabrera/*`.** pnpm writes the same item
for every young version it installs, and a third-party package published hours
before an install is as common as a kit release. Limiting the rule to the kit's
own scope would leave that case failing `doctor --check` the same way. The
shipped list holds no exact-version item, so no exact item can be a kit line,
whatever its name.

## Consequences

A tree made on the day of a release passes `devkit:check`, and the pinned items
survive a `sync` or an `init --upgrade` that brings a new kit revision of the
file.

An exact-version item a consumer writes by hand is read as theirs too. That
hides nothing the kit ships: it adds an exclusion, it changes no shipped line,
and it means what the same item from pnpm would.

A pin written back moves to the end of the list. pnpm adds its items there, so
for those items nothing moves. An item someone placed between two shipped
patterns moves to the end on the next write. The hash is the same either way.

A kit revision that drops `minimumReleaseAgeExclude` drops the pinned items with
it, because there is no list left to put them in. They only matter for the day a
version is young, and pnpm writes back any that the next install still needs.

The splitter reads lines, not YAML, as ADR-126's does. A pinned item in a shape
pnpm does not write, such as a flow sequence or an item split across lines, stays
in the hashed part and is reported. It errs toward reporting a change.

Pruning items for versions that have aged out is not part of this. Removing a
pinned item, by hand or by pnpm, leaves the hashed part as it was.

An acknowledgement recorded for `pnpm-workspace.yaml` before this change covers
the whole file, pinned items included. If the file holds pinned items, the hash
now leaves them out and the acknowledgement stops matching. Where the items were
the only edit, the file is now `current` and the stale entry does nothing.
Otherwise it is reported again and has to be accepted once more.

## Alternatives considered

1. **Have `create` record a `doctor --accept` after its install.** Rejected: an
   acknowledgement is keyed to the file's hash, so the next change to the file,
   including the next pinned item, makes it stale, and an accepted file stops
   taking kit updates.
2. **Tell the consumer to run `doctor --accept` themselves.** Rejected for the
   same reason, with a manual step added.
3. **Make the whole `minimumReleaseAgeExclude` key the consumer's.** Rejected:
   the shipped patterns are how the kit keeps its toolchain's per-platform
   binaries from dirtying a fresh tree, so a removed or changed pattern has to
   keep reporting.
4. **Accept only `@lcabrera/*` names.** Rejected: see the decision above. pnpm's
   write does not depend on the package's scope, so the failure would not either.

## References

- [#1889](https://github.com/luciocabrera/lcabrera-stack/issues/1889)
- [ADR-126](./ADR-126-the-default-catalog-is-a-region-the-consumer-owns.md)
- [ADR-117](./ADR-117-ship-a-version-band-and-gate-it-against-what-this-repository-publishes.md)
