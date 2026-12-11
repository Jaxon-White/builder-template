# Decision 008: Keep a leader's own places on their device

**Date:** 2026-12-09
**Status:** Active

## Context

Leaders outside Utah need a way to add their own local places (spec 010). The app saves
everything else in server memory (decision 003). On Vercel that memory is wiped on every
restart and deploy, and separate servers don't share it, so a place added there could be gone
by the next day.

## Options considered

1. **Browser storage (`localStorage`) on the leader's device.** Pros: works on Vercel today,
   needs no backend or dependency, and the place never leaves the device. Cons: lost if the
   browser is cleared or the leader switches phones. Other leaders can't see it. We can't tell
   whether anyone uses it.
2. **A real shared database (the linked Supabase project).** Pros: lasts, and is shared with
   other leaders. Cons: a new dependency, and it reverses decision 003. It also needs rules for
   who may add or change a shared place.
3. **Server memory, like upkeep edits.** Pros: the quickest to build. Cons: places disappear
   on restart and deploy, so it only works for a live demo.

## Decision

Option 1. Deciding reason: we don't yet know if anyone outside Utah wants this. Device storage
tests that for the least cost, and it keeps other leaders' lists private by design.

## What would change our mind

Leaders lose lists and complain, want to share a list with their ward or stake, or the
church's data home (SharePoint) becomes available. Then move to a shared store.
