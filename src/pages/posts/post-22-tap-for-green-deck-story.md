---
layout: ../../layouts/MarkdownPostLayout.astro
title: 'Tap for Green: Every Upgraded Precon Has a Story'
pubDate: 2026-12-11
description: 'A deck builder I didn’t think I could easily make, public deck pages, and an upgrade story that only says what it actually knows.'
author: 'Andrew Garman'
image:
  url: '/images/compressed/post22/deck-page.webp'
  alt: 'A public deck page for a made-up deck called Nut Job. The commander card, Hazel of the Rootbloom, sits tilted on the left. Beside it are the tags squirrels, sacrifice and tokens, a price of $194.35, a mana curve chart, and buttons to copy the list or read the upgrade story. Below are menus for phase, grouping, sorting and view, then a Heaviest hitters row of cards led by Parallel Lives and Craterhoof Behemoth.'
  width: 1200
  height: 750
tags: ['claude', 'web-components', 'accessibility']
type: spellbook
---

# Tap for Green: Every Upgraded Precon Has a Story

[Last time](/posts/post-21-tap-for-green-week-one/), my players were writing the roadmap for [Tap for Green](https://tapforgreen.com). Since then I’ve gone somewhere I’d been avoiding: decks.

I wasn’t against building a deck builder. I just didn’t think I could do it very easily, and Moxfield and Archidekt already do it well. I’m still not trying to replace them. What I want is the thing they don’t know about: your play group. What did you change between phases? Are you under the league’s cap? What’s the story of this deck?

As before, I steered and Claude Code wrote the code, usually mocking a screen up before building it.

## Prices first

None of this works without prices. The server now downloads card data from [MTGJSON](https://mtgjson.com) every day and keeps the cheapest printing of each card, which is how my league counts.

The first thing I did was price my own deck. The same list, at each card’s cheapest printing, on December 10:

| Where        | Total   |
| ------------ | ------- |
| Mana Pool    | $52.98  |
| TCGplayer    | $64.54  |
| Card Kingdom | $152.76 |

“What’s this deck worth?” turns out to depend a lot on who you ask. A league has to pick one.

## A builder, in three steps

Editing a deck used to happen in a small pop-up. It was tight, so it became its own page, and then that page grew:

1. **Search** for a card by name and add or remove it.
2. **Totals** that follow along: card count, price against the phase cap and the mana curve.
3. **Pictures**, in the search results and for the whole list.

<img src="/images/compressed/post22/deck-editor-totals.webp" alt="The deck editor with a sample squirrel deck. It reads 101 of 100 cards and $102.45, which is $42.45 over the $60 cap, beside a mana curve chart. A line says “Not recognized: Sol Rnig”. Below, a search for “squirrel” lists cards with small pictures, types, prices and Add buttons." width="1328" height="1346" loading="lazy" />

The list underneath is still plain text, so you can paste an export from anywhere. That means “add a card” is really “edit someone’s text without wrecking it”, and there’s a trap in it. In a pasted list, a card sitting right under the `Commander` heading _is_ the commander. Append to the end of a short list and you’ve accidentally promoted a Sol Ring:

```ts
// Straight under the commander it would be read as one, so it gets a blank line first.
const above = lines
  .slice(0, at)
  .reverse()
  .map((l) => l.trim())
  .find((l) => !l || OUTSIDE.test(l) || INSIDE.test(l));
lines.splice(at, 0, ...(above && /^commander\b/i.test(above) ? [''] : []), `1 ${name}`);
```

New cards also go above any sideboard, so they actually count.

## Share a deck, not your name

You can make your deck public, and give it a name and a few tags. The link shows the cards, prices and mana curve, with your commander front and center. It doesn’t show your name or your league’s, and **Stop sharing** kills the link.

The view controls started as rows of buttons. Four rows of buttons is a lot of buttons, so phase, grouping, sorting and list-or-pictures are now dropdowns.

## The story only says what it knows

Because each league phase keeps its own card list, the site can tell how a deck changed without anyone writing a word.

<img src="/images/compressed/post22/upgrade-story.webp" alt="Part of an upgrade story for a sample deck. A bar chart shows what four versions are worth, from $91.68 to $194.35. Under “First upgrades”, with 7 in, 7 out and $10.77 more, Pitiless Plunderer is spotlighted as the priciest new arrival, followed by pictures of the cards that came in." width="1280" height="900" loading="lazy" />

My favorite part is what got left out. The mock-up paired each cut card with its replacement, and it looked great. But the site can’t know that. It sees seven cards leave and seven arrive, not which one took whose seat. So the real page shows **Came in** and **Went out**, and spotlights the priciest new arrival without claiming why it’s there.

Same with the chart. Every version is priced at the same day’s prices, not what the cards cost back then, and the page says so right under it.

The upgrades in these screenshots are invented, on a sample deck. You can poke at it on the [tour](https://tapforgreen.com/tour/player/story/), which shows no prices so they can’t go stale.

## Also since last time

- **A live tracker** on bigger screens for entering results while the game is still going: tap what happens, mark who gets knocked out and places fill themselves in. A reload doesn’t lose it.
- **Time zones** you can choose, for the friend who’s never in the league’s.
- **Discord announcements** are out of testing.

## What’s next

Deck and story links already show your commander and a short summary when you paste one into Discord. Next, I’d like you to be able to write up a deck that isn’t in a league at all, because the story is the fun part.

---

_Tap for Green is unofficial Fan Content permitted under the Wizards of the Coast Fan Content Policy. It is not approved or endorsed by Wizards._
