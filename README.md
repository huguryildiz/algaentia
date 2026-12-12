<div align="center">

<h1><img src="brand-source/logo.svg" width="360" alt="Algaentia BioTech Labs"></h1>

**Research Website**

Algal communication, the Internet of Algae, publications, an interactive lab, team, and collaboration.

[![Astro](https://img.shields.io/badge/Astro-5-12314E?style=flat-square&logo=astro&logoColor=white)](https://astro.build) [![Node.js](https://img.shields.io/badge/Node.js-22-12314E?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org) [![Resend](https://img.shields.io/badge/Mail-Resend-12314E?style=flat-square&logo=resend&logoColor=white)](https://resend.com) [![algaentia.com](https://img.shields.io/badge/algaentia.com-LIVE-79C043?style=flat-square&labelColor=2b2b2b&logo=googlechrome&logoColor=white)](https://algaentia.com)

</div>

---

Source code and content for the website of Algaentia BioTech Labs, a
non-profit, interdisciplinary research initiative operating across Türkiye and
the United States. The site explains how the group models algal signalling with
communication theory. It presents the research areas, the published papers, an
interactive simulation lab, news, the founding team, and a collaboration form.

The website is a single scrolling page built with Astro and served as static
HTML. It is live at [algaentia.com](https://algaentia.com);
Vercel rebuilds and redeploys it on every push to `main`. The contact form sends
its e-mails through [Resend](https://resend.com). A scroll-driven hero
opens the page: it follows a lake surface down to algae that signal to each
other through quorum sensing.

## Site sections

The home page holds every section, in this order. The top navigation links to
the sections marked with a number.

| Section | Content |
| --- | --- |
| Hero | Scroll-driven image sequence with a quorum-sensing overlay drawn on a canvas |
| 01 About | Mission statement and the origin of the name |
| Process | How a biological signal becomes a testable model, in four steps |
| Status | What is modelled, what is measured, and what is planned |
| 02 Research | Research areas with related-paper counts and topics under development |
| Lab | Preview and launch link for the Internet of Algae Lab |
| Vision | Short vision statement with the full text in a disclosure |
| Highlights | News cards for talks, conferences and events |
| 03 Publications | Papers with findings, figures, DOI links and a copy-citation button |
| 04 Team | Founder cards that open a profile panel with the full biography |
| 05 Contact | Collaboration form that e-mails the inquiry to the team; if sending fails, it prepares the e-mail in the visitor's own mail program |

Three short legal pages sit beside the home page: `/privacy/`, `/terms/` and
`/disclaimer/`. The privacy text also opens as a panel from the footer and the
contact form. Older addresses such as `/team/` or `/research/<area>/` forward to
the matching section of the home page.

## Repository map

| Path | Responsibility |
| --- | --- |
| `src/pages/index.astro` | The home page: static section markup plus loops over the data files |
| `src/layouts/Site.astro` | Shared shell: SEO tags, header with the phone menu, footer |
| `src/layouts/Legal.astro` | Text-column layout for the legal pages |
| `src/data/team.ts` | Team members: card summary, focus, ORCID, photo, biography paragraphs |
| `src/data/research.ts` | Research areas, their related papers, and the topics under development |
| `src/data/publications.ts` | Papers: authors, title, source, DOI, finding, optional figure |
| `src/content/news/` | One Markdown file per news card; the front matter drives the card |
| `src/styles/site.css` | All site styles |
| `src/scripts/` | Page behaviour: hero, menu, profile panels, contact form, contact-band animation |
| `src/site.config.ts` | Domain, contact e-mail, social media links, analytics IDs and the site description |
| `astro.config.mjs` | Static build, sitemap, and forwarding of old page addresses |
| `api/contact.js` | Vercel function behind the contact form: checks the fields and sends the e-mail through Resend |
| `api/_email.js` | Branded HTML bodies of the team notification and the visitor confirmation e-mail |
| `vercel.json` | Caching rules: browsers keep the hero frames for a year |
| `public/` | Images, hero frames, icons and the social card |
| `brand-source/` | Full vector logo, banners, social preview and poster |
| `tools/` | Helper script for generating hero video clips |
| `scroll-preview/` | Early prototype of the scroll-driven hero |

## Brand assets

Use [the full logo](brand-source/logo.svg) on a white background and
[the transparent mark](public/mark.svg) in compact layouts. The lettering is
outlined, so neither file needs a font. The website serves the two SVGs at
[`/logo.svg`](https://algaentia.com/logo.svg) and
[`/mark.svg`](https://algaentia.com/mark.svg).

Astro generates the email image and browser and touch icons from the mark at
build time. The existing URLs remain valid for previously sent emails.

## Editing content

Most updates only touch a data file:

- **News:** add a Markdown file to `src/content/news/`. Give it a `title`,
  `date`, `summary`, `tag` and one or more `images`. Cards sort by date, newest
  first. Set `wide: true` to make a card span two columns.
- **Publication:** add an object at the top of `src/data/publications.ts`, then
  add its `id` to the `pubs` list of each related area in `src/data/research.ts`.
  The paper counts on the research cards update by themselves.
- **Team member:** add an entry to `src/data/team.ts` and a square photo under
  `public/team/`.

Browsers keep the hero frames in `public/hero/` for a year. If the frames ever
change, put them in a new folder and update the two paths at the top of
`src/scripts/hero.js`, so visitors do not keep the old frames.

A single-file HTML copy of the page is kept outside this repository. A change
made in `src/` must be made there too, or the two versions drift apart.

## Contact form delivery

The form posts to `api/contact.js`, a Vercel function. The function checks the
fields and sends the inquiry through [Resend](https://resend.com) from
`noreply@algaentia.com` to the team addresses listed at the top of the file.
The reply-to address is the visitor's own, so a reply in the mail program goes
straight to them.

A second Resend call then sends the visitor a branded confirmation from the same
address, with `info@algaentia.com` as the reply-to. It repeats only the inquiry
type and area, never the visitor's free text. If this confirmation fails, the
error is only logged, because the team already has the inquiry. Both HTML bodies
are in `api/_email.js`. Send errors appear in the Vercel function logs as
`Resend error` or `Resend confirmation error`; the Resend dashboard lists every
sent e-mail and its delivery status.

Two things must be in place for delivery:

- The `algaentia.com` domain is verified in Resend (DNS records added at the
  domain host).
- The Vercel project has the environment variable `RESEND_API_KEY`.

If either is missing, or sending fails, the form falls back to preparing the
e-mail in the visitor's own mail program. `npm run dev` does not run the
function, so locally the form always shows this fallback.

## Instagram feed

The highlights section shows the latest nine posts of the Algaentia Instagram
account. `src/lib/instagram.ts` fetches them during the build through the Graph
API (graph.facebook.com). It looks up the Instagram account assigned to the
token, downloads each image, resizes it to WebP and serves it from
`/instagram/<id>.webp`, so visitors never load anything from Instagram. Videos
show their cover frame. If the token is missing or the API fails, the build
still passes and the section is simply not shown.

The token comes from the Meta app's Unified login (Use cases > Instagram API >
API setup with Unified login). The login configuration uses a system-user
access token that does not expire, with the Instagram account as its only
asset and only the `instagram_basic` and `instagram_manage_messages`
permissions; Meta does not let the configuration drop the messaging one. The
site only reads posts. To get a new token, open the configuration's Login URL,
approve with the Algaentia account, and exchange the `code` from the redirect
address (`https://algaentia.com/?code=...`) at
`https://graph.facebook.com/oauth/access_token` with the app ID, app secret and
redirect URL. The code expires within minutes.

`api/instagram-refresh.js` runs every day as a Vercel cron job. It calls a
deploy hook, so a new build picks up new posts.

The Vercel project needs these environment variables:

| Variable | Value |
|---|---|
| `INSTAGRAM_TOKEN` | System-user token from the Unified login configuration |
| `INSTAGRAM_DEPLOY_HOOK` | Deploy hook URL for `main` (Project Settings > Git > Deploy Hooks) |
| `CRON_SECRET` | Any long random string; Vercel sends it to the cron function |

In `npm run dev` without a token, the section shows sample posts made from the
images in `public/news/`, so the layout can be worked on locally. A production
build never shows them.

## Analytics

The site counts visits with two services, set in `src/site.config.ts`:

- **GoatCounter** (`goatcounter`) counts page views without cookies, so it
  loads on every visit without asking. The dashboard is at
  [algaentia.goatcounter.com](https://algaentia.goatcounter.com) and needs a
  login. Set the value to an empty string to turn it off.
- **Google Analytics**, loaded through Google Tag Manager (`gtm`), sets
  cookies, so it loads only after the visitor selects Accept in the cookie
  banner. `src/scripts/consent.js` handles the banner and the choice.

GoatCounter skips visits from `localhost`, so a local preview never shows up
in the counts. If you change either service, update the privacy text in
`src/components/PrivacyText.astro` too.

## Run locally

```bash
npm install
npm run dev
```

The development server runs at `http://localhost:4321`. To check the
production output:

```bash
npm run build
npm run preview
```

`npm run build` writes the static site to `dist/`, ready for any static host.

## Not in the repository

- `hero-video/`: raw video clips used to produce the hero frames. The site uses
  only the extracted frames in `public/hero/`.
- `docs/`: copy briefs, drafts and production notes. The live text is in `src/`.
- `node_modules/`, `dist/` and `.astro/`: generated by `npm install` and the build.

## Related

The research shown on the site is published in these papers:

- I. F. Akyildiz, S. Sayin, E. I. Saygili and B. D. Unluturk, "Molecular Type
  Division Multiplexing via Algae Volatile Organic Compounds," in Proc. ACM
  NanoCom, 2026. [doi:10.1145/3818305.3830272](https://doi.org/10.1145/3818305.3830272)
- I. F. Akyildiz, S. H. Sayin, E. I. Saygili and B. D. Unluturk, "The Internet
  of Algae: End-to-End Communication-Theoretic Models for Photosynthetic
  Molecular Networks," IEEE Trans. Mol. Biol. Multi-Scale Commun., 2026.
  [doi:10.1109/TMBMC.2026.3711050](https://doi.org/10.1109/TMBMC.2026.3711050)
- I. F. Akyildiz, S. Sayin, E. I. Saygili and B. D. Unluturk, "Algae
  Communication: Nature's Oldest Networks for Sustainability and
  Biotechnology," IEEE Trans. Mol. Biol. Multi-Scale Commun., 2025.
  [doi:10.1109/TMBMC.2025.3615926](https://doi.org/10.1109/TMBMC.2025.3615926)

The interactive lab linked from the site has its own repository:
[huguryildiz/internet-of-algae-lab](https://github.com/huguryildiz/internet-of-algae-lab).

## Maintenance

The site is maintained by Hüseyin Uğur Yıldız
([@huguryildiz](https://github.com/huguryildiz)). Report a problem with the
site as an issue in this repository. Questions about the research or a
collaboration go through the contact form on the site.

## License

The code and the content have different terms.

- **Code** (Astro pages and layouts, scripts, styles and configuration) is
  released under the [MIT License](LICENSE).
- **Content** is not covered by that license. Text, team photographs, news
  photographs, the hero images, the Algaentia name and logo, and the files in
  `brand-source/` and `docs/` are © Algaentia BioTech Labs, all rights reserved.
- **Paper figures** in `public/papers/` remain under the copyright of their
  publishers (© ACM, © IEEE), as marked on the site.

The contact-band animation in `src/scripts/flow.js` is adapted from "Flow Field
with Particle Trails" in Radiant by Paul Bakaus, used under the MIT License.
