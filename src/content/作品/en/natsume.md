---
title: "Natsume: an AI system that lives on the desktop"
summary: A character and a ⌘Space launcher on one core that listens, acts, and knows when to stay quiet
lede: "A desktop character and a ⌘Space launcher running on one core. Hold a key and speak, or press ⌘Space and type, and she gets it done. While you focus, meet or game, she says nothing at all."
order: 1
fanwork: true
cover: ../../../assets/img/character/natsume-stand.png
coverPaper: true
figs:
  - { value: "43 → 2–10 ms", label: launcher open time }
  - { value: "3 / h", label: "proactive lines, max" }
tags: [LLM, Voice, Performance, Privacy]
shots:
  - { src: ../../../assets/img/character/natsume-faces.jpg, alt: Eight facial expressions of Natsume, caption: Eight expressions that follow what she says, wide: true, paper: true }
  - { src: ../../../assets/img/launcher.jpg, alt: "Launcher: a search field above recently opened apps, the first marked with a green square", caption: "⌘Space launcher: open, switch, calculate, convert" }
  - { src: ../../../assets/img/ask.jpg, alt: "Answer card: the question and original text on top, the rewritten text and shortcuts below", caption: Hold right ⌘ to ask; Enter puts the answer back }
  - { src: ../../../assets/img/bubble.jpg, alt: A speech bubble above Natsume, caption: "Her speech bubble, at most 3 unprompted lines an hour" }
  - { src: ../../../assets/img/character/natsume-walk.jpg, alt: Natsume walking along the bottom of the desktop, caption: "Walks the desktop, stands on windows, gets flung off", paper: true }
  - { src: ../../../assets/img/settings.jpg, alt: "Settings panel: launcher hotkey, currency conversion, verbose logging and app aliases", caption: "One settings panel for the whole system: hotkey, currency conversion and app aliases all live here", wide: true }
parts:
  - { name: Voice commands, desc: "Streaming ASR, on-device Whisper offline" }
  - { name: Ask the LLM, desc: "Box the screen, OCR on-device, send text only" }
  - { name: Chat, desc: "Persona, streaming, prefix cache" }
  - { name: Launcher, desc: "⌘Space, 9 extensions" }
  - { name: Desktop play, desc: "Window-standing, rain, meal nudges" }
  - { name: Core, desc: "Event bus, services, settings, hot reload" }
role: "Solo: product, interaction design, engineering and testing; the character art is AI-generated, then retouched. A core plus 19 plugins, about 14k lines, 8 test suites."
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

Most desktop assistants come in two kinds: they only push notifications, or they never stop interrupting. I wanted a character that actually stays beside you: aware of what you are doing, able to act on one spoken sentence or a quick ⌘Space, and completely silent while you are busy.

## What I built

- **Voice commands**: hold right ⌥ and speak; text streams in as you talk (Soniox, Chinese and English mixed freely). Without a network or a key it switches to on-device mlx Whisper. Commands resolved locally run at once; anything the LLM inferred, and destructive actions such as killing a process, are only filled into the input and wait for Enter.
- **Ask the LLM**: hold right ⌘ and ask, optionally boxing an area of the screen. The box is read on-device with Apple Vision, the image is deleted right away, and only the text is sent. The answer appears in a card where you can rewrite it, replace your selection with it, follow up, or save it as Markdown.
- **Persona chat**: streamed DeepSeek replies, one JSON line per sentence, spoken in Japanese and shown in Chinese. The system prompt stays fixed within a conversation to hit the prefix cache, which is faster and cheaper.
- **Interruption budget**: every unprompted line passes one gate, at most 3 an hour. There are three levels (Quiet, Normal, More); simulated over a full day of real usage, Normal speaks 17 times and Quiet 11. Fully silent during Focus, video calls and fullscreen games.
- **Privacy floor**: API keys live only in the macOS Keychain and reach requests through stdin; logs are redacted automatically. For apps like WeChat she reads only badge counts and timestamps, never message content or notification banners, and asks for no extra permissions.
- **Plugin architecture**: three tangled modules totalling 11,700 lines became a thin core plus plugins, with no change in behavior. Plugins talk only through a `ctx` API (services, events, settings, logging) and reload individually. Afterwards the launcher opened in 29.5 ms instead of 47.9 ms.
- **Desktop play**: she stands on window edges, gets flung off and jumps between windows (small hand-written physics); there is rain, a meal reminder, and companionship that changes with the app you are using.

## The launcher: every open has to be fast

A launcher gets opened dozens of times a day, and 50 ms of lag is noticeable. After a while it began to freeze for 0.5 to 3 seconds at random, and I could not reproduce it on demand.

- **Log before guessing**: every main-thread callback over a threshold writes a `core.slow` line (plugin, callback, duration, frontmost app), and every open records its time and how much data went to the UI.
- **Let the data find the cause**: a few days of logs showed every freeze over a second happened while a busy Electron app was in front: Accessibility queries against its windows blocked until they timed out. After switching to system calls that skip Accessibility, there has been no freeze over a second since 3 November.
- **Don't resend what hasn't changed**: each open used to send the whole list (about 630 KB) to the UI, which already had it. Versioned diffs bring that to 9–12 KB, and the median open time went from 43 ms to 2–10 ms.

## Design

The whole interface follows a design system I wrote: one set of values generates the colors and type sizes of a dozen apps, from the terminal and editor to the browser and the launcher. Labels on the left, content on the right, and a single accent green.
