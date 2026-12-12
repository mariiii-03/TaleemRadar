# Taleem Radar

Taleem Radar helps Pakistani students find open admissions, scholarships, internships and hackathons in one place. Pick a profile (Pre-Uni FSc or CS Undergrad) and each listing shows a match score, an eligibility note, a deadline countdown and a document checklist to tick off. Built with Next.js (App Router) and Tailwind CSS.

## How Olostep is used

Olostep is called from Next.js route handlers with `OLOSTEP_API_KEY`, so the key never reaches the browser.

- **Live Scan** (`app/api/scan/route.ts`) sends one `POST /v1/searches` query for the chosen profile and category and keeps up to 4 links. Snippets under 180 characters rarely include a deadline or document list, so `POST /v1/scrapes` reads up to 2 of those pages in full as Markdown. Deadlines, eligibility, checklists and match scores are then extracted locally with regular expressions.
- **Cache:** scan results are saved per profile and category in `.cache/scan-cache.json` for 60 minutes, so a repeat scan costs 0 credits.
- **Watch Portal** (`app/api/monitor/route.ts`) sends `POST /v1/monitors` for a listing's source page, and the card shows the monitor ID. Olostep checks the page every hour (its default) for changes to deadlines, eligibility or application status and lists the results at `GET /v1/monitors/{id}/events`. No email or webhook alert is set up yet. Unwatching only updates the page; stop a monitor with `DELETE /v1/monitors/{id}`.

The page opens with the mock listings in `data/mockOpportunities.ts` and falls back to them when a scan fails.

## Setup

Needs Node.js 20.9 or later.

1. `npm install`
2. Create `.env.local` in the project root with `OLOSTEP_API_KEY=your_olostep_api_key`.
3. `npm run dev` and open http://localhost:3000.
4. `npm run build` for a production build, served by `npm start`.

## Code map

- `data/mockOpportunities.ts`: mock listings, the two profile presets and per-profile match scores. Dates are illustrative; source URLs point to the official sites.
- `components/`: hero with profile selector and card stack, process strip, filterable opportunity grid with Live Scan and Watch Portal, footer.
- `app/globals.css`: the six-color palette. Tailwind's default colors are disabled.
