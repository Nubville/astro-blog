---
layout: ../../layouts/MarkdownPostLayout.astro
title: 'Tap for Green: Moving the API Off My Home Computer'
pubDate: 2026-12-29
description: 'Docker, a six-dollar droplet and a tunnel: how Tap for Green’s API left a WSL window on my desktop, the bugs on the way, and why I never copy a SQLite file by itself.'
author: 'Andrew Garman'
image:
  url: '/images/compressed/post25/home-to-droplet.webp'
  alt: 'A before and after diagram. On the left, a Netlify box for the website points down to a Cloudflare Tunnel box, which points down to a box labeled My home computer, running the API, bot and SQLite under pm2 and WSL. On the right, the same first two boxes point down to a box labeled A $6 droplet, running api, bot and tunnel in Docker, with SQLite on a volume.'
  width: 1400
  height: 900
tags: ['claude', 'nodejs', 'wsl2', 'debugging']
type: spellbook
---

# Tap for Green: Moving the API Off My Home Computer

The website for [Tap for Green](https://tapforgreen.com) lives on Netlify, which is the easy half. The other half, the API that holds the league’s data, signs people in and runs the Discord bot, has been running in a WSL window on my own computer behind a Cloudflare Tunnel. That was fine for a league of friends. It’s not something I’m comfortable pointing more people at, so I moved it. It took one evening and a lot of small mistakes.

The shape of the move looks like this:

- **Before:** Netlify, a Cloudflare Tunnel, then my home computer, running the API, the bot and a SQLite file under pm2.
- **After:** the same first two boxes, then a $6 DigitalOcean droplet, running the same programs in Docker with the SQLite file on a volume.

## Why a droplet, and which one

I wanted a flat price. Pay-per-use platforms are great until something goes wrong and you find out what “per use” means, and the site doesn’t make any money. The database is 612 KB, and SQLite wants exactly one server writing to it, so one small machine is the right shape.

DigitalOcean’s new-droplet page offered two kinds of plan. I’d started down a newer plan type that came to $0.024 an hour, about $17.50 a month. The older “Bundled” plans had what I actually needed: one shared CPU, 1 GB of RAM and 25 GB of disk for $6. The $4 plan has only 512 MB, which I judged too small to build the image.

DigitalOcean also has an MCP server, so an assistant can create droplets for you. I skipped it. It would have saved ten minutes of clicking, and in exchange it needs an API token that can create and destroy servers. The part that matters for security happens inside the server, where an MCP server doesn’t help anyway.

## Docker, and the two bugs it found

I wanted the setup in one file so a dead server is a `git clone` and a `docker compose up`. The first build failed in a way I should have expected:

```text
better-sqlite3 install: gyp ERR! not ok
```

`better-sqlite3` ended up compiling from source, and the slim image has no compiler. The fix is a two-stage build: the compiler lives only in the first stage, and the final image never sees it.

```dockerfile
FROM node:26-bookworm-slim AS deps
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/* \
  && npm install --global pnpm@11.13.1
...
FROM node:26-bookworm-slim
COPY --from=deps /app/node_modules ./node_modules
```

The second bug was `ERR_MODULE_NOT_FOUND` for a file in `src/tour/`. The server imports one helper from the website’s source, and that helper has a type-only import of another file. The import disappears at runtime, but Node still wants the file to exist. One more `COPY` line, and an exception in `.dockerignore`, fixed it.

The compose file also locks the containers down: they run as a normal user, the root filesystem is read-only, every Linux capability is dropped, there are memory and process limits, and log files are capped so they can’t fill the disk.

```yaml
read_only: true
tmpfs: [/tmp]
security_opt: [no-new-privileges:true]
cap_drop: [ALL]
pids_limit: 200
```

Testing it on my own computer, the container wouldn’t start for a boring reason: port 4300 was already taken by the live API.

## The server

I’ve set up servers before, for WordPress and Drupal. The new parts here were Docker and the tunnel, so the hardening was a checklist I mostly knew:

1. A normal user with sudo, and root login off.
2. SSH keys only, passwords off. I tested that root really was refused: `Permission denied (publickey)`.
3. A firewall that blocks everything except SSH, with rate limiting on SSH: `ufw limit OpenSSH`.
4. Automatic security updates.
5. A 2 GB swap file, because a 1 GB machine compiling a native module is tight. The image still took 215 seconds to build.

No ports are open to the internet except SSH. The tunnel only makes outbound connections, so the web side of the machine is closed.

I made every mistake a tired person can make along the way. I typed the key’s file name with an extra 5 in it. I set a password with caps lock on. I skipped the step that creates the `deploy` user, so the first `ssh` as that user was refused, which is a good lesson in keeping your root session open until the new one works.

## A 502 from the wrong network

The Cloudflare dashboard hands you a `docker run` command for the tunnel. I ran it. The tunnel connected and showed Healthy, and every request returned a 502. The log said why:

```text
dial tcp: lookup api on …:53: no such host
```

A container started with a bare `docker run` joins Docker’s default network, where nothing is called `api`. The API was on the network Compose had made for its own services. The fix was to delete the hand-started container and run the tunnel as another Compose service, where `http://api:4300` just works.

## Cutover, and the file you can’t copy

The cutover was: stop the API and bot at home, take a final backup, copy it over, restore it, start everything, then point `api.tapforgreen.com` at the new tunnel.

The detail I want to remember is what the data folder looked like when I stopped the API:

```text
league.db        622592  Dec 23
league.db-wal   4124152  Dec 29
```

SQLite was keeping recent changes in its write-ahead log, 4 MB of them, and the main file hadn’t been touched in six days. Copying `league.db` by itself could have silently thrown away up to six days of the league. The API’s own `backup` command makes one consistent file, so that’s what I moved. I restored it into the new volume and checked it by asking the new API for its leagues before changing any DNS.

Then I deleted the old record for `api`, added a route on the new tunnel, and the health check answered from the droplet within a minute. I loaded the real site, signed in, and the league was there.

## The bot said “fetch failed”

The bot’s first log line after the move was that it couldn’t reach the website. Compose had started it at the same moment as the API, which takes about 12 seconds to come up. A restart made the message go away, which told me it was a race. The fix is to make the bot and the tunnel wait for the API’s health check:

```yaml
depends_on:
  api: { condition: service_healthy }
```

## Where it stands

The API, the bot and the daily encrypted backups all run from the droplet, for about $6 a month. The old home setup is switched off but kept for now, in case I need to roll back. I wrote a runbook for the new server, covering how to update it, read its logs, restore a backup and roll back, so I never have to remember any of this at 2 a.m.

Then I rebooted the droplet, because reboots are where setups like this usually fail. I ran a health check against the API every five seconds from another machine and read the log afterward:

```text
16:04:28  sudo reboot
16:04:30  530   the tunnel is gone
16:05:11  502   the tunnel is back, the API isn't yet
16:05:17  200   healthy again
```

About 47 seconds, and I didn't start anything by hand. All three containers came back on their own. The bot did log one failed lookup of the website on the way up, for the same reason as before: Docker’s restart policy brings containers back without honoring `depends_on`, which only applies when you run `docker compose up`. The bot checks again every minute, so it fixed itself.
