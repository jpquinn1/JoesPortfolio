// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://joequinn.dev',
  integrations: [mdx(), sitemap()],
  // Keep the space between a word and a link when they're on separate lines.
  compressHTML: true,

  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Libre Franklin',
      cssVariable: '--font-libre-franklin',
      fallbacks: ['Helvetica Neue', 'Arial', 'sans-serif'],
      weights: ['400 700'],
      styles: ['normal'],
      subsets: ['latin'],
    },
    {
      provider: fontProviders.google(),
      name: 'Source Serif 4',
      cssVariable: '--font-source-serif',
      fallbacks: ['Georgia', 'serif'],
      weights: ['400 600'],
      styles: ['normal'],
      subsets: ['latin'],
    },
  ],
});
