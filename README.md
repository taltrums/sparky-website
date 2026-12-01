# Sparky’s Foundation

React and Vite rebuild of the supplied homepage and free Volume 1 reader. The supplied originals are kept in `original/`; their 12 chapters, 48 questions, images, and Gumroad product links are used in the React app.

## Run locally

Install packages with `npm install`, then build with `npm run build`. `dist/` contains pre-rendered homepage, chapter, results, library, and admin pages.

For the full dashboard and upload preview, create `.dev.vars` containing `ADMIN_TOKEN=...`, then run:

```sh
wrangler d1 migrations apply DB --local --config wrangler.local.toml
wrangler pages dev dist --d1 DB=00000000-0000-0000-0000-000000000001 --r2 GUIDE_FILES --compatibility-date 2025-12-01 --ip 127.0.0.1 --port 8788
```

Open `http://127.0.0.1:8788/` for the site and `/admin/` for insights and guide publishing. The local token is stored in `.dev.vars` and is excluded by `.gitignore`. Vite’s `npm run dev` starts the React interface without the Cloudflare API bindings.

Run `node scripts/test-local.mjs` to check the guide data, SQL migration, insight queries, PDF privacy, publishing, and downloads.

## Production setup

Publish `dist/` with the `functions/` directory on Cloudflare Pages. Apply `migrations/0001_site.sql` to the production D1 database, bind it as `DB`, bind a private R2 bucket as `GUIDE_FILES`, and set a distinct `ADMIN_TOKEN` secret. Submit the generated `/sitemap.xml` to Search Console after deployment.

## Reading insights

Create a link such as `/free/tt/meter-tails` for a TikTok video. The redirect carries its source and campaign to the free guide. Other links can use `utm_source` and `utm_campaign`; known external referrers are recognised when tags are absent. The source is saved on the visitor’s device for up to 30 days and added to Gumroad links.

The dashboard shows source and campaign totals, page and chapter reach, the homepage handoff, entry and last observed pages, device groups, next-page steps, and a guide-to-Gumroad funnel. A visit is an anonymous browser-tab session that renews after 30 minutes of inactivity or 24 hours. Session detail is retained for 90 days. Earlier page-view totals cannot be converted into visits. A Volume 1 completion is counted only after all 48 questions have answers. PDF and Gumroad figures count clicks; purchases and revenue belong in Gumroad Analytics. A last observed page may belong to a visit still in progress.

PDF uploads are limited to 15 MiB. Draft guides and their files are private. Publishing makes a guide available in `/guides/`; its PDF download is served from private R2 storage through the site.
