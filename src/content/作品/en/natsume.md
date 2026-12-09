---
title: Natsume — Desktop Agent & Motion Engine
summary: A 21-plugin microkernel and Rust + wgpu motion engine verified against a JS oracle across 136,171 frames.
lede: A desktop character, voice assistant and launcher share a hot-reloadable core. The design accounts for the resources needed to keep the character running and the user's availability for proactive speech.
order: 2
figs:
  - { value: '0.12 ms', label: 'Per-frame compute (down from ~2.5 ms)' }
  - { value: '136,171', label: 'Differential frames verified (0 outside relative tolerance)' }
  - { value: '68,132', label: 'Production LOC / 48,217 test LOC' }
  - { value: '1,359', label: 'Commits · 265 merged PRs' }
tags: [Desktop Agent, Differential Testing, Rendering]
shots:
  - src: ../../../assets/img/natsume-engine-anim.svg
    alt: WKWebView versus the native engine on compute, idle resources, memory, differential validation and interruption handling.
    caption: The migration tracks resource use, frame equivalence and deferred speech as separate checks.
    wide: true
  - src: ../../../assets/img/natsume-settings.png
    alt: Settings showing three levels of proactive speech and per-scenario controls.
    caption: The settings expose speech levels and per-scenario controls.
    wide: true
  - src: ../../../assets/img/natsume-ask.png
    alt: An answer card with a rewrite request, source text and suggested replacement.
    caption: The answer card preserves the source text and can replace the selection on confirmation.
  - src: ../../../assets/img/natsume-launcher.png
    alt: Launcher search field above a list of recent apps.
    caption: The launcher puts recent apps within keyboard reach.
  - src: ../../../assets/img/character/natsume-walk.jpg
    alt: The desktop character walking along a window edge.
    caption: The native renderer drives the desktop character's motion.
    paper: true
  - src: ../../../assets/img/bubble.jpg
    alt: Natsume desktop proactive speech bubble screenshot
    caption: "Proactive desktop speech bubble cleared by the interruption gate, offering a direct next action."
partsLabel: Runtime boundaries
parts:
  - { name: Plugin core, desc: 'Plugins access settings, the event bus and the service registry through ctx. Callbacks are isolated and plugins reload independently.' }
  - { name: Recognition and synthesis, desc: 'Whisper or SenseVoice streams on-device by default. The LLM and primary TTS run in the cloud. Repeated synthesis failures open a circuit breaker to local GPT-SoVITS during cooldown.' }
  - { name: Credentials and telemetry, desc: 'Keychain secrets travel over stdin, and performance telemetry uses an explicit field allowlist.' }
role: Owned the desktop interaction, native migration and acceptance workflow. Coordinated models from three vendors across project coordination, development, black-box testing, art and experience review.
decisions:
  - Share the Rust engine between the native renderer and WASM preview. Retain the JS implementation as the differential oracle.
  - Require cross-vendor reviewers to cite recording timestamps for every verdict and fail uncertain checks. Escalate after three unsuccessful rounds on a card.
results: At 30 fps idle, CPU use dropped from about 22% to 5.6% and memory from 0.78 GB to 124 MB. The resident memory added by the asset pack fell from 199.5 MB to 34.5 MB. Direct writes into the GPU ring buffer cut graphics memory from 96 MB to 63 MB. With music playing, the echo cancellation test recorded 10/10 wakeups and 7/10 correctly executed commands.
stack: Lua / Hammerspoon · Rust / wgpu / Metal · WASM · Whisper / SenseVoice · GPT-SoVITS
---

## The precision limit exposed by the port

The full differential run found zero structural differences and zero frames beyond the `1e-4` relative tolerance. In a separate keyframe storage trial, `f32` lost precision against the stricter `1e-7` comparison target, so the port retained `f64`. The frame-cache path also passed 52,896 byte-for-byte checks.

## Simulating an interruption budget

The `gate.lua` policy suppresses speech during meetings, fullscreen, games and lock screen, and defers while the user types or speaks. It limits proactive speech per hour. After a block clears, it can speak up to two queued lines and discard the stale actions. The `day_spec.lua` fake-clock simulation spans 24 hours and checks hourly limits, same-day deduplication and silence during foreground games.
