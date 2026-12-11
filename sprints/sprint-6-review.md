# Sprint 6 Review

**Window:** 2026-11-30 (plan committed) to 2026-12-10
**Sessions reviewed:** 4 across 1 project (Claude Code 4, Codex 0; 8 sessions excluded at your request)
**Not visible to this review:** two meetings on the last two Thursdays (Dec 3 and Dec 10); several
emails to the TSO to get the standardized questions; reviewing the app the TSO is upgrading from
(they gave you access) to see what it does and what needs improving before it is added to this app.

## Where the work lives

- **Repo:** https://github.com/Jaxon-White/builder-template (public, shared with sdmurff). 7 commits
  in the window across 3 days (Nov 30, Dec 7, Dec 10), counting one CLAUDE.md commit that appears
  twice: once on `main` and once on `my-places`.
  - `main`: Sprint 6 plan, branching "20 Questions" intake (spec 009), intake partner fix, CLAUDE.md update.
  - `my-places` (not merged): My places for leaders outside Utah (spec 010), every leader starts on
    Find places with the Provo list as an opt-in starter (decision 009).
- **Live:** https://resource-navigator-provo.vercel.app (`main`). `my-places` is on a Vercel preview.

## When you worked

Active on 5 days by local time: Nov 30, Dec 7, Dec 8, Dec 9 and Dec 10. Dec 8 was a single
interrupted request just after midnight. Nothing happened from Dec 1 to Dec 6. Most of the work
happened in two pushes, on the evening of Dec 7 and the evening of Dec 10, with a short session
on Dec 9 in between. 40 prompts in total: 15 on Nov 30 (writing the plan), 8 on Dec 7, 2 on Dec 8,
3 on Dec 9 and 12 on Dec 10.

## Where you got stuck

1. **Before the sprint started: waiting on HQ's subcategories.** While planning you said you could
   not move forward without the new subcategories. You asked for a suggestion and chose the
   standard-tag goal as a workaround. It became the sprint goal.
2. **Dec 7: the intake skipped the spouse question.** In the new "20 Questions" intake, choosing
   "children with me" stopped the partner question from appearing. It took three prompts to
   pin down, and it was fixed the same evening (commit 14a1680) and pushed to main.
3. **Dec 7 to Dec 10: how places get found from the internet.** A request for a button that
   searches the internet for government-vetted resources was interrupted and never committed. On
   Dec 9 you went to published resource lists and the existing resource-lists folder instead. On
   Dec 10 you asked what would actually do the searching, and that led to handing the search to
   the leader's own ChatGPT or Claude. That approach is built on `my-places` but not yet tested
   with real accounts.

## What took the most time

The Dec 10 session was the longest. It ran about 1.5 hours and covered the AI-search idea, spec
010, a preview deploy, the switch to starting every leader on Find places (decision 009) and the
CLAUDE.md update. The Dec 7 session came next at about 1.5 hours, rebuilding the intake as a
branching "20 Questions" flow. Planning on Nov 30 was short (about 6 minutes) but took 15
prompts. Across all sessions the agent made 92 shell calls and 34 file writes or edits.

## Learning sessions

None logged this sprint.

## Axis

**Design.** Most of the session time went to how leaders move through the app: the branching
intake and the Find places / My places flow. Agentic Workflow (spec 010, decision 009, CLAUDE.md,
handing search to the leader's AI) came a close second.

## Against your plan

**Goal was:** A standard tag list exists, and search matches everyday words to those tags,
without waiting on HQ's subcategories. Done looks like at least 10 new tags, on the tag list and
used in search.

The work does not match the goal. No commit in the window adds a tag list, new tags or
synonym matching in search. The sprint's work went to the "20 Questions" intake and to letting
leaders outside Utah build their own list of places with AI. The plan file was not updated to
show this change.

---

## Your retro

*The builder's own answers, recorded word for word.*

**Did you hit the goal?** yes

i wasnt able to get the subcategories but i was able to get their standardized questions and implement them into the app which narrows down without tags

**What did the report show you?** i didnt expect to get such a simple fix for the AI resources cards but it worked really well

**If the plan changed, why?** it didnt change it just shifted, with the new interview section it almost makes tags less valuable because it's able to narrow down the needs of the person and show the best resources.

**Actual difficulty:** 4

it was a little bit harder because I had to come up with creative ways to use AI without integrating it into the app for cost-effectiveness and simplilcity

**What will you change next sprint?** I really want to look into the automation of resource cards with AI and make it even more simple than it already is.
