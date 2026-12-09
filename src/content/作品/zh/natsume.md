---
title: 夏目 · 桌面 AI 助手与原生引擎
summary: 21 插件微内核、Rust + wgpu 原生动作引擎，以及经过 136,171 帧差分验证的端云混合 Agent。
lede: 桌面角色、语音助手和启动器共用一个可热重载的内核。设计同时追踪两个约束：角色能否持续渲染，以及系统何时适合主动开口。
order: 2
figs:
  - { value: '0.12 ms', label: '单帧计算（原 WKWebView 约 2.5 ms）' }
  - { value: '136,171', label: '差分对照帧数（0 帧超出相对容差）' }
  - { value: '68,132', label: '产品代码行 / 48,217 行测试代码' }
  - { value: '1,359', label: '累计提交 · 265 个合并 PR' }
tags: [桌面 Agent, 差分测试, 实时渲染]
shots:
  - src: ../../../assets/img/natsume-engine-anim.svg
    alt: 原 WKWebView 与原生引擎的计算开销、待机资源、内存优化、差分验证和打扰闸门。
    caption: 原生迁移分别验证资源开销、逐帧行为等价和延后播报的状态转换。
    wide: true
  - src: ../../../assets/img/natsume-settings.png
    alt: 夏目设置页，列出少说点、平常、多陪三个档位和主动提醒开关。
    caption: 用户通过档位和场景开关控制主动提醒。
    wide: true
  - src: ../../../assets/img/natsume-ask.png
    alt: 答案卡把改写请求、原文和建议文本分区显示。
    caption: 答案卡保留原文，确认后可用建议替换选区。
  - src: ../../../assets/img/natsume-launcher.png
    alt: 启动器搜索框下列出最近打开的应用。
    caption: 启动器将最近使用的应用放在键盘可达的位置。
  - src: ../../../assets/img/character/natsume-walk.jpg
    alt: 桌面角色沿窗口边缘行走。
    caption: 原生渲染器驱动桌面角色的动作。
    paper: true
  - src: ../../../assets/img/bubble.jpg
    alt: 夏目桌面主动提示气泡截图
    caption: "桌面主动气泡：按打扰闸门放行后的轻提示，直接提供下一步操作。"
partsLabel: 运行时边界
parts:
  - { name: 插件内核, desc: '事件总线、服务注册和设置通过 ctx 暴露给插件。每个回调独立隔离错误，插件可单独重载。' }
  - { name: 识别与合成, desc: 'Whisper 或 SenseVoice 默认在本机流式识别。大模型与首选语音合成走云端，合成连续失败时在冷却窗口切到本机 GPT-SoVITS。' }
  - { name: 凭证与遥测, desc: '钥匙串凭证经 stdin 传递，性能遥测只收白名单字段。' }
role: 负责桌面交互、原生迁移与验收流程设计，协调三家厂商的模型承担项目协调、开发、黑盒测试、美术和体验验收。
decisions:
  - Rust 核心同时供原生渲染器与 WASM 预览使用，迁移时保留 JS 实现作为差分参照。
  - 跨厂商评审逐条引用录屏时间点，证据不确定则判不通过。单卡三轮仍未通过时交还人工。
results: 30 帧待机由约 22% CPU、0.78 GB 降至 5.6% CPU、124 MB。装包常驻内存增量从 199.5 MB 降至 34.5 MB，直写 GPU 环形缓冲让显存从 96 MB 降至 63 MB。回声消除实测在音乐播放时唤醒 10/10 次，正确执行口令 7/10 次。
stack: Lua / Hammerspoon · Rust / wgpu / Metal · WASM · Whisper / SenseVoice · GPT-SoVITS
---

## 迁移中发现的精度边界

仓库记录的全量差分以 `1e-4` 为相对容差，结构差异和超容差帧都为零。把关键帧改用 `f32` 存储的试验在更严格的 `1e-7` 判等目标下暴露了精度损失，最终保留 `f64`。另有 52,896 次帧缓存检查逐字节相同，独立验证缓存数据的生成路径。

## 用假时钟覆盖打扰预算

`gate.lua` 将会议、全屏、游戏和锁屏视为禁止播报的状态，用户正在输入或说话时延后处理。闸门按小时限制主动开口。解除限制后最多补说两句，只播放语音，过时的动作随原事件失效。`day_spec.lua` 用假时钟模拟 24 小时，覆盖小时预算、同句当天去重和游戏前台静默。
