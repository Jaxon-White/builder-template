# Spec 010: My places (a leader's own local list)

**Status:** Building
**Date:** 2026-12-09

## Problem

Every place in the app is in the Provo area. A bishop, Relief Society president or DI worker
anywhere else opens the app and finds nothing they can use. The national and state lists we
already gathered (`resource-lists/federal.json` and the `states/` files) show that good local
lists exist everywhere, but there is no way to bring them into the app. Nobody outside Utah has
asked for this yet. It's a bet that the app can be useful beyond Provo.

## What we're building

A **My places** page where every leader builds their own list of places, mostly by having their
own AI find them (below), plus custom places they type in. The app works only from that list
(changed 10 Dec, see Changes).

- **Saved only on their device.** Places are kept in the browser's own storage
  (`localStorage`) and never sent to the server. Nobody else sees them. There is no new backend
  and no new dependency (decision 008).
- **Add, edit and delete** a place from My places, which is linked from the header.
- **The add form is short.** Only the name, main category, and either a phone number or an
  address are required. Optional fields: other categories it covers, city, state, a short
  description, daily hours (the same hours fields upkeep uses), open 24 hours, walk-ins welcome,
  free, website, who it's for (HQ's For groups), who qualifies, how to apply and what to bring.
- **Everyone starts on Find places.** With an empty list, the home page is the Find places
  screen: the AI search first, then "Add a custom place," then the Provo starter. Find help and
  Resources say "No places yet" and link there.
- **The finder uses only the leader's list.** Intake results and the Resources tab show their
  places. Intake asks only about needs their places cover, the same rule spec 009 uses.
- **The Provo list is an opt-in starter.** "Near Provo, Utah? Use our phone-checked places" is a
  switch on My places. When on, the 10 shared places join the leader's list, live from the
  server, so upkeep corrections and "Vetted" badges still apply. It's a saved setting on the
  device, not a copy.
- **Their cards say "Added by you"** in place of the "Confirmed by phone" badge, so nobody
  mistakes them for places the upkeep team checked.
- **"Open now" uses the device's time zone** for their places, not Utah time.
- **A clear warning on My places:** "Saved on this device only. Clearing your browser or
  switching phones loses this list."

### Fill your list with your own AI

Typing places in one at a time is slow, so My places can also have the leader's own AI find them.

1. **Enter a ZIP code and pick the state.** The app builds a prompt that tells the AI to:
   - search the web for places near that ZIP, using HQ's 18 categories;
   - start with the right pages for that state and ZIP, taken from `resource-lists/federal.json`
     (211, the state's SNAP and WIC pages, Centers for Independent Living, CareerOneStop, and others);
   - give a source page for each place, and leave a fact blank rather than guess (decision 005);
   - return at most 15 places, as JSON in the app's format;
   - end with a link back to the app that carries the places, plus the same JSON in a code block.
   - stop and say so if it can't search the web.
2. **Tap "Search with ChatGPT" or "Search with Claude."** The chat opens with the prompt
   already filled in (`chatgpt.com/?q=` and `claude.ai/new?q=`), and the leader presses Enter.
   A **Copy prompt** button works with any other AI.
3. **Tap the link the AI gives back.** It opens `/my-places/import#<places>`. The part after
   `#` is never sent to the server. If the link is broken, the leader taps Copy on the AI's
   code block and pastes it into the box on the same page. The app pulls the JSON out of
   whatever is pasted.
4. **Review before adding.** Each place is listed with a checkbox and its source link. Places
   with a name already in the list start unchecked. One tap adds the checked places. The leader
   can edit any place after adding it.
5. **Cards say "Found by AI · call to confirm"** with the source link, instead of "Added by you."

The prompt contains only the ZIP code and state, never anything about the person being helped.
The page says so.

Typing places in by hand stays, for leaders who don't use AI.

## Out of scope

- Sharing a list with other leaders, or saving it anywhere but the device.
- Searching from the app itself (API calls to 211, findhelp.org or an AI). The leader's own AI
  does the searching.
- Editing places on the review screen (edit after adding).
- Export or backup of the list.
- Printing a place from My places. The Print button is hidden for these places.
- Monthly upkeep calls for these places.
- Picking HQ subcategories in the form.
- Removing the upkeep role or queue. Upkeep volunteers still call the Provo list (decision 009).

## Known risks

- **The list is easy to lose.** Clearing the browser wipes it. That's acceptable for a first
  test of whether anyone outside Utah wants this.
- **A shared computer shares the list.** The list belongs to the browser, not the person signed
  in. Everyone using the same browser, such as a DI front desk computer, sees the same list.
- **We can't count use.** The data never reaches us, so the only way to know is to ask.
- **The prompt links aren't documented.** ChatGPT and Claude could change or drop `?q=`. Copy
  prompt is the backup.
- **AI answers can be wrong or garbled.** Hours are the most likely error. Source links, the
  review step, "call to confirm" and the paste box cover it, but the whole flow has to be
  tested with both AIs on a ZIP outside Utah before we rely on it.
- **Signed-out return links lose the places.** Sign-in drops the part after `#`. Leaders are
  normally signed in already. The paste box still works.

## Definition of done

- [ ] On a new browser, signing in lands on Find places. A place added there appears in the
      Resources tab and in intake results. No Provo places are shown unless the starter is on.
- [ ] Turning on the Provo starter adds the 10 checked places, with their Vetted badges, next to
      the leader's own. Turning it off removes them.
- [ ] The place is still there after the page reloads and after a new deploy.
- [ ] Editing and deleting work. Deleting the last place brings back the Find places start.
- [ ] A different browser or device doesn't see the place.
- [ ] Cards say "Added by you". "Open now" is right in the device's time zone.
- [ ] On a ZIP outside Utah, both "Search with ChatGPT" and "Search with Claude" open with the
      prompt filled in, and the places come back through the link or the paste box, reviewed and added.
- [ ] Places found by AI say "Found by AI · call to confirm" and link to their source.
- [ ] Deployed to the live URL.
- [ ] Usage: ask the DI worker and at least one leader outside Provo to add three places
      during feedback, and write down what they did.

## Changes

**10 Dec 2026: every place comes from the leader's list (decision 009).** Before, the Provo list
was the default and a leader's own places replaced it. Now every leader starts on Find places,
their AI search is the main way to add places, custom places can be typed in, and the
phone-checked Provo list is an opt-in starter. Why: the app should work the same for a leader
anywhere, and AI search makes building a list fast enough to be the first step.
