---
name: blog-post
description: Turn a brain dump into a draft post on Andrew's astro-blog (andrewgarman.com) from ANY project. Use when the user says "blog this", "write this up", "add a post", "brain dump", or wants to capture what they just built/learned/played as a blog post. Handles frontmatter, image processing, and committing in the blog repo.
---

# Contributing a blog post

The blog repo lives at `/home/dgarman/projects/astro-blog`. You may be running in a
different project — that's the point. All edits happen in the blog repo; use absolute
paths and `git -C /home/dgarman/projects/astro-blog`. Read that repo's `CLAUDE.md` if you
need styling/a11y context, but you shouldn't need it to write a post.

## 1. Capture the brain dump

The user will dump loose thoughts, bullets, voice-to-text, or just "write up what we did".
Don't interview them first. If they say "write up what we did", mine the current session
(commits, diffs, problems hit, decisions and why) for the material. Ask at most one or two
questions, and only for what you truly can't infer (e.g. "is the real bug the interesting
part, or the setup?"). Offer to take screenshots/photos they mention.

## 2. Set up the post

```bash
ls /home/dgarman/projects/astro-blog/src/pages/posts   # next number = highest + 1
```

- File: `src/pages/posts/post-NN-kebab-title.md` (use `.mdx` only if you need a component
  such as `CharacterStatBlock`; imports go right after the frontmatter).
- Create a feature branch in the blog repo: `git -C … switch -c post/NN-kebab-title`.
  Never work on `main`.

## 3. Frontmatter (exact shape)

```yaml
---
layout: ../../layouts/MarkdownPostLayout.astro
title: 'Post title'
pubDate: YYYY-MM-DD # today's date
description: 'One or two sentences; used for search snippet and social card.'
author: 'Andrew Garman'
image:
  url: '/images/compressed/postN/hero.webp'
  alt: 'Descriptive alt text — required, also used for og:image:alt'
  width: 1400
  height: 900
tags: ['lowercase', 'hyphenated'] # reuse existing tags where possible (grep other posts)
type: quest # quest | spellbook | lore | character
---
```

`type` says what kind of post it is, so pick by subject rather than defaulting:
`quest` = building a physical thing or chasing a goal (hardware, props), `spellbook` = code
and tooling, `lore` = campaigns, worldbuilding and reflection, `character` = D&D character.
After the frontmatter, repeat the title as a single `# H1`, then `##` sections. Never skip
heading levels (accessibility is the top priority on this site).

**Series:** if the post continues a project that already has posts, add its filename (no
extension) to that series' `posts` list in `src/data/series.json`, in reading order. That one
line is the whole job: part numbers and previous/next links are generated, so never edit the
other posts. A post that belongs to two stories can be listed in both series. For a new series,
add an entry with `title`, `description` and `posts`. It stays
hidden until it has two posts. `scripts/check-post.mjs` prints a NOTE when a post is in no
series, so confirm that's intended rather than assuming.

## 4. Images

Photos/screenshots go in `public/images/compressed/postN/` as WebP, max 1400px wide.
Never commit originals. Use the helper (prints url/width/height to paste in):

```bash
cd /home/dgarman/projects/astro-blog
PATH="/home/dgarman/.nvm/versions/node/v24.14.1/bin:$PATH" \
  node scripts/add-post-image.mjs <postNumber> <path/to/original.png> [descriptive-name]
```

Reference in the body with:

```html
<img src="/images/compressed/postN/name.webp" alt="..." width="1400" height="900" loading="lazy" />
```

**Hero image (frontmatter `image`):** make it **landscape, 4:3 or wider**, and one that reads
at about 300px wide, because that's how big it shows on the post. A phone screenshot or a
text-heavy UI shot makes a poor hero: it's unreadable at that size and social cards crop it.
Use it inline instead and pick a diagram, photo or crop as the hero. The page caps a tall hero
at 15rem and the lightbox opens it full size, but that's a safety net, not a design choice.

**Size:** inline images display up to about 735px wide on desktop, so export at least 735px
wide, ideally 1400px (the helper's default; it never upscales). A smaller file is stretched and
looks soft. Set `width`/`height` to the real file's pixel size, since a wrong aspect ratio
causes layout shift.

Every image needs real, descriptive alt text (what's _in_ it, incl. readable text in
screenshots); decorative images use `alt=""`. The first/hero image goes in frontmatter.
If the user hasn't supplied images, write the post without them and list "images wanted"
at the end rather than inventing paths.

## 5. Voice

First person, conversational, concrete — Andrew is a senior front-end dev who also does
D&D, hardware tinkering, and the outdoors. Lead with the interesting problem or surprise,
not a preamble. Show real code/commands/errors from the work (fenced with a language).
Include what went wrong and why; don't polish it into a victory lap. Link to repos/tools
mentioned, **but never to a private repo**: it's a 404 for every reader. Check with
`gh api repos/OWNER/REPO --jq .private`; if it's `true`, say the repo is private and leave
the link out (post 15 does this well). `check-post.mjs` fails on a private link. Prefer short sections with `##` headings. Keep their facts exact — if the dump
is ambiguous, flag it rather than guessing numbers, versions, or dates.

## 6. Verify and hand off

```bash
cd /home/dgarman/projects/astro-blog
PATH="/home/dgarman/.nvm/versions/node/v24.14.1/bin:$PATH" npm run build
```

Then run the static check and fix every ERROR and WARN (it covers frontmatter, tags, images,
hero shape, image sizes, headings, private-repo links and series):

```bash
PATH="/home/dgarman/.nvm/versions/node/v24.14.1/bin:$PATH" \
  node scripts/check-post.mjs src/pages/posts/post-NN-….md
```

Fix any build errors. Then **commit on the feature branch and STOP**. Do not push, open a
PR, or merge — Netlify's free build minutes are limited; the user says when to ship.
Suggest running /blog-review next. Report: the file path, the branch, the title/description you chose, images still wanted,
and anything you were unsure about. Offer `npm run dev` to preview.
