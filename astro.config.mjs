// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

import react from '@astrojs/react';

import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.rfkacey.com',

  vite: {
    plugins: [tailwindcss()],
  },

  integrations: [
    react(),
    // Keep the moderation page out of the sitemap (it is also noindex and blocked in robots.txt).
    sitemap({ filter: (page) => !page.includes('/comments-admin') }),
  ],
});
