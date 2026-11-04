import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import siteConfig from './site.config.mjs';

const user = siteConfig.githubUser.toLowerCase();
const site = user ? `https://${user}.github.io` : 'http://localhost:4321';
// 仓库名不是「用户名.github.io」时，GitHub Pages 把网站放在 /仓库名/ 下面
const base = user && siteConfig.repo && siteConfig.repo.toLowerCase() !== `${user}.github.io` ? `/${siteConfig.repo}` : '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [sitemap()],
  devToolbar: { enabled: false },
});
