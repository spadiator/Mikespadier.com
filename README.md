# mikespadier.com

Personal site for **Mike Spadier** — Fractional CMO. Built with **Next.js (App Router)** and **Sanity** as the CMS, styled with **Tailwind CSS**. This is the same Sanity-driven flow used across recent projects: content is edited in an embedded Studio at `/studio`, and the front end reads it over the Sanity Content Lake.

## Stack

- **Next.js 15** — App Router, React Server Components, static + ISR rendering
- **Sanity v3** — content lake + embedded Studio at `/studio` (no separate deploy)
- **Tailwind CSS v4** — design tokens defined in `src/app/globals.css`
- **TypeScript** throughout

## Getting started

```bash
npm install
cp .env.local.example .env.local   # then fill in your Sanity project details
npm run dev
```

- Site: http://localhost:3000
- Studio: http://localhost:3000/studio

### 1. Create the Sanity project

If you don't have one yet:

```bash
npx sanity login
npx sanity init --env .env.local
```

This writes `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET` into `.env.local`. Use the **production** dataset.

### 2. Seed the starter content

Real starter content (bio, roles, work portfolio, services) lives in
`sanity/seed/seed.ndjson`. Import it into your dataset:

```bash
npx sanity dataset import ./sanity/seed/seed.ndjson production
```

Then open `/studio` to edit copy, add images (portrait, work covers), and refine.

## Content model

Singletons (edited once, pinned at the top of the Studio):

- **Site Settings** — nav, header CTA, contact email, social links, footer
- **Home Page** — hero, stats, intro, featured work, clients, CTA
- **Fractional CMO Page** — offerings, process, FAQ, CTA
- **About Page** — bio, timeline, CTA

Collection:

- **Work** — portfolio entries (Onnit, Still Austin, Heart of the Sun, …) with role, period, metrics, cover image, and a rich-text case study. Rendered at `/work` and `/work/[slug]`.

## Routes

| Route             | Source                    |
| ----------------- | ------------------------- |
| `/`               | `homePage` singleton      |
| `/work`           | all `project` docs        |
| `/work/[slug]`    | `project` by slug         |
| `/fractional-cmo` | `servicesPage` singleton  |
| `/about`          | `aboutPage` singleton     |
| `/studio`         | embedded Sanity Studio    |

## Instant updates (optional)

Published edits refresh within ~60s by default. For instant updates, add a
webhook in [sanity.io/manage](https://www.sanity.io/manage) pointing at
`/api/revalidate?secret=YOUR_SECRET` and set `SANITY_REVALIDATE_SECRET` in the
environment.

## Deploying

Deploy on **Vercel**. Add the environment variables from `.env.local`
(`NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`,
`NEXT_PUBLIC_SANITY_API_VERSION`) in the Vercel project settings, then point
the `mikespadier.com` domain at the deployment. The Studio is served from the
same app at `/studio`.
