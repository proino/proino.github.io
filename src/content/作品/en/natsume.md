---
title: "Natsume: an AI system that lives on the desktop"
summary: A character and a ⌘Space launcher on one core that listens, acts, and knows when to stay quiet
lede: A character and a launcher on one core. Hold a key and speak, or press ⌘Space and type, and she gets it done. While you focus, meet or game, she stays completely quiet.
order: 1
cover: ../../../assets/img/natsume-stand.png
coverPaper: true
figs:
  - { value: "43 → 2–10 ms", label: launcher open time }
  - { value: "3 / h", label: "proactive lines, max" }
tags: [LLM, Voice, Performance, Privacy]
shots:
  - { src: ../../../assets/img/natsume-faces.jpg, alt: Eight facial expressions of Natsume, caption: Eight expressions that follow what she says, wide: true, paper: true }
  - { src: ../../../assets/img/launcher.jpg, alt: "Launcher: a search field above recently opened apps, the first marked with a green square", caption: "⌘Space launcher: open, switch, calculate, convert" }
  - { src: ../../../assets/img/ask.jpg, alt: "Answer card: the question and original text on top, the rewritten text and shortcuts below", caption: Hold right ⌘ to ask; Enter puts the answer back }
  - { src: ../../../assets/img/bubble.jpg, alt: A speech bubble above Natsume, caption: "Her speech bubble, at most 3 unprompted lines an hour" }
  - { src: ../../../assets/img/natsume-walk.jpg, alt: Natsume walking along the bottom of the desktop, caption: "Walks the desktop, stands on windows, gets flung off", paper: true }
  - { src: ../../../assets/img/settings.jpg, alt: "Settings panel: launcher hotkey, currency conversion, verbose logging and app aliases", caption: One settings panel for the whole system; keys stay in the Keychain and only their status shows here, wide: true }
  - { caption: "10-second recording: hold right ⌥, say \"open Warp\", text streams in, it opens on release 【to record】", wide: true }
parts:
  - { name: Voice commands, desc: "Streaming ASR, on-device Whisper offline" }
  - { name: Ask the LLM, desc: "Box the screen, OCR on-device, send text only" }
  - { name: Chat, desc: "Persona, streaming, prefix cache" }
  - { name: Launcher, desc: "⌘Space, 9 extensions" }
  - { name: Desktop play, desc: "Window-standing, rain, meal nudges" }
  - { name: Core, desc: "Event bus, services, settings, hot reload" }
role: "Solo: product, interaction design, engineering, testing; AI-generated art, hand-retouched. Core plus 19 plugins, about 14k lines, 8 test suites. Oct 2026 – present 【confirm start date】"
decisions:
  - "Local first: OCR, command matching and fallback ASR stay on-device; only what needs understanding goes to the LLM, and only as text"
  - LLM-inferred actions are pre-filled and wait for Enter
  - Cap interruptions first; every talking feature passes one gate and a one-day simulation
  - Logged launcher stalls before guessing; found synchronous queries to busy Electron windows
stats:
  - { value: "43 → 2–10", label: "launcher median open, ms" }
  - { value: "630 → 12", label: KB sent to the UI per open }
  - { value: "17", label: "proactive lines a day, Normal" }
  - { value: "0", label: bubbles during an hour of gaming }
stack: Lua (Hammerspoon) · JavaScript / HTML · Python · Swift · DeepSeek · Soniox · mlx Whisper · Fish Audio
---

## Problem

Desktop assistants either just push notifications or interrupt constantly. I wanted a character that is actually *there*: aware of what you're doing, able to act on a spoken request or a quick ⌘Space, and completely silent while you focus, meet or game.

## What I built

- **Voice commands**: hold right ⌥ and speak; text streams in as you talk (Soniox, mixed Chinese and English). Falls back to on-device mlx Whisper when offline or without a key. Commands resolved locally run immediately; anything inferred by the LLM, or destructive (such as killing a process), is pre-filled and waits for Enter.
- **Ask the LLM**: hold right ⌘, optionally drag a box over the screen. The region is OCR'd on-device with Apple Vision, the image is deleted immediately, and only text is sent. Answers appear in a card you can rewrite, replace the selection with, follow up on, or save as Markdown.
- **Persona chat**: streamed DeepSeek responses, one JSON line per sentence (Japanese spoken, Chinese shown). The system prompt stays fixed within a session to hit the prefix cache.
- **Interruption budget**: every proactive line passes one gate, at most 3 an hour, with three levels (Quiet, Normal, More). A simulated day yields 17 lines on Normal and 11 on Quiet. Fully silent during Focus, video calls and fullscreen games.
- **Privacy floor**: API keys live only in the Keychain and are passed via stdin; logs are auto-redacted. For apps like WeChat she reads only badge counts and timestamps, never message content or notification banners, and needs no new permissions.
- **Plugin architecture**: split 11,700 lines of three tangled modules into a thin core plus plugins with no change in behavior. Plugins talk only through a `ctx` API (services, event bus, settings, logging) and can hot-reload individually. Launcher open time dropped from 47.9 ms to 29.5 ms after the refactor.
- **Desktop play**: stands on window edges, gets flung off, jumps between windows (small hand-written physics); rain, meal reminders, and companionship that changes with the frontmost app.

## The launcher: every open must be instant

A launcher opens dozens of times a day, and 50 ms of lag is noticeable. Over time it began to stall for 0.5 to 3 seconds at random, and I couldn't reproduce it.

- **Instrument before guessing**: log every main-thread call over a threshold (`core.slow`: function, duration, frontmost app), plus open time and payload size on each open.
- **Find the cause with data**: a few days of logs showed every 3-second stall happened while a busy Electron app was frontmost. Synchronous Accessibility queries against its windows were blocking. I moved them off the hot path and skip on timeout.
- **Don't resend unchanged data**: each open used to ship the whole list (about 630 KB) to the UI. Switching to versioned diffs cut that to 9–12 KB per open.

| Metric | Before | After |
|---|---|---|
| Payload per open | ~630 KB | 9–12 KB |
| Median open time | 43 ms | 2–10 ms |
| 3-second stalls | Intermittent | Not seen since the fix 【confirm after 11-06 recheck】 |

## Design

The whole interface runs on my own design system: one set of tokens generates the look of a dozen apps, from the terminal and editor to the browser and the launcher. Label column on the left, content on the right, one accent green. This website uses the same system.

## Results

- My daily driver 【confirm】.
- Proactive lines went from unchecked to 17 a day on Normal.
- One hour of osu! with her running: only the game on screen, with the same frame rate and latency as with her off.
