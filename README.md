# Taleem Radar

Admissions, scholarships, internships and hackathons for Pakistani students, with eligibility matching and document checklists. Built with Next.js (App Router) and Tailwind CSS.

```bash
npm install
npm run dev   # http://localhost:3000
```

- `data/mockOpportunities.ts`: mock listings, the two profile presets and per-profile match scores. Dates are illustrative; source URLs point to the official sites.
- `components/`: hero with profile selector and card stack, process strip, filterable opportunity grid, footer.
- `app/globals.css`: the six-color palette. Tailwind's default colors are disabled.
