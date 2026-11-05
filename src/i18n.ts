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
    work: '作品',
    notes: '想法',
    about: '关于',
    allWork: '全部作品',
    allNotes: '全部想法',
    all: '全部',
    light: '浅',
    dark: '深',
    langName: '中',
    email: '邮件',
    cv: '简历请邮件索取',
    fanwork: '角色四季ナツメ出自 YUZUSOFT《喫茶ステラと死神の蝶》，版权归原作所有。本项目是个人非商用的同人作品。',
    fanworkShort: '四季ナツメ © YUZUSOFT。本站是个人非商用的同人展示，不收费、不放广告。',
    fanworkFig: '四季ナツメ © YUZUSOFT，同人非商用',
    rss: 'RSS',
    essay: '文章',
    video: '视频',
    videosOnly: '只看视频',
    onlyIn: '仅英文',
    min: '分钟',
    noNotes: '还没有发文章。',
    back: '←',
    demo: '演示',
    process: '过程',
    details: '细节',
    roleL: '角色',
    decisionsL: '关键决定',
    resultsL: '结果',
    stackL: '技术',
    linksL: '链接',
    replyByEmail: '没有评论区。想聊这篇，发邮件给我：',
    videoSoon: '视频还没放上来',
    tagNames: { ai: 'AI', quant: '量化', tools: '工具', misc: '杂想' },
    skipToContent: '跳到正文',
    themeLabel: '外观',
    langLabel: '语言',
    draft: '草稿',
  },
  en: {
    htmlLang: 'en',
    work: 'Work',
    notes: 'Notes',
    about: 'About',
    allWork: 'All work',
    allNotes: 'All notes',
    all: 'All',
    light: 'Light',
    dark: 'Dark',
    langName: 'EN',
    email: 'Email',
    cv: 'CV available by email',
    fanwork: "The character Natsume Shiki is from YUZUSOFT's Café Stella and the Reaper's Butterflies; all rights belong to the original. This is a personal, non-commercial fan project.",
    fanworkShort: 'Natsume Shiki © YUZUSOFT. A personal, non-commercial fan showcase: no fees, no ads.',
    fanworkFig: 'Natsume Shiki © YUZUSOFT, non-commercial fan work',
    rss: 'RSS',
    essay: 'Essay',
    video: 'Video',
    videosOnly: 'Videos only',
    onlyIn: 'Chinese only',
    min: 'min',
    noNotes: 'Nothing published yet.',
    back: '←',
    demo: 'DEMO',
    process: 'PROCESS',
    details: 'DETAILS',
    roleL: 'ROLE',
    decisionsL: 'DECISIONS',
    resultsL: 'RESULTS',
    stackL: 'STACK',
    linksL: 'LINKS',
    replyByEmail: 'No comments here. To talk about this post, email me: ',
    videoSoon: 'Video coming soon',
    tagNames: { ai: 'AI', quant: 'Quant', tools: 'Tools', misc: 'Misc' },
    skipToContent: 'Skip to content',
    themeLabel: 'Appearance',
    langLabel: 'Language',
    draft: 'Draft',
  },
} as const;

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
