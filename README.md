# Magnum Properties

A property listing site for renting and buying homes, built with Next.js (App Router), React 19, TypeScript and Tailwind CSS 4. Listing data comes from the Bayut API on RapidAPI.

## Getting started

Requires Node.js 20.9 or newer.

```bash
cp .env.example .env.local   # then add your RapidAPI key
npm install
npm run dev                  # http://localhost:3000
```

| Variable | Required | Purpose |
| --- | --- | --- |
| `RAPIDAPI_KEY` | yes | RapidAPI key. Read on the server only and never sent to the browser. |
| `RAPIDAPI_HOST` | no | API host, default `bayut.p.rapidapi.com`. |
| `NEXT_PUBLIC_SITE_URL` | in production | Public URL, used for canonical/Open Graph URLs, `robots.txt` and `sitemap.xml`. |

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with Turbopack |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run lint` | ESLint (Next.js core-web-vitals + TypeScript rules) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run check` | Typecheck, lint and build: run this before deploying |

## Project layout

```
app/                 routes (home, /search, /property/[id]), loading/error/not-found states, robots + sitemap
components/          UI: Navbar, Footer, PropertyCard/Grid, SearchFilters, Gallery, Pagination
lib/bayut.ts         server-only API client (timeouts, caching, typed responses)
lib/filters.ts       filter definitions + validation of URL search params
lib/format.ts        price/area/location formatting
lib/config.ts        site name, currency, defaults
```

## How it behaves

- **Caching:** the home page and listing pages are regenerated at most hourly (ISR). Search results are cached for 10 minutes per query.
- **Resilience:** if the API is down, the home page shows a friendly placeholder, search shows an error state, and unknown listings render the 404 page.
- **Safety:** search params are validated against a whitelist before anything reaches the API. Security headers are set in `next.config.ts`.
- **Accessibility:** a skip link, keyboard-navigable gallery, labelled controls and reduced-motion support.

## Deploying

Works on Vercel or any Node host (`npm run build && npm start`). Set the environment variables above in your host's dashboard.
