---
governs:
  - server
---

# ADR-155 — Keep rate-limit counts in process memory, behind a store with one atomic step

**Status:** Accepted

**Date:** 2026-12-20

**Issue:** #1730

**Relates to:** [ADR-038](ADR-038-public-package-topology-by-runtime.md), [ADR-050](ADR-050-server-error-translation-and-result-contract.md)

## Context

`@lcabrera/server` offers secret hashing but nothing that limits how often a
secret may be tried. A limiter has to remember earlier attempts, and until now
the only thing this package kept between two calls was the connection pool.

The keys of a limiter are text a visitor chooses: an email address, or an address
derived from a request. Whoever is being limited therefore also controls how many
keys there are and how long they are.

## Problem

1. Where do the counts live, and what does a caller lose with that choice?
2. How does a caller move them elsewhere later without changing its code?
3. What happens when a visitor invents keys faster than they expire?

## Options considered

1. **A table in Postgres.** Shared between processes and kept over a restart. It
   needs a migration and adds a write to every attempt, including in a service
   that has no database. Rejected as the starting point; the store interface
   leaves room for it.
2. **Process memory only, with no interface.** Less code, but moving the counts
   later would change the function every caller uses. Rejected.
3. **Process memory as the default, behind a store interface.** Chosen.

## Decision

**The counts live in the memory of the process by default.** `createRateLimiter`
creates a memory store of its own, so two limiters share nothing. With several
processes each one allows the full limit, so the effective limit is the limit
times the number of processes. A restart forgets every count. The README says
both.

**A store has one function, `countIfAllowed`, and it is one atomic step.** It
receives the key, both limits and the window, and either counts the attempt or
refuses it. Separate read and write functions would let every caller, and every
store, reintroduce the race in which two simultaneous attempts both see the last
place free. The memory store makes its decision without an `await`. The limit per
key and the total limit are part of the same step, so a refusal by one never
takes a place in the other. The limiter is asynchronous although memory does not
need it, so that another store changes no caller.

**A full store drops the oldest key and lets the new one in.** The age of a key is
the time of its last counted attempt. An attempt that is given back still sets
that age, and a refused attempt does not. One limiter has one window, so ordering
by age also orders by expiry: a key whose last attempt left the window is always
older than one whose last attempt did not, and dropping the oldest drops expired
keys first. The order is a linked list, so finding the oldest takes the same time
however full the store is. Expired keys stay until their place is needed. There
is no timer.

**A dropped key does not free its places in the total.** The total has its own
list, bounded by `totalLimit`, so flooding the store cannot reset it.

**One call does a fixed amount of work, whatever the limits are.** The attempts of a
key, and those of the total, are a linked list in order of time that never holds
more than its limit. The limit is used up exactly when the list is full and its
oldest attempt is still inside the window, so a call reads one attempt, and removes
it if it has expired. Expired attempts beyond that one stay until a later call needs
the place. Giving an attempt back unlinks it without a search.

**A store holds at most a million keys.** V8 rebuilds a `Map` at twice its size when
it fills up and fewer than half of its slots belong to deleted keys, and it refuses
to grow past 2^24 slots. A store that keeps replacing keys fails above 2^23 of them,
and then rejects every later call. A million is an eighth of that, and already
takes about 400 MB with a limit of 1.

**A key is stored as a SHA-256 digest.** The memory a key takes does not depend on
its length, and no key can reach a log through the store. `undefined` is stored
as itself, so it equals no text.

**The default clock is monotonic.** A correction of the system time neither frees
nor extends a limit. A clock that answers something other than a finite number is
refused with a `TypeError` before anything is counted, because an attempt without a
usable time would never expire.

**An IPv6 address is counted as its /64 block, except where the block only carries
IPv4.** One visitor can use a whole /64. Behind `::ffff:0:0/96` and the well-known
NAT64 prefix `64:ff9b::/96` it is the other way round: the last 32 bits are the
IPv4 address of one visitor, and all of them share one /64. One of them could then
lock out the rest, so both are answered as the IPv4 address. A network can also
choose a NAT64 prefix of its own. Nothing in the address shows that, so its visitors
share a block.

## Consequences

- Someone who can use more keys than the store holds can erase their own count.
  The default lies above the number of /64 blocks in one /48, the IPv6 range a
  single customer is commonly given, but two such ranges are enough. A full store
  of that size takes from about 30 MB to several hundred per limiter, because it
  grows with `limit` as well.
- A service that moves to several processes gets a weaker limit without an error.
- After an attempt is given back, a key can keep its place in a full store
  although nothing is counted for it any more. It leaves by age like any other.
- Module state has the usual trap: a limiter created inside a request handler
  starts at zero for each request and limits nothing. Nothing detects it.
- A store that several processes share has to use its own clock, because the time
  the limiter passes has meaning in one process only.

## Alternatives considered

**Refuse new keys when the store is full.** Rejected: it turns a flood of invented
keys into a lockout of every new visitor.

**Read the first key of a `Map` to find the oldest.** A `Map` keeps insertion
order, so this needs no list. Rejected on evidence: V8 leaves the slots of deleted
keys in place until it rebuilds the table, and reading the first key steps over
each of them. Timed on a full store, that read grew in step with the number of
keys already dropped.

**Keep the attempts in an array and remove the expired ones on each call.**
Rejected on evidence: taking them off the front one at a time moves the rest each
time, and one call after a used-up total of 100,000 blocked the process for seconds.
Removing them in one go still costs a call in step with the limit.

**A timer that removes expired keys.** Rejected: it keeps a process alive or has to
be stopped, and the maximum already bounds the memory.

**Count every attempt and refuse afterwards.** Rejected: attempts made while
refused would extend the wait, and the memory per key would no longer be bounded
by the limit.

## References

- The package's `README.md`, "Limit attempts and check a login"
