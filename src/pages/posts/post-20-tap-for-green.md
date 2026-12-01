---
layout: ../../layouts/MarkdownPostLayout.astro
title: 'Tap for Green: A Commander League Site, a Squirrel and One Very Long Day'
pubDate: 2026-11-30
description: 'Building a Magic: The Gathering league manager with Claude Code: shaped CSS themes, a CSS bug that was reported as working, a mascot named Tappit, and rules you can share as a link.'
author: 'Andrew Garman'
image:
  url: '/images/compressed/post20/home-page-tappit.webp'
  alt: 'The Tap for Green home page. Beside the headline “Gather your scurry.” and a gold “Sign in with Discord” button, a cartoon red squirrel in a green cloak stands on a stump in front of a forest, holding up a card with an acorn on it. A nameplate below reads “Tappit, Keeper of the stash”.'
  width: 1280
  height: 800
tags: ['claude', 'web-components', 'css', 'nodejs', 'discord']
type: spellbook
---

# Tap for Green: A Commander League Site, a Squirrel and One Very Long Day

Our league of preconstructed Commander decks had its rules in a spreadsheet. I wanted somewhere my friends could pick game nights, report results and watch the standings. The first commit for [Tap for Green](https://tapforgreen.com) landed at 9:51 in the morning. By 11 that night there were nineteen commits, the site was live, and it had a squirrel.

I built it with Claude Code. I steered, from my terminal and sometimes from my phone, and it wrote the code. For the bigger visual changes it mocked up designs first, and I approved them or sent them back. The repository is private, because the season setup has my friends' names in it.

## The pieces

The website is [Astro](https://astro.build/) with [Lit](https://lit.dev/) web components, hosted on Netlify. Behind it is a small Node API with a SQLite database and Discord sign-in, which for now runs on my own computer in WSL, reached through a Cloudflare tunnel.

The important decision is that **the rules are data**. Each league has its own copy: points for placing, bonuses, eliminations, achievements and how ties work. Organisers edit them on a page, and standings are scored from whatever is there. My league's rules started as that spreadsheet and are now a template called “Precon league”.

Around that grew the things a real group needs: suggested game times in your own time zone, a warning when someone might be double-booked, a league switcher, and a place to suggest features.

## Themes that change shape

My friends asked for color themes based on Magic's color combinations. We ended up with 32. Then I asked what it would look like to use CSS border shapes to give the colors their own feel, and not only their own paint. Green got leaf corners, Black got cut corners and jewels, White got stepped deco, Blue got scoops and capsules, and Red got slashed edges.

<img src="/images/compressed/post20/five-border-shapes.webp" alt="The same “Suggested times” card shown five times, labeled Green, Black, White, Blue and Red. Green has rounded leaf-like corners on a dark forest background; Black has cut corners and six-sided buttons in purple; White is cream with stepped corners; Blue has scooped corners and pill-shaped buttons; Red has sliced corners and slanted buttons." width="1400" height="1076" loading="lazy" />

The player names in these screenshots are made up.

## The bug that was reported as working

The shaped themes give the standings' rank numbers their own badges, drawn with `::before` and `::after`. One rule looked like this:

```css
html[data-shape='black'] :is(pl-rank::before, pl-rank::after) {
  clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%);
}
```

It looks reasonable, and it does nothing. **Pseudo-elements aren't allowed inside `:is()` or `:where()`.** Both take a forgiving selector list, so the browser quietly drops what it can't use, with no error to tell you. The Black and White badges shipped as plain squares.

Worse, Claude had told me they were working. It found the problem during the next round of design work, said that its earlier report was wrong, fixed the selectors and added a test that fails if a pseudo-element ever goes inside either one again. That's the part I'd copy: a mistake that fails silently deserves a check that fails loudly. It's also a good reminder to look at the thing yourself.

## A table that didn't fit

Picking a game time started as a table: one row per time and one column per player. On my phone it scrolled sideways, and even on a desktop “No answer” broke onto two lines.

It's now a block for each time, with a grid of answers. On a narrow card the cells sit two across, and these selectors shade them like a checkerboard:

```css
.slot-answers li:nth-child(4n + 2),
.slot-answers li:nth-child(4n + 3) {
  background: color-mix(in srgb, var(--text-1) 10%, transparent);
}
```

When the card is wide enough, a container query puts a pod of four or fewer in one row and shades every other cell.

<img src="/images/compressed/post20/suggested-times-grid.webp" alt="A card headed “Suggested times”. Two dates, Wednesday January 6 and January 13 at 8:00 PM, each show “1 of 4 can play”, with Lock in and Remove buttons. Under each is a row of four cells in alternating shades for Birch, Maple (you), Rowan and Hazel. Maple has a green Yes button and the others say “No answer”." width="824" height="610" loading="lazy" />

My reaction was “that looks so much better”.

## Meet Tappit

I asked for a fantasy-style home page with big, Blizzard-like sections, and some squirrel flavor, because I play Chatterfang. The first design drew its squirrels in code. My feedback was roughly “A for effort”: I loved the big sections, but the CSS animals weren't doing it. They were cut, leaving gradients and a few subtle acorns.

Later I brought a proper mascot, and we named him **Tappit, Keeper of the stash**.

His picture had a solid black background, which is awkward when his outline is black too. Claude cut it out by spreading in from the edges and keeping a margin of black next to anything colored. The first try ate slivers of his dark green cloak, which showed up clearly against a hot pink test background. A stricter idea of “background” fixed it. His whiskers are still a little ragged up close, and a real transparent export would be better.

One more CSS lesson came with him. On phones he's meant to overlap the forest art, but he sat below it. The tests passed. The measurements didn't. An existing `.landing figure { margin: 0; }` was more specific than the new class rule, so it won.

## Rules you can send to a friend

If every league owns its rules, people should be able to swap them. **Share rules** now gives you a link, a short config code or a JSON file. It carries the scoring rules and each phase's deck limits, with no player list, dates or results.

The code is the JSON, compressed with the browser's `CompressionStream` and encoded so it survives being pasted. It isn't a hash or a secret: anyone who has it can read it. In the link it sits after the `#`, so it isn't sent with the request for the page.

Two details mattered more than the format:

- **An import is someone else's input.** It goes through the same validation as the editor, and unpacking stops at a size limit, so a short code can't expand into something huge. There's a test that tries it.
- **Old results point at rules by ID.** When you import into a league, items are matched by their wording. The same item keeps its ID, so past games still score, and a differently worded item can never take over an old one's ID.

Nothing changes on import until you've seen a preview, loaded it and published it.

## The Discord bot

The bot only announces things: a weekly schedule, game reminders and results. It sends them over Discord's HTTP API without keeping a live connection, so there are no slash commands to register yet, and it may show as offline while working perfectly.

Plain test messages worked in my own server. The next step was cards, which Discord calls embeds, and the code turned up two catches. The bot was setting the flag that hides embeds, which had to go. And a mention inside a card doesn't notify anyone, so reminder mentions sit in the text above it. As I write this, I've sent the test cards to my own server, they aren't committed yet, and the bot isn't announcing to my league.

## What I'd tell myself this morning

- **Approve the design, then still check the build.** The badge bug and the squished phone table both got past “it's done”.
- **Looking beats asserting.** Screenshots on loud backgrounds and real phones found things that passing tests didn't.
- **Say what you want, including when you change your mind.** “I love it, but” was some of the most useful feedback I gave all day.

Next up: announcements for my league, Google sign-in, and maybe Tappit popping in from the edges of the home page with some table talk. If other people start using it, the API moves off my computer, either to proper hosting or to a Raspberry Pi.

---

_Tap for Green is unofficial Fan Content permitted under the Wizards of the Coast Fan Content Policy. It is not approved or endorsed by Wizards._
