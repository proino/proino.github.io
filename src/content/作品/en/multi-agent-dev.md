---
title: Orca + Linear + GitHub Multi-Agent R&D Pipeline
summary: Event-driven multi-agent engineering across Linear, Orca, and GitHub—featuring cross-vendor judging, bounded resource leases, and 9 production failure guardrails.
lede: A production multi-agent software engineering pipeline across one 2-core 4 GB cloud host and two Mac nodes—combining Linear state transitions, an Orca event bus, and GitHub merge gates to merge 349 PRs in 14 days while turning real deadlocks into structural guardrails.
order: 1
figs:
  - { value: '349 PRs', label: 'Merged in 14 days (220 in 7 days)' }
  - { value: '~1,980', label: 'PRs merged or handled across both projects (~660 issues)' }
  - { value: '3 gates', label: 'White-box CI · Device black-box · Cross-vendor judge' }
  - { value: '9 modes', label: 'Production failure modes with guardrails' }
tags: [Multi-Agent, LLM-as-a-Judge, Systems]
shots:
  - src: ../../../assets/img/ma-statemachine-anim.svg
    alt: Case B state machine. Green CI leads to device testing, which finds clipped text. The fix is retested and judged across vendors before the reviewed SHA can merge.
    caption: Case B acceptance trace. The red edge returns a device-testing failure to development.
    wide: true
  - src: ../../../assets/img/ma-topology-anim.svg
    alt: Four tiers connect the owner, global coordinator, project coordinators and per-card worktrees. Linear carries state, Orca dispatches work and GitHub gates merges.
    caption: The card is the handoff interface. Coordinators route development, testing and release by state.
  - src: ../../../assets/img/ma-lease-anim.svg
    alt: Three black-box workers contend for one Mac screen. The screen lease serializes access, while server slots and disk capacity are checked separately.
    caption: The lease controls screen access. The server checks its shared quota and free disk space before creating a worktree.
role: Designed the four-tier hierarchy spanning the owner, global coordinator, two project coordinators with one operations bot, and workers in ephemeral per-card worktrees. Maintained the shared v7 protocol across both projects.
decisions:
  - Pair event-driven dispatch with reconciliation every 5 minutes. On wake, reread current Linear state and suppress self-triggered events.
  - Assign implementation to Claude or Codex, device evidence collection to an independent tester, and cross-vendor judging to Gemini. Record acceptance against the exact SHA before merge.
  - Enforce a global server slot file capped at 5 workers, stop worktree creation below 2 GB of free disk space, and require an exclusive lease for Mac screen access.
  - Reserve owner decision cards for strategy, spending, and irreversible data or schema changes.
results: The web case took 11 minutes from in progress to merge and 49 minutes to release. The desktop case dispatched in 26 seconds. Device testing caught clipped text under green CI, the fix took 4 minutes, and the coordinator merged in under 3 minutes after acceptance. Shared rules undergo a daily --check.
stack: Orca · Linear API · GitHub Actions · Git Worktree · Claude / Codex / Gemini
---

## How production failures changed the handoff protocol

| Failure mode | Guardrail |
| --- | --- |
| Reports drifted from actual state | The global coordinator cross-checks sources and maintains one canonical copy of the rules. |
| An unowned testing transition left a card idle for 4 hours 25 minutes | Assign a subscriber before introducing a state and validate the machine label before dispatch. |
| An event collided with reconciliation | Claim a slot atomically and skip recently transitioned cards during preflight. |
| Three black-box workers were started for a single occupied screen | Check the lease before launching the worker. |
| A settled session could no longer resume | Start a new session with the existing workspace and handoff brief. |
| A worker waiting on CI occupied a slot | End execution after opening the PR and resume from the CI completion event. |
| A headless permission prompt halted execution | Configure approval policy at setup and flag interactions requiring human approval on the card. |
| A fuzzy debug filter exposed a credential | Allowlist exact output keys, then report the incident and rotate the credential. |
| Routine transitions depended on human decisions | Use single-question decision cards and allow human overrides after automatic transitions. |

## Research questions in deadlock prevention and judge independence

For the Monash Research Stream, the first direction is to model state ownership, leases and session termination as checkable constraints. Injecting dropped events, duplicate deliveries and resource contention would reveal which combinations can leave a card unable to advance.

The second direction is to give same-vendor and cross-vendor judges identical PRs and device evidence. A human-labelled defect set would let us compare missed defects and false rejections. Binding each verdict to a SHA keeps patch updates from inheriting stale acceptance.
