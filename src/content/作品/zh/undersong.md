---
title: Undersong · 双路对话与口语评测系统
summary: 结合并行改句、ASR 语音容错交叉校验与「确定性规则 + 模型评判」的语言学习 Web 应用。
lede: 学习者和角色聊当天的小事，遇到不会说的表达可以先用中文。对话中的自然改句可收藏或当场重说，隔天再用自己的话复述。
order: 3
figs:
  - { value: '2,158', label: '后端 pytest 测试（226 个文件）' }
  - { value: '1,368', label: '累计提交 · 1,037 个合并 PR' }
  - { value: '47 个', label: '跨端同名 Swiss 设计组件' }
  - { value: '224 个', label: '前端 Vitest 文件（另有 217 个 Vue 单文件组件）' }
tags: [口语学习, 语音识别, 混合评测]
shots:
  - src: ../../../assets/img/undersong-loop-anim.svg
    alt: 从按住说话和可编辑转写进入识别校验。角色回复与改句并行，隔天复述由极性规则和模型评分依次判定。
    caption: 双路对话按各自节奏返回结果。复述先校验否定极性，再进入评分。
    wide: true
  - src: ../../../assets/img/undersong-murmurs-anim.svg
    alt: Murmurs 中角色轮流追问、接受点名，最后生成纪要。Web 和 iOS 的组件映射来自同一清单。
    caption: 议会轮次与纪要采用统一的会话组件。界面示意使用虚构话题。
    wide: true
role: 负责口语练习流程、评测边界和跨端组件规范，推动回归测试与预览环境更新进入 CI。
decisions:
  - 回复走流式输出，改句走独立的 JSON 请求。两路共享本轮上下文，任何一路都可先返回。
  - 低置信词触发转写核对，结合 Whisper 逐词置信度、Metaphone 和普通话拼音相似度判断是否可能听错。
partsLabel: 服务调度
parts:
  - { name: LLM 容量分配, desc: '全进程并发上限 32，单用户上限 6，限制单个账号占用的容量。Gemini 连续失败时依次切换 DeepSeek、Kimi。' }
  - { name: 语音合成调度, desc: '全进程最多并行合成 6 路，同一对话按句序处理。句子缓存上限约 2,000 MB。' }
results: 将 Web Vue 3 与已暂停维护的 iOS SwiftUI 实现映射到 design/components.json 的同名组件。前端 CI 持续校验实现与清单的一致性。
stack: FastAPI · Pydantic · SQLite · Vue 3 · TypeScript · Whisper · ONNX · SwiftUI
---

## 从听写核对到复述判定

按住说话时，约 8 MB 的 ONNX 模型检测语音端点。松手后，转写先回到输入框，用户确认或修改后再发送。评分以确认后的表达为依据，减少将识别偏差计入语法反馈的机会。

「隔天再考」检验能否保留原意。若复述用 `didn't` 或 `not` 反转了关键事件的极性，规则直接判未通过。通过极性检查的回答再交给模型按量表评分，给同义改写留出空间。

## Murmurs 的角色轮次

角色围绕同一件小事轮流追问，学习者可用 `@mention` 选择下一位回应者。结束后将讨论归入结构化纪要，供回看时索引话题和追问。
