import { defineConfig } from 'astro/config';
import { readFile, rm, writeFile } from 'node:fs/promises';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  output: 'static',
  site: 'https://dwivedyaakash.github.io',
  base: '/',
  integrations: [
    mdx(),
    sitemap({
      serialize(item) {
        const url = new URL(item.url);
        if (url.pathname === '/tabx/privacy-policy.html/') {
          url.pathname = '/tabx/privacy-policy.html';
          item.url = url.href;
        }
        return item;
      },
    }),
    {
      name: 'tabx-privacy-html-file',
      hooks: {
        'astro:build:done': async ({ dir }) => {
          const path = new URL('tabx/privacy-policy.html', dir);
          const html = await readFile(new URL('tabx/privacy-policy.html/index.html', dir));
          await rm(path, { recursive: true });
          await writeFile(path, html);
        },
      },
    },
  ],
  vite: {
    envDir: '../../',
    plugins: [tailwindcss()],
  },
});
