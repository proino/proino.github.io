import { getCollection, type CollectionEntry } from 'astro:content';

export type Lang = 'zh' | 'en';
export const LANGS: Lang[] = ['zh', 'en'];
export const other = (l: Lang): Lang => (l === 'zh' ? 'en' : 'zh');

/** 站内链接：中文在根目录，英文在 /en 下。p 以 / 开头。 */
export function href(lang: Lang, p: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const clean = p === '/' ? '/' : p.replace(/\/$/, '') + '/';
  return base + (lang === 'en' ? '/en' + (clean === '/' ? '/' : clean) : clean);
}

/** 当前页面在另一种语言里的地址（去掉或加上 /en）。 */
export function switchHref(lang: Lang, pathname: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  let p = pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
  if (lang === 'en') p = p.replace(/^\/en(?=\/|$)/, '') || '/';
  return href(other(lang), p);
}

export const T = {
  zh: {
    htmlLang: 'zh-CN',
    brand: 'Proino',
    tagline: 'Monash University Malaysia · Master of AI (S1 Research Stream)',
    nav: { work: '作品', about: '关于', notes: '思考' },
    work: '作品',
    notes: '思考',
    about: '关于',
    viewAll: '查看全部作品',
    moreNotes: '全部思考',
    all: '全部',
    themeLight: '浅',
    themeDark: '深',
    langSwitch: '语言',
    navLabel: '主导航',
    footerNavLabel: '页脚导航',
    rss: 'RSS',
    essay: '文章',
    video: '视频',
    videosOnly: '只看视频',
    onlyIn: '仅英文',
    min: '分钟',
    noNotes: '暂无已发布笔记——目前重点在整理多智能体与评测工程的系统文档。',
    back: '←',
    demo: '演示',
    process: '过程',
    details: '细节',
    roleL: '角色',
    decisionsL: '关键决定',
    resultsL: '结果',
    stackL: '技术',
    linksL: '链接',
    replyByEmail: '研究交流与导师联系：',
    videoSoon: '视频还没放上来',
    tagNames: { ai: 'AI', quant: '量化', tools: '工具', misc: '杂想' },
    skipToContent: '跳到正文',
    themeLabel: '外观',
    draft: '草稿',
  },
  en: {
    htmlLang: 'en',
    brand: 'Proino',
    tagline: 'Monash University Malaysia · Master of AI (S1 Research Stream)',
    nav: { work: 'Work', about: 'About', notes: 'Notes' },
    work: 'Work',
    notes: 'Notes',
    about: 'About',
    viewAll: 'View all systems',
    moreNotes: 'All notes',
    all: 'All',
    themeLight: 'Light',
    themeDark: 'Dark',
    langSwitch: 'Language',
    navLabel: 'Main navigation',
    footerNavLabel: 'Footer navigation',
    rss: 'RSS',
    essay: 'Essay',
    video: 'Video',
    videosOnly: 'Videos only',
    onlyIn: 'Chinese only',
    min: 'min',
    noNotes: 'Notes are being indexed—technical write-ups currently live in the systems portfolio.',
    back: '←',
    demo: 'DEMO',
    process: 'PROCESS',
    details: 'DETAILS',
    roleL: 'ROLE',
    decisionsL: 'DECISIONS',
    resultsL: 'RESULTS',
    stackL: 'STACK',
    linksL: 'LINKS',
    replyByEmail: 'Academic & supervisor correspondence: ',
    videoSoon: 'Video coming soon',
    tagNames: { ai: 'AI', quant: 'Quant', tools: 'Tools', misc: 'Misc' },
    skipToContent: 'Skip to content',
    themeLabel: 'Appearance',
    draft: 'Draft',
  },
} as const;

export function tagName(lang: Lang, tag: string): string {
  const labels: Readonly<Record<string, string>> = T[lang].tagNames;
  return Object.hasOwn(labels, tag) ? labels[tag] ?? tag : tag;
}

/** "zh/natsume" → { lang: "zh", slug: "natsume" } */
export function splitId(id: string): { lang: Lang; slug: string } {
  const [lang, ...rest] = id.split('/');
  return { lang: lang as Lang, slug: rest.join('/') };
}

const showDrafts = import.meta.env.DEV || process.env.SHOW_DRAFTS === '1';

export async function getWorks(lang: Lang) {
  const all = await getCollection('works', (e) => splitId(e.id).lang === lang && (showDrafts || !e.data.draft));
  return all.sort((a, b) => a.data.order - b.data.order);
}

export type NoteItem = {
  entry: CollectionEntry<'notes'>;
  slug: string;
  /** 这篇是另一种语言写的（本语言没有译文） */
  foreign: boolean;
};

/** 本语言的帖子 + 只有另一种语言的帖子（标「仅中文 / Chinese only」），按日期倒序。 */
export async function getNotes(lang: Lang): Promise<NoteItem[]> {
  const all = await getCollection('notes', (e) => showDrafts || !e.data.draft);
  const mine = new Map<string, NoteItem>();
  const theirs = new Map<string, NoteItem>();
  for (const entry of all) {
    const { lang: l, slug } = splitId(entry.id);
    (l === lang ? mine : theirs).set(slug, { entry, slug, foreign: l !== lang });
  }
  for (const [slug, item] of theirs) if (!mine.has(slug)) mine.set(slug, item);
  return [...mine.values()].sort((a, b) => b.entry.data.date.getTime() - a.entry.data.date.getTime());
}

/** 帖子链接：译文不存在时指向原文那种语言的页面。 */
export function noteHref(lang: Lang, item: NoteItem): string {
  return href(item.foreign ? other(lang) : lang, `/notes/${item.slug}`);
}

/** 阅读时长：中文按每分钟 400 字，英文按每分钟 220 词。 */
export function readingMinutes(body: string | undefined): number {
  if (!body) return 1;
  const text = body.replace(/```[\s\S]*?```/g, '').replace(/<[^>]+>/g, '');
  const han = (text.match(/[㐀-鿿]/g) || []).length;
  const words = (text.replace(/[㐀-鿿]/g, ' ').match(/[A-Za-z0-9]+/g) || []).length;
  return Math.max(1, Math.round(han / 400 + words / 220));
}

export function fmtDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}
