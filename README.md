# Proino

个人网站。Astro 纯静态，发布在 GitHub Pages。中文在根目录，英文在 `/en/`。

## 写一篇「想法」

在 `src/content/想法/zh/` 新建一个 `.md`（英文版放 `en/`，文件名相同就算同一篇的两种语言）。文件名就是网址，用英文和连字符，比如 `why-local-first.md` → `/notes/why-local-first/`。

```markdown
---
title: 标题
date: 2026-11-10
summary: 列表里显示的一句话
tags: [ai]          # ai / quant / tools / misc，可以多个
draft: true         # 写完删掉这行才会发布
---

正文用 Markdown 写。
```

只写了一种语言也行：另一种语言的列表里会标「仅中文 / Chinese only」，点进去是原文。

视频帖多写这几行：

```yaml
kind: video
video:
  duration: "3:12"
  src: /video/xxx.mp4      # 1 分钟内、几 MB 的短视频放 public/video/
  poster: /video/xxx.jpg
  # 长视频传到视频站，用 embed 填播放器地址，代替 src
  # embed: https://player.bilibili.com/player.html?bvid=…
```

## 改作品

`src/content/作品/zh/*.md` 和 `en/*.md`，一个作品中英文各一份。上面的字段是标签列、截图、数字；下面的 Markdown 是「细节」那一栏。图片放 `src/assets/img/`。

**角色图只放 `src/assets/img/character/`**。夏目是四季ナツメ（YUZUSOFT）的同人角色，用到她的作品在开头加 `fanwork: true`，页底会自动出版权说明。万一权利方要求下架，当天这样做：把 `character/` 里的图换成界面截图（文件名不变，或改 `natsume.md` 里的路径），首页立绘换掉，再用 `node scripts/og/render.cjs public/og.png` 重做分享图（`scripts/og/og.html` 里换掉立绘），推上去就行。

写成 `【……】` 的地方是还没补的，页面上显示成墨绿色。

## 本机看

```sh
npm install
npm run dev          # http://localhost:4321 ，草稿也会显示
npm run build        # 构建 + 隐私检查（查真名、旧账号名、本机路径、手机号）
npm run check:ready  # 上线前用：再加查有没有【待补】没写完
```

## 改名字、邮箱、GitHub

都在 `site.config.mjs`。`githubUser` 填上以后，网址和页脚的 GitHub 链接会跟着变。
