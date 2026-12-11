# Decision 009: Every leader builds their own list; the Provo list becomes a starter

**Date:** 2026-12-10
**Status:** Active

## Context

Spec 010 let leaders outside Utah replace the shared Provo list with their own places, found
by their own AI or typed in. Next, the question was whether AI search should be the starting
point for everyone, not just for leaders outside Utah.

The shared Provo list is 10 places confirmed by phone with official sources (spec 003,
decision 005). It's the only checked data in the app, and checked data is something 211 and
findhelp.org don't offer leaders in this form. Upkeep volunteers call it monthly.

## Options considered

1. **Provo list stays the default; own places replace it (spec 010 as first built).** Pros:
   Provo leaders get checked places with no setup. Cons: two experiences, and everyone outside
   Provo sees a useless list first.
2. **Everyone starts on Find places; the Provo list is an opt-in starter (a saved setting that
   shows the live shared list).** Pros: one experience everywhere, and AI search comes first.
   The checked Provo places still get upkeep corrections and Vetted badges. Cons: Provo leaders
   have one extra tap. Most places a leader sees will be unchecked AI results.
3. **Remove the Provo list from the finder or delete it.** Pros: simplest. Cons: throws away
   the only checked data and Sprint 3's work.

## Decision

Option 2. Deciding reason: it makes the app work the same for a leader anywhere without
throwing away the checked Provo places. The starter is a live setting, not a copy, so upkeep
calls still reach those leaders. Upkeep stays as it is until the AI flow is tested with real
leaders.

## What would change our mind

AI results turn out too unreliable to send people to, which would point back to checked lists
(option 1, or more upkeep). Or leaders near Provo never turn the starter on and find AI results
good enough, which would make upkeep worth reconsidering.
