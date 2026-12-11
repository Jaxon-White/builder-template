# CLAUDE.md

Loaded at the start of every Claude Code session in this repo. Keep it current. It should let
a brand new session act like a colleague who already knows what you are working on and why.

## What I am building

- **What it is:** A tool that helps church leaders find help for homeless people.
- **Who it is for:** Bishops and Relief Society presidents, and Deseret Industries (DI) workers,
  who are almost intermediaries: they encounter people with needs and connect them to help.
- **My role:** Developer. A professor is helping.
- **Why they would use it:** They need to find help for homeless people who come to them.
  [Not yet in their words: replace with a real quote after talking to bishops and RS presidents.]
- **History:** Pivoted from a billing/time-tracking tool for consulting firms after Sprint 1
  interviews showed little pain. See decisions/001-pivot-to-church-homelessness-help.md.

- **Direction (Dec 2026):** Works for a leader anywhere, not just Provo. Each leader builds their
  own list of places, mostly by having their own AI (ChatGPT or Claude) search near a ZIP code,
  plus custom places they type in. The list is kept on their device only. The 10 phone-checked
  Provo places are an opt-in starter. See specs/010-my-places.md and decisions 008 and 009.

## Current state

- **This sprint's goal:** Sprint 6: a standard tag list exists, and search matches everyday words
  to those tags (sprints/sprint-6-plan.md).
- **In progress:** "My places" with AI search (spec 010) is on the `my-places` branch with a
  Vercel preview, not yet merged. Next step: test the ChatGPT and Claude buttons and return link
  with real accounts on a ZIP outside Utah.
- **Live at:** https://resource-navigator-provo.vercel.app (demo sign-in, Provo places only until
  `my-places` merges)
- **Biggest open risks:**
  - Assuming the church wants this app. The professor brought the idea; no bishop or Relief
    Society president has confirmed the need yet.
  - AI-found places may be wrong, and most places leaders see will be unchecked. Nobody has yet
    tested whether leaders will use their own AI to find places.

## How this repo works

- Non-code work is committed as files, same as code. Interviews, experiments, pricing models,
  and usability findings all live here.
- Specs go in `specs/` and are written before building. When asked to build something
  non-trivial, check for its spec first. If there is none, draft one and confirm it before
  writing code.
- Meaningful choices get a numbered record in `decisions/`, written when the choice is made,
  including what was rejected and why.
- Sprint plans and reviews live in `sprints/`. The plan is committed on day one.
- Never put real names, emails, or phone numbers in this repo. Anonymize.

## Stack and conventions

- **Stack:** Next.js 16.3 (App Router), React 19, TypeScript, Tailwind 4, in `product/web`. No
  database yet: shared places are in code behind a swappable data source (decision 002), and a
  leader's own places are in browser `localStorage` (decision 008). Demo sign-in (decision 003).
- **Deploy:** Vercel project `find-help`, root directory `product/web`. Pushes to `main` go live; other branches get preview URLs. Manual deploy, from the repo root: `vercel deploy --prod`. `AUTH_SECRET` is set in Vercel.
- **Testing and style:** [fill in as they emerge]

## Working with me

- Ask before large refactors or before adding a dependency.
- When I am wrong about something technical, say so directly and explain why.
- Show me the plan before executing anything that touches more than a couple of files.

## Voice

Copy that users read sounds like: [2 or 3 adjectives, plus one example line]
