import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import siteConfig from '../../../site.config.mjs';
import { T, getNotes, noteHref } from '../../i18n';

export async function GET(context: APIContext) {
  const lang = 'en' as const;
  const items = (await getNotes(lang)).filter((i) => !i.foreign);
  return rss({
    title: `${siteConfig.name} · ${T[lang].notes}`,
    description: lang === 'zh' ? 'Proino 的观点和思考' : 'Opinions and thinking from Proino',
    site: new URL(import.meta.env.BASE_URL, context.site!).href,
    customData: `<language>${T[lang].htmlLang}</language>`,
    items: items.map((i) => ({
      title: i.entry.data.title,
      pubDate: i.entry.data.date,
      description: i.entry.data.summary,
      link: noteHref(lang, i),
      categories: i.entry.data.tags,
    })),
  });
}
