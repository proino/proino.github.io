import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// 作品：src/content/作品/<zh|en>/<id>.md，一个作品中英文各一份，id 相同。
const works = defineCollection({
  loader: glob({ pattern: '*/*.md', base: './src/content/作品' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(), // 列表里的一行
      lede: z.string(), // 详情页标题下的一段
      order: z.number(),
      cover: image().optional(),
      coverPaper: z.boolean().default(false), // 图是米白底的立绘，缩略图用纸色衬底
      figs: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
      tags: z.array(z.string()).default([]),
      shots: z
        .array(
          z.object({
            src: image().optional(),
            alt: z.string().default(''),
            caption: z.string(),
            wide: z.boolean().default(false),
            paper: z.boolean().default(false),
          }),
        )
        .default([]),
      parts: z.array(z.object({ name: z.string(), desc: z.string() })).default([]),
      partsLabel: z.string().optional(),
      role: z.string().optional(),
      decisions: z.array(z.string()).default([]),
      stats: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
      results: z.string().optional(), // 没有数字时的文字结果
      stack: z.string().optional(),
      links: z.array(z.object({ label: z.string(), href: z.string() })).default([]),
      fanwork: z.boolean().default(false), // 用到四季ナツメ角色的作品：页底放版权说明
      draft: z.boolean().default(false), // 没写完的作品只在本机预览里出现
    }),
});

// 想法：src/content/想法/<zh|en>/<slug>.md。只写一种语言也行，另一种语言的列表会标「仅中文 / Chinese only」。
const notes = defineCollection({
  loader: glob({ pattern: '*/*.md', base: './src/content/想法' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    tags: z.array(z.enum(['ai', 'quant', 'tools', 'misc'])).default([]),
    kind: z.enum(['essay', 'video']).default('essay'),
    // 视频帖：短视频放 public/video/ 用 src；长视频传视频站后用 embed（播放器地址）
    video: z
      .object({
        src: z.string().optional(),
        embed: z.string().url().optional(),
        poster: z.string().optional(),
        duration: z.string(), // 例如 "3:12"
      })
      .optional(),
    draft: z.boolean().default(false), // 草稿只在本机预览里出现，不发布
  }),
});

export const collections = { works, notes };
