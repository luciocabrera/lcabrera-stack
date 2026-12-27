---
governs:
  - server
---

# ADR-200 — Read the change log by save, and take its naming rules as data

**Status:** Accepted

**Date:** 2026-12-27

**Issue:** [#2220](https://github.com/luciocabrera/lcabrera-stack/issues/2220)

**Relates to:** [ADR-166](ADR-166-support-users-tenants-a-change-log-and-permissions-without-owning-a-table.md), [ADR-198](ADR-198-plan-an-undo-from-the-change-log-and-let-the-app-write-it.md)

## Context

`readAuditLog` pages by entry. A person who looks at a history thinks in saves, and one
save writes several entries, so a page of entries can end in the middle of one. A list by
save also needs a name for each ("cancelled", "paid") and a filter on that name. The
filter has to run in the database: a filter applied to a page that was already read
leaves pages with a few rows, or none.

## Decision

**`readAuditSaves` is a second reader next to `readAuditLog`.** Its `limit` counts saves.
A save is the time and the transaction id together, because a restored database counts
transactions anew.

**The filters apply to the entries before they become saves.** A save is named, placed
and cut by what is left of it, so a reader who may not see a table learns nothing about
it. `withTotals` is the one way to count the rest, and it is off by default: whether a
whole save may be undone cannot be known without it.

**The application passes its naming rules as data**: a table, an action, a column, the
value it was given, and the verb that means. The first rule that fits the first entry
names the save.

**A redacted value fits no rule about its value.** The log cannot say what it was, and a
rule that read it as empty would call the save by the wrong name.

## Consequences

- An application has no SQL of its own over `audit_log` for such a list, and the list and
  its filter cannot disagree about a name.
- A rule cannot compare two columns or look at another table. A name that needs that
  belongs in the application, without a filter.
- A name that few saves have makes Postgres read the log until the page is full.
- Everything that has to be complete, such as rebuilding an old version, still goes through
  `readAuditLog` or `planAuditRevert`: a page of saves may be cut by `maxEntries`.

## Alternatives considered

**Rules as SQL text.** It would say anything, and put the quoting and the parameters of
the package's statement in the hands of the caller.

**Naming the saves in the application.** It needs no rules, but then the filter on the name
runs after the page was cut.

**An option on `readAuditLog`.** The two answer different shapes and their cursors are
different places, so every caller would have to say which of the two it got.
