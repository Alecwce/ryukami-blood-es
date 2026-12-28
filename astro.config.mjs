import mdx from '@astrojs/mdx';
import svelte from '@astrojs/svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://learn.ryukamilabs.com',
  integrations: [mdx(), svelte()],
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
