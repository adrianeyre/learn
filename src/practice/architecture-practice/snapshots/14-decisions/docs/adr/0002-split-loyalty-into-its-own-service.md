# 0002. Split Loyalty into its own service

Date: 2026-03-02

## Status

Accepted

## Context

The café's app is a modular monolith: Ordering, Loyalty and Supplies are modules in one process, with
`import-linter` contracts keeping them apart. The café is about to let customers check their stamps from a phone
app, which will ask for loyalty cards far more often than the till places orders, at all hours. A new developer
will look after Loyalty on their own, and wants to release it without waiting for Ordering's changes.

The quality attributes that matter most here are availability of the till (an order must never be lost because of
loyalty stamps) and maintainability. Performance is not a problem yet.

We looked at three options:

1. Keep Loyalty as a module, and run more copies of the whole monolith when the phone app is busy.
2. Split Loyalty into a service of its own, with its own database.
3. Split every module into a service at once.

## Decision

We will split Loyalty into a service of its own (option 2), running as its own process behind the router, with its
own database, `data/loyalty.db`. Ordering will call it over HTTP through `LoyaltyClient`, with a 1-second timeout and
two retries, and will keep any stamps it can't send in `pending_stamps` rather than refuse the order. Loyalty will
keep its own copy of which menu items are drinks, kept in step by Ordering's `menu-item-changed` events.

Ordering and Supplies stay in the monolith. Splitting everything at once (option 3) would add the costs of a
network between every module for no benefit we need today.

## Consequences

- Loyalty can be released, scaled and looked after on its own, and a busy phone app can't slow down the till.
- An order and its stamps are no longer saved in one transaction. Stamps can arrive late, and the till shows
  "pending" when Loyalty is down.
- There's more to run and watch: another process, another database and a network call that can fail. Every call
  between services needs a timeout, and stamps must be safe to send twice (Loyalty's `add_stamps` is idempotent).
- Loyalty's copy of the menu can briefly be out of date if an event is missed. An outbox would fix that, if it
  becomes a problem.
