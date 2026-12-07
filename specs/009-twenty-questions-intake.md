# Spec 009: "20 Questions" intake

**Status:** Building
**Date:** 2026-12-07

## Problem

Intake opened with "What do they need most right now?", a checklist. It only catches needs the
helper already knows about. People seldom bring up everything on their own. That's why the
missionaries' Discussion Supplemental Questions sheet covers every area of life (safety, housing,
work, health, addiction, legal, jail). The app should bring every need to light the same way,
without making anyone go through every question.

## What we're building

A branching intake that works like 20 Questions. It replaces the needs checklist.

- **One broad question per area of life.** Only a yes leads to more questions in that area.
  If they say no to "Do you have any health needs?", no other health questions are asked.
- **Questions are written to be read aloud to the person** ("Do you have somewhere to sleep
  tonight?").
- **Every question has Yes, No and Skip.** Skip means "rather not say." It doesn't count as a
  no, and it skips that area's follow-up questions.
- **A follow-up is only asked if some place in the app offers that help.** An area whose
  follow-ups are all left out isn't asked about either.
- **The last screen, "Here's what we heard,"** lists each need and situation that came up, and
  each one can be unchecked. This follows the sheet's "summarize and invite correction." If they
  said yes to an area but no to every follow-up, that area's needs are listed so the helper can
  pick one. If nothing came up, every need is listed.
- The results URL and matching don't change, so old links still work.

### The question tree

Bold questions are asked of everyone. Indented questions are asked only after a yes to the
question above them.

1. **Safety: Is anyone hurting you, or making you feel unsafe?** → fleeing abuse
   - Do you need a safe place to stay away from them tonight? → Homeless Services
2. **A place to stay: Is where you're staying a problem right now, like having nowhere to sleep,
   being about to lose it, or being behind on rent?**
   - Do you need somewhere to sleep tonight? → Homeless Services
   - Do you need showers, laundry, a mailing address or a place to keep your things? → Homeless Services
   - Are you about to lose your home, or behind on rent? → Housing
   - Are you looking for a place to live long term? → Housing
   - Do you have a pet with you? → has a pet
3. **Who's with you: Is anyone with you, like children or a partner?** (No → on their own)
   - Do you have children with you? → with children
   - Do you have a spouse or partner with you? → with a partner (if both, "with children" is
     used for matching and the summary shows both)
4. **Everyday basics: Are you short on everyday basics, like food, clothes, a phone or a way to get around?**
   - Do you need food? → Food
   - Do you need clothes, a coat, blankets, baby items or things for a home? → Clothing/Household
   - Do you need a phone, or help with power, gas, water or internet bills? → Utilities
   - Do you need a ride, a bus pass or gas? → Transportation
   - Are you missing a photo ID or your birth certificate? → ID Replacement
5. **Health: Do you have any health needs, like for your body, teeth or eyes, your mind or
   feelings, or with drugs or alcohol?**
   - Do you need a doctor, dentist, eye doctor or medicine? → Medical
   - Have you been feeling very down, anxious or overwhelmed? → Mental Health
   - Has drinking or drug use made things harder for you? → Addiction
   - Do you have a disability that makes it hard to work?
     - Are you already approved for SSI or SSDI? Yes → approved for disability; No → Disability
6. **Work and school: Do you want help with work or school?**
   - Would you like help finding a job, even temporary work? → Employment
   - Would you like to finish school, get a GED, learn English or learn a trade? → Education
7. **Legal: Are you dealing with anything legal, like court, jail or prison, immigration, family
   matters or taxes?**
   - Do you have a court date, an eviction, or a family or tax matter? → Legal
   - Have you been in jail or prison in the last few years? → recently released
   - Do you need help with immigration? → Legal + immigrant
8. **About you** (asked of everyone; each one can be skipped)
   - Have you served in the military? → veteran
   - How old are you? (Under 18 / 18 to 24 / 25 to 59 / 60 or older)
   - Are you more comfortable in a language other than English? → immigrant
   - Are you a man or a woman?

Someone with no needs answers 11 questions. Most people will answer about 15 to 20.

## Out of scope

- Questions from the sheet that no category or group fits yet: income, SNAP/Medicaid already
  applied for, probation or parole, family who could help, goals and next steps.
- Storing answers. They still travel only in the URL.
- Matching on HQ subcategories.

## Definition of done

- [ ] Saying no to an area skips every question in it.
- [ ] Going Back and changing a yes to a no drops everything that yes added.
- [ ] The summary screen lets the helper uncheck anything before searching.
- [ ] Tried by a DI worker or bishop on a phone. Goes to `main` only after the builder approves it.
