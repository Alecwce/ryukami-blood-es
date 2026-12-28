import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import svelte from '@astrojs/svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://blood.ryukamilabs.com',
  integrations: [mdx(), svelte(), sitemap()],
  markdown: {
    shikiConfig: {
      theme: 'github-dark-default',
      langAlias: { blood: 'rust' },
      wrap: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
