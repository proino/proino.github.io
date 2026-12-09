---
title: Undersong — Dual-Path Spoken-Language Trainer
summary: A multi-user spoken-language trainer combining parallel correction, ASR plausibility gates, and neuro-symbolic evaluation.
lede: Learners talk through their day with a character and can switch to Chinese when they get stuck. They can save suggested phrases, retry them immediately and rephrase them from memory the next day.
order: 3
figs:
  - { value: '2,158', label: 'Backend pytests (226 files)' }
  - { value: '1,368', label: 'Commits · 1,037 merged PRs' }
  - { value: '47', label: 'Shared Web / iOS design components' }
  - { value: '224', label: 'Frontend Vitest files alongside 217 Vue SFCs' }
tags: [Spoken Language, ASR, Hybrid Evaluation]
shots:
  - src: ../../../assets/img/undersong-loop-anim.svg
    alt: Hold-to-speak produces an editable transcript for ASR verification. Replies and corrections run in parallel. The next-day retest checks polarity before rubric scoring.
    caption: Reply and correction return independently. The retest checks negation before model scoring.
    wide: true
  - src: ../../../assets/img/undersong-murmurs-anim.svg
    alt: Murmurs characters take turns, respond to mentions and produce minutes. A shared manifest maps components to Web and iOS.
    caption: Council turns and minutes use a common set of conversation components. The diagram shows an illustrative topic.
    wide: true
role: Designed the speaking workflow, evaluation boundaries and cross-platform component specification. Integrated regression checks and preview updates into CI.
decisions:
  - Stream the reply and request structured JSON corrections independently. Both paths share turn context and can return as soon as each is ready.
  - Flag low-confidence words for transcript review. Combine Whisper word confidence with Metaphone and Mandarin Pinyin similarity to distinguish recognition slips from learner errors.
partsLabel: Capacity and routing
parts:
  - { name: LLM scheduling, desc: 'Cap requests at 32 concurrently overall and 6 per user to protect shared capacity. Repeated Gemini failures route to DeepSeek, then Kimi.' }
  - { name: TTS scheduling, desc: 'Allow 6 concurrent synthesis jobs globally and preserve sentence order per conversation. Cache up to roughly 2,000 MB of speech.' }
results: Mapped the Vue 3 web client and paused SwiftUI client to identically named components in design/components.json. Frontend CI checks the implementation against that manifest.
stack: FastAPI · Pydantic · SQLite · Vue 3 · TypeScript · Whisper · ONNX · SwiftUI
---

## From transcript review to paraphrase scoring

An approximately 8 MB ONNX model detects speech endpoints during hold-to-speak. On release, the transcript goes to the input field for confirmation or edits before sending. Feedback uses the learner’s confirmed wording.

The next-day retest checks whether the paraphrase preserves the original meaning. If `didn't` or `not` reverses the polarity of a key event, a deterministic rule rejects the response. The rubric model scores responses that clear the check, allowing for alternate phrasing.

## Turn-taking in Murmurs

Characters take turns probing a small story. The learner can use an `@mention` to direct the next reply. The council produces structured minutes at the end so the learner can revisit the topics and follow-up questions.
