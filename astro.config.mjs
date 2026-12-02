// Astro configuration: static one-page site with an XML sitemap
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE } from './src/site.config.ts';

// Former separate pages now live as sections of the home page
const SECTIONS = {
  '/about': '/#about',
  '/research': '/#research',
  '/research/algal-communication': '/#research',
  '/research/internet-of-algae': '/#lab',
  '/research/multimodal-sensing': '/#research',
  '/research/sustainable-biotechnology': '/#research',
  '/publications': '/#publications',
  '/news': '/#highlights',
  '/news/acm-nanocom-2026': '/#highlights',
  '/news/cop31-antalya': '/#highlights',
  '/news/world-algae-day-2026': '/#highlights',
  '/team': '/#team',
  '/contact': '/#contact',
};

export default defineConfig({
  // Canonical origin used for sitemap and canonical links
  site: SITE.url,
  // Clean URLs without trailing .html
  trailingSlash: 'ignore',
  // Keep the whitespace collapsing of earlier Astro versions so inline text keeps its spaces
  compressHTML: true,
  // Old addresses forward to their section
  redirects: SECTIONS,
  // Only real pages go into the sitemap, not the forwarding stubs
  integrations: [sitemap({ filter: (page) => !Object.keys(SECTIONS).some((p) => page.replace(/\/$/, '').endsWith(p)) })],
});
