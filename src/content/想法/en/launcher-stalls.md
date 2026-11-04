---
title: "My launcher froze for 3 seconds, sometimes: log first, then find the culprit"
date: 2026-11-04
summary: A stall I couldn't reproduce turned out to be a different module asking a busy window a question
tags: [tools]
draft: true
---

I press ⌘Space dozens of times a day. 50 ms of lag is noticeable; a full three-second freeze, where nothing happens until you press again, is maddening.

The trouble was that it had no pattern. When I sat down to test, a dozen open-close cycles never froze once. Left alone, it would show up a few times a day.

## Don't guess yet

Reading the code gave me a list of suspects: a synchronous system call when opening an app, shipping over a thousand bookmarks and history entries to the UI on every open, a full rescan whenever the Applications folder changed. Each one was plausible. Each one might be innocent.

So the first step wasn't a fix. It was making the next freeze leave evidence:

- Any callback on the main thread that takes over 300 ms writes a `core.slow` line: which plugin, which callback, how long, and what app was in front.
- Every open records how long it took and how many bytes went to the UI.

Logging only, no behavior change. Install it and use the machine normally for two days.

## What the data said

Over two days there were 15 freezes longer than a second, and every one came from the same place: a status check the desktop character runs every 10 seconds. It needs to know where the front window is and whether it is fullscreen, and it was asking through the macOS Accessibility API.

Normally that takes a few milliseconds. But when the front app is a busy Electron app, each query waits for the full 0.5-second timeout. Three or four queries in one tick is 1.5 to 2 seconds. Two ticks back to back is the three seconds I felt.

It was blocking the main thread the launcher and the character share, so it looked like the launcher was slow. The launcher itself was blameless. Reading only the launcher's code would never have found it.

## The fix

I replaced those calls with ones that skip Accessibility: whether an app is running and whether the front app is fullscreen can both be asked more cheaply. While I was there I fixed a timer that leaked on fast mouse clicks and kept firing 60 times a second.

Since then, no freeze over one second.

The same logs exposed something else: every open re-sent a list of about 630 KB to the UI, which already had it. Switching to versioned diffs brought that down to 9–12 KB, and the median open time went from 43 ms to 2–10 ms.

## What I took away

- For intermittent problems, invest in logging first, and think about the fields: not just how long it froze, but who was running and what they were doing.
- In a system that shares one thread, where the symptom shows up and where the cause lives are often different places.
- Listing suspects is cheap. Ruling them out is the expensive part. Let the data do it.
