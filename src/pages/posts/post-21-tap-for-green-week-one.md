---
layout: ../../layouts/MarkdownPostLayout.astro
title: 'Tap for Green: My Players Started Writing the Roadmap'
pubDate: 2026-12-05
description: 'Three suggestions from two players, each marked done: deck color dots, one-tap game locking and blackout dates. Plus the spelling fix that broke organizers.'
author: 'Andrew Garman'
image:
  url: '/images/compressed/post21/thank-you-page.webp'
  alt: 'The Thank you page from Tap for Green’s tour, over a forest banner with a glowing acorn. Under “Built” it credits a made-up player, Cedar, for decks locking when a phase starts and another, Birch, for colored deck dots. Under “On the way” it credits Rowan for a calendar file.'
  width: 1400
  height: 961
tags: ['claude', 'web-components', 'accessibility', 'discord']
type: spellbook
---

# Tap for Green: My Players Started Writing the Roadmap

[Last time](/posts/post-20-tap-for-green/), [Tap for Green](https://tapforgreen.com) went from a spreadsheet to a live site in one very long day. I had added a suggestion box to it: each league gets a shared list, and each idea is marked New, Planned or Done.

Then people used it. By the end of the next day, two players in my league had left three suggestions. All three are marked Done, and each was live within about four hours of being written. They're the best part of everything that's happened since, and I built them the same way as the rest: me steering, Claude Code writing the code.

## “Just colored dots”

The first one, from one of my players:

> On the Players & Deck page, can we get something that says the colors they're playing? The pips would be best rather than words. It doesn't even have to be the mana symbols themselves, just colored dots.

That's a great piece of feedback. It names the page, says what's wanted and says how little would be enough. So that's what got built: small dots, not the game's own symbols.

“Rather than words” needs one qualification. A dot alone says nothing to a screen reader, and color alone isn't enough to carry information, so every set of dots also has the color names attached to it. Colors are optional, and since they only describe a deck, you can set them even after it's locked.

<img src="/images/compressed/post21/deck-color-dots.webp" alt="A list of made-up players and their decks. Under each name is a row of small colored dots for the deck’s colors, from one green dot for Maple to all five for Rowan, with status such as “Within limits, Locked”, “Over cap” or “Needs link”, and the deck’s price." width="1400" height="749" loading="lazy" />

## “Lock in the game for all four players”

The other two came from a second player, six seconds apart. The first:

> Automatic Game Scheduling: The fourth player to vote for a specific date and time should have the option to lock in the game for all four players. This would automatically clear their other previously committed time slots, freeing them up for other potential games and reducing scheduling conflicts.

Now when the last player says Yes, they're offered a one-tap lock for the whole pod.

The second half changed on the way in. The goal was fewer scheduling conflicts, but actually clearing people's answers would destroy something they'd told us, and game dates move. So nothing gets deleted. Anyone with another game within two hours shows as **Booked**, a pod can't lock a time someone is booked for, and if that game's date is cleared, their own Yes comes back. Before you lock, a window lists the other games' times it will affect.

## “Blackout dates”

And the second:

> Blackout Dates: Add an option for players to designate blackout dates. This does not need to be broken down by the hour, assuming most players are generally available in the evenings. Players could simply block out dates when they are completely unavailable. This would also provide a visual indication or notification to anyone attempting to schedule a game on those dates.

Again, the useful part is the scoping: whole days, no hour-by-hour calendar. You can black out a day or a range. You show as **Out** on those days, you aren't counted as free, and the pod can't lock that day, though an organizer still can set it.

It also opened a door. Once the site knew when people _couldn't_ play, it made sense to ask when they like to. Players can now give their favorite days and hours, and a game with no date gets a short list of times that suit everyone who has answered, minus the blackouts.

<img src="/images/compressed/post21/times-that-suit-everyone.webp" alt="A card headed “Times that suit everyone”. It says 3 of 4 players have set a preferred playtime and Alder hasn’t, and that blacked-out days and other games are left out. Three dates follow, Saturday December 5 and Thursdays December 10 and 17 at 6:30 PM, each with an “Add this time” button." width="1236" height="491" loading="lazy" />

## Saying thanks

A suggestion box where ideas vanish trains people to stop using it. So alongside those two features came a **Thank you** page for league members. When an organizer marks an idea Planned or Done and writes a line of thanks, it shows up there with the name of the person who suggested it. That first one-line box turned out to be too small for a proper thank-you, so the same night it became a text area with room for 500 characters.

You can see how it looks, with made-up people, on the [tour](https://tapforgreen.com/tour/player/thanks/). That's the page at the top of this post.

## Standings that show their work

With live scores on, the winner of a phase's first game got the “most wins” bonus immediately. That put them five points ahead of someone with exactly the same game points. Now a live score is only your average game points, and the phase awards wait until the phase is over.

Hiding them entirely would be no fun, so the League page shows how they're trending: who leads each award, and what would be added if the phase ended now.

<img src="/images/compressed/post21/phase-awards-trending.webp" alt="A card headed “How the phase awards are trending”, noting that nothing is added until Phase 2 is complete. Most wins: Birch and Alder, 1 win. Top average points: Alder, 11.00 over 1 game. Best average finish: Birch and Alder, 1.00. The last two count once someone has played 3 games. If the phase ended now: Birch +5 and Alder +5." width="1350" height="645" loading="lazy" />

Any player's row also opens to every game they played, and any game opens to where its points came from. And since not every group wants averages, a league can now add up game points instead.

## The spelling fix that broke organizers

A design audit turned up British spelling on screen. I'm in the US, so “organiser” became “organizer” everywhere people could see it. The commit message even says that stored roles were unchanged.

They were. But one thing you can't see changed too:

```diff
-<option value="organiser">Organiser</option>
+<option value="organizer">Organizer</option>
```

The label is for people. The value is for the server, and the server was still doing this:

```ts
input.role === 'organiser' ? 'organiser' : 'player';
```

Anything that wasn't exactly `'organiser'` became a player. So choosing **Organizer** when adding or editing someone saved them as a player, with no error. Editing an existing organizer would have sent the same wrong word. It was fixed a day and a bit later.

Putting the `s` back fixes the symptom. The more useful change is that the server no longer guesses:

```ts
/** A role the server doesn't know is refused: quietly reading it as "player" would demote someone. */
const roleOf = (value: unknown): Role =>
  value === 'organiser' || value === 'player' ? value : bad('Pick Player or Organizer');
```

Last post's bug was a CSS rule the browser dropped without a word. This one is the same shape: a fallback that was there to be forgiving, hiding a mistake. Display text and stored values can disagree on spelling forever, as long as something complains when they get mixed up.

## Tappit talks

At the end of the last post I said “maybe” to Tappit popping in from the edges of the home page. He does now, once per section, with a line of table talk.

<img src="/images/compressed/post21/tappit-pops-in.webp" alt="The Tap for Green home page. A sample league’s standings show one player opened to the points from each game. In the bottom corner a cartoon squirrel in a green cloak leans in with a speech bubble that reads “I create a Treasure.” Beside the standings is the heading “Every league, one hollow”." width="1400" height="875" loading="lazy" />

I like it, and it's also exactly the kind of flourish that gets annoying or shuts people out. So it has rules:

- It's decoration, so it's hidden from screen readers.
- It never takes a click or a tap.
- Each section gets one line, once, and a fast scroll past doesn't set it off.
- If your device asks for reduced motion, nothing slides. The same lines sit as quiet text under each section.

That last one starts with a media query check in the script:

```ts
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
```

## A league you can poke

The league itself is invite-only, which makes it hard to show anyone. So there's now a [public tour](https://tapforgreen.com/tour/): the real pages, with a made-up league, as a player or an organizer. Nothing you try is saved. The screenshots of league pages here came from it, so the names in them are invented.

Demos rot, so this one has tests that fail when the site grows something the tour doesn't account for, and a Claude Code skill that says how to bring it up to date. Its dates are all relative to today.

There's also a public [What's new](https://tapforgreen.com/changelog/) page, with a small dot in the footer when there's something you haven't read. It has a skill too, and a test that fails if an entry names anyone from my league.

## Also this week

- A league can now lock decks when a phase starts, with changes by request. My league also prices every card at its cheapest printing, so a fancy foil doesn’t eat your budget.
- Organizers can connect the Discord bot to their own server and pick a channel, with a test message to prove it works.
- Game reminders can arrive on the morning of the game instead of a set number of hours before.
- Results, Rules and the league Builder were redesigned for phones, mostly by replacing sideways-scrolling tables with things that open.
- Games that are waiting on you get a badge saying what they need.

Google sign-in, the other thing I mentioned, is still listed on the home page as planned.

---

_Tap for Green is unofficial Fan Content permitted under the Wizards of the Coast Fan Content Policy. It is not approved or endorsed by Wizards._
