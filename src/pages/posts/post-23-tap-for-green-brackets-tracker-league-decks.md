---
layout: ../../layouts/MarkdownPostLayout.astro
title: 'Tap for Green: A Bracket Check, a Shared Tracker and Decks That Live in the League'
pubDate: 2026-12-29
description: 'Eighteen days of Tap for Green in three stories: a bracket check that only claims what it can know, a live game tracker that treats every tap as an event, and one deck that grows with the league.'
author: 'Andrew Garman'
image:
  url: '/images/compressed/post23/deck-page-wide.webp'
  alt: 'A deck page from Tap for Green’s tour on a wide screen, under a forest banner with a glowing acorn. The deck is called Nut Job. Its tags are squirrels, sacrifice and tokens, and a bar chart of the mana curve is split into black, green and colorless. The commander card, Hazel of the Rootbloom, is tilted at the lower left.'
  width: 1400
  height: 900
tags: ['claude', 'web-components', 'nodejs']
type: spellbook
---

# Tap for Green: A Bracket Check, a Shared Tracker and Decks That Live in the League

[Last time](/posts/post-22-tap-for-green-deck-story/) I had public deck pages and upgrade stories. Since then the site’s change log has gone from a handful of entries to well over a hundred, and I can’t write about all of them. These are the three that changed how my league actually works. As before, I steered and Claude Code wrote the code, usually mocking a screen up first.

## A bracket check that only claims what it knows

Commander has brackets now, and a league that sets a bracket cap needs some way to check decks against it. So a deck’s page got a **Bracket check**. It counts Game Changers, extra turns, mass land denial and combos in the saved list, then says the lowest bracket the deck can be in. Combo data comes from [Commander Spellbook](https://commanderspellbook.com).

The important word there is _lowest_. A list can tell you what a deck has, never how it plays, and the header of the file says so:

```ts
/**
 * ... A list-based check, so it can only say what a deck has at least, never what it plays like.
 */
export const BRACKETS = [
  'Exhibition',
  'Battlecruiser',
  'Clash',
  'High-Power',
  'Unlimited',
] as const;
```

That one sentence shaped the rules around it. An organizer can set the highest bracket a phase allows. A deck is only _over_ the cap when its minimum is above it, and a deck over the cap won’t lock by itself, though an organizer can still accept it. The check never says a deck is safe. It says when it can prove a deck isn’t.

There’s also a Game Changers page now, which groups the cards by color, type or category and can show them as names or as the cards themselves.

## Tracking a game together

Scoring a game in Tap for Green means tapping things: who’s out, who got a bonus, how many eliminations. Doing that on four phones at one table is the problem the tracker is for.

So now anyone in a pod can open the **Live tracker** on the same game. Every tap shows up on everyone’s screen within a few seconds, with who made it. It polls every few seconds, which is plenty fast for a card game.

The design that made this work is that a tap is an event, and a game’s scoresheet is just what you get by applying the events in order:

```ts
/** What a tap did. Marks say whether to turn something on or off, so two people marking the same thing agree. */
export type TapBody =
  | { kind: 'out'; playerId: number }
  | { kind: 'mark'; playerId: number; list: 'bonuses' | 'achievements'; item: string; on: boolean }
  | { kind: 'count'; playerId: number; item: string; delta: 1 | -1 }
  | { kind: 'seed'; result: GameResult };
```

A few things fall out of that for free:

- **Undo** is an event being taken out of the list. Anyone in the pod can do it.
- **Two people tapping the same thing** isn’t counted twice. The second one is told it’s already done, because marks say “on” or “off” instead of “toggle”.
- **Nothing counts** until someone submits the result.

The same events helped the match summaries too. When a game was tracked live, the summary now says when each player was marked out, and their life chart drops to zero at that moment. Everyone who finished below first now counts as knocked out, even if they never got to 0 life in Convoke.

## One deck that grows with the league

Players could already build decks on their own, outside any league, and a league had a separate deck editor where you saved a list for each phase. That meant two places to look and a step to say “this save is the one my phase plays”.

Now the league’s deck editor saves into your own deck as well. It’s one deck that grows phase by phase: each phase plays the list you saved for it, and earlier phases keep what they played. You can name a save in the deck’s history and pick the phase that plays it in the same step, and in a league that prices by the cheapest printing, the price gets worked out for you.

Then I added a switch to turn all of that off. An organizer can turn the deck tools off for a whole league in its rules. Players then give a link to their deck and the price they typed, and that’s all. Each player can also switch the tools off for themselves in a league. A league that only wants a link and a price doesn’t have to carry a deck builder.

## What’s next

I spent the days after that on something I’d been putting off: making every page work properly on a phone. That’s the next post.
