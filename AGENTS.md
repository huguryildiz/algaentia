# AGENTS.md

This file provides guidance to Codex (claude.ai/code) when working with code in this repository.

## What this is

The website of Algaentia BioTech Labs: one scrolling page built with Astro 7 and served as static HTML from Vercel. Every push to `main` triggers a production deploy at https://algaentia.vercel.app (usually live within a minute).

## Commands

```bash
npm install
npm run dev       # dev server at http://localhost:4321 (launch config "astro-dev")
npm run build     # static output to dist/; the only automated check
npm run preview   # serve dist/
```

The repo has no tests and no linter. To check a change, run `npm run build`, then look at the page in the browser preview. Scroll-reveal hides `.rise` elements until they enter the viewport, so a screenshot taken right after a jump can show empty space. Scroll to the element and wait about a second before you capture it.

## Vercel CLI

The Vercel CLI is installed globally (`vercel`) and already logged in. The project lives in the `huguryildiz` team; pass the scope and project explicitly:

```bash
vercel firewall status --scope team_UraiKe2qTLHc0s3EQMUC9kD6 --project algaentia
vercel api "/v1/security/firewall/config/active?projectId=prj_e2uj7J7hxRHEohiBYAigAic3pD4C&teamId=team_UraiKe2qTLHc0s3EQMUC9kD6" --method GET   # full firewall config as JSON
```

Use the CLI for firewall work. The Vercel MCP connection cannot read or change the firewall config (it answers 404). The firewall has one custom rule: `POST /api/contact` is limited to 3 requests per IP per minute and answers 429 above that. Firewall changes made in the dashboard are staged first and go live only after Publish.

## Architecture

- **One page, data-driven.** `src/pages/index.astro` holds every section in order: hero, about, process, status, research, lab, vision, highlights and publications, team, contact. Repeated content comes from loops over `src/data/*.ts` (team, research areas, publications) and the `news` content collection (`src/content/news/*.md`, schema in `src/content.config.ts`). Most content edits only touch a data file.
- **Cross-file links in the data.** A publication's `id` must also appear in the `pubs` list of each related area in `research.ts`. The paper counts on the research cards come from that list. A team member's `bio` is an array of paragraphs. `focus` shows on the card next to the role, and `summary` is the short card text.
- **Navigation.** The header and phone menu are built from the `NAV` array in `src/layouts/Site.astro`. Each entry is `[sectionId, label]`, and `to(id)` turns it into `#id` on the home page or `/#id` on the legal pages. A new nav item needs a matching `id` on a section in `index.astro`.
- **Client scripts are inlined, not bundled.** `src/scripts/*.js` are imported with `?raw` and injected with `<script is:inline set:html=…>` at the bottom of `index.astro`. Write them as plain browser JavaScript: no imports, no TypeScript. A new script must be imported and inlined the same way.
- **Styles.** All styles live in `src/styles/site.css`, with theme variables (`--leaf`, `--muted`, `--line`, `--band`, …) defined at the top. Self-hosted fonts are in `public/fonts/`.
- **Old URLs.** The site once had separate pages. `SECTIONS` in `astro.config.mjs` forwards the old paths to home-page anchors and keeps them out of the sitemap.
- **Site-wide settings.** `src/site.config.ts` holds the domain, contact e-mail, LinkedIn URL and meta description. Social links belong here.

## Things that are easy to break

- **Hero frames are cached for a year** (`vercel.json`). If the frames in `public/hero/` change, put them in a new folder and update the paths at the top of `src/scripts/hero.js`. Do not overwrite the files in place.
- **Contact form.** The form posts to `api/contact.js`, a Vercel function that sends mail through Resend and needs `RESEND_API_KEY` in Vercel. `npm run dev` does not run the function, so locally the form always falls back to a `mailto:` draft. That fallback is expected and is not a bug. The recipient list is the `TO` array in the function.
- **Local-only folders.** `docs/` (copy briefs), `hero-video/` (raw clips) and `backup/` are gitignored. The live text is in `src/`.

## Content conventions

- All site copy is in English, and the brand is written "Algaentia BioTech Labs" (not ALGAENTIA).
- The English is US English everywhere: page text, data files, news posts, legal pages, e-mail templates and code comments. Use US spelling (signaling, modeling, modeled, optimization, organization, neighbor, center, color, meters, honors, toward), US dates ("October 5, 2026", "Nov 9–20") and `'en-US'` in `toLocale*` calls. Paper titles, venue names and quoted text keep their original spelling.
- Copy requests from the team are collected on the "Web Update" page in Notion (under Algal Molecular Communication). Each request there is a callout with our answer below it. Update the answer when a request ships.
- Paper figures in `public/papers/` stay under publisher copyright and keep their credit line.
