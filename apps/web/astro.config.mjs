import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  output: 'static',
  site: 'https://dwivedyaakash.github.io',
  base: '/',
  integrations: [mdx(), sitemap()],
  vite: {
    envDir: '../../',
    plugins: [tailwindcss()],
  },
});
