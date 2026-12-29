---
layout: ../../layouts/MarkdownPostLayout.astro
title: 'Tap for Green: Every Page Gets a Phone Version'
pubDate: 2026-12-29
description: 'A week of making a league site work on a phone: design a page first, build it, let a browser walk it, and the small decisions, like tap-to-cycle answers, that decided how it feels.'
author: 'Andrew Garman'
image:
  url: '/images/compressed/post24/three-phone-screens.webp'
  alt: 'Three phone screens side by side from Tap for Green’s tour. The first is a league home page with a Needs you card listing a double booking and two games that need a date. The second is a schedule page with a Game 7, pick a time heading and a green Add a time button. The third is a deck page with a small commander card beside the title Nut Job, a Copy list button and a compact mana curve.'
  width: 1400
  height: 900
tags: ['claude', 'web-components', 'accessibility', 'css']
type: spellbook
---

# Tap for Green: Every Page Gets a Phone Version

Tap for Green is a site people open on their phones, and a page that has merely shrunk to fit is still a very long column. So after the bracket check and the live tracker, I went page by page. Between December 20 and 24 the deck page, card window, deck editor, story editor, story page, league home, schedule and players page each got a version made for a thumb.

## The routine

Every page followed the same loop:

1. I ask Claude for a **design** of the page on a phone. It makes a canvas with a Before and an After at 390 by 844 pixels, and the After is interactive, so I can open the folds and tap the tabs before any real code exists.
2. I argue with it, then say “build it”.
3. Claude builds it in the real components and runs the checks: type check, unit tests, a build, and a browser walk through the tour.
4. I say “ship it”.

The tour is a read-only copy of the site with a made-up league, which means a browser can click through every page without touching anything real. That walk-through is what makes this loop safe to repeat: it takes about five minutes and it tells me when I’ve broken something I wasn’t looking at.

## Before and after, in pixels

The shared deck page is the clearest example. In the tour on a phone-sized screen it was about 6,500 pixels tall. The commander picture alone pushed the deck’s title down to roughly 690 pixels, and the mana curve, the colors panel, a five-select control grid and two stacked lists of changes all came before the first card.

On the new version:

- the commander is a small card beside the title,
- the price and **Copy list** come right under it,
- the mana curve is a compact chart and the long colors breakdown folds into one line (“Colors Green 52% · Black 48%”),
- the phase picker and a list or pictures switch stay in view while group, sort and prices fold into one row,
- what changed since the last phase is two tabs, **Out** and **In**, instead of two lists stacked on top of each other,
- and a strip of group names (Creature 29, Land 38…) stays pinned while you scroll, each one jumping to its group, and each group folds.

I should be straight about the number: my last measurement of that page was about 6,800 pixels, taller than before. Every card row grew to 46 pixels high so a thumb can hit it. The top of the page got much shorter and the list got longer, and I decided that was the right trade.

## Tap to cycle

The schedule page asks everyone the same question about every suggested time: yes, maybe or no. The obvious design is three buttons per time. On a phone with five suggested times, that’s fifteen buttons.

I picked the other design, for space. Your answer is one button, and each tap moves it along:

```ts
const NEXT: Record<string, Answer | null> = { '': 'yes', yes: 'maybe', maybe: 'no', no: null };
```

Blank, then Yes, then Maybe, then No, then blank again. It’s less discoverable, so the banner above the times says “Tap your answer on a time to switch it.” In return, each time is a small card and the whole page fits in a couple of screens.

It also taught me something about accessibility. The button’s visible text is your answer, like “You · Yes”, and I’d given it a longer label for screen readers that began with something else. The accessibility check in the tour flagged it, correctly: a button’s label has to contain its visible text, or someone using voice control who says “tap You Yes” can’t find it. The fix was to start the label with what’s on screen: “You · Yes. Your answer for…”.

## The tour as a safety net

On a phone, the Players page became a list of rows, and tapping a row opens a window with that player’s actions. That removed the “Options for…” buttons, and three older steps in the tour walk-through failed at once, because they looked for those buttons. The walk-through caught it before anything shipped, and updating its steps is now part of every page’s change.

## What I haven’t seen

All of this was built and checked in a desktop browser pretending to be an iPhone 13, against a made-up league. The deck I tested with in the tour has no prices, so how a price line sits next to a long deck name is a guess, and so is how commander art is cropped in the Players page’s card grid. Looking at all of it on a real phone with a real deck is the check still ahead of me.

Next post, a different kind of change: the website is on Netlify, but the part of Tap for Green that holds the league’s data has been running on my own computer. That’s moving.
