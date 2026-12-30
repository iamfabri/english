// @ts-check
import { defineConfig } from 'astro/config';

// SITE_URL and BASE_PATH are provided by the GitHub Pages workflow.
// Locally they are empty, so the site is served from "/".
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  // Older phones do not know light-dark(); this makes the build emit a compatible form.
  vite: { build: { cssTarget: ['chrome100', 'safari15', 'firefox100'] } },
});
