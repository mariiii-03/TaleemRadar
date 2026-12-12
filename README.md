<div align="center">

# 📡 TALEEM RADAR

### Every open door, on your radar.

An AI-powered opportunity discovery and deadline-tracking platform for Pakistani students—matching your academic profile against live admissions, scholarships, internships, and hackathons, and generating tailored document checklists.

[![Live Demo](https://img.shields.io/badge/LIVE_DEMO-taleem--radar.vercel.app-E67E22?style=for-the-badge&logo=vercel&logoColor=white)](https://taleem-radar.vercel.app/)
[![Framework](https://img.shields.io/badge/FRAMEWORK-NEXT.JS_14_APP_ROUTER-0F2537?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Language](https://img.shields.io/badge/LANGUAGE-TYPESCRIPT-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Styling](https://img.shields.io/badge/STYLING-TAILWIND_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

[![Powered By](https://img.shields.io/badge/POWERED_BY-OLOSTEP_API-16A085?style=flat-square)](https://olostep.com/)
[![Phase I](https://img.shields.io/badge/LIVE_SEARCH_&_SCRAPE-ACTIVE-2ECC71?style=flat-square)](#how-olostep-is-used)
[![Phase II](https://img.shields.io/badge/WATCH_PORTAL_MONITORS-ACTIVE-2ECC71?style=flat-square)](#how-olostep-is-used)
[![Cache](https://img.shields.io/badge/LOCAL_CACHE-60_MIN_TTL-9B59B6?style=flat-square)](#how-olostep-is-used)

[Overview](#-overview) • [Live Demo](#-live-demo) • [Features](#-key-features) • [How Olostep Is Used](#-how-olostep-is-used) • [Tech Stack](#-tech-stack) • [Setup & Local Run](#-setup--local-run) • [Project Structure](#-project-structure)

</div>

---

## ✨ Overview

**Taleem Radar** helps Pakistani students—from **Intermediate / A Levels (College Students)** to **BS Undergraduates**—cut through scattered university notices, scholarship portals, and internship announcements.

Instead of manually checking dozens of portals every week, students select their academic profile, run a **Live Scan** across live Pakistani and global web sources, see instant eligibility scores, track countdowns, watch official portals for updates, and check off every required document before the deadline.

---

## 🚀 Live Demo

* **Production App:** [https://taleem-radar.vercel.app/](https://taleem-radar.vercel.app/)
* **Source Repository:** [github.com/mariiii-03/TaleemRadar](https://github.com/mariiii-03/TaleemRadar)

---

## 🎯 Key Features

* **Student Profile Presets:** Switch seamlessly between **Intermediate / A Levels** (`College Student`) and **BS Undergraduate** (`Undergraduate Student`) to re-rank opportunities and tailor required document checklists.
* **Interactive Radar Card Deck:** Browse top-matched opportunities right from the hero radar with live eligibility percentages, deadline countdowns, and document counts.
* **4-Step Animated Roadmap:** Scroll-driven visual roadmap guiding students from **Profile** $\rightarrow$ **Live Search & Scrape** $\rightarrow$ **Eligibility Check** $\rightarrow$ **Checklist**.
* **Live Web Scan (`POST /v1/searches` + `POST /v1/scrapes`):** Searches the live web by student profile and category (**Admissions**, **Scholarships**, **Internships**, **Hackathons**), extracts deadlines and eligibility rules from full page Markdown, and displays structured cards.
* **Watch Portal (`POST /v1/monitors`):** Subscribe to any opportunity's official webpage so Olostep automatically monitors it for deadline extensions, eligibility updates, or portal status changes.
* **Actionable Document Checklists & Source Links:** Expand any opportunity folder to inspect eligibility notes, tick off required documents (e.g., FSc result card, domicile certificate, entry test result, transcripts), and jump directly to the official source page.

---

## 🔌 How Olostep Is Used

All Olostep API calls run securely inside server-side Next.js Route Handlers using `OLOSTEP_API_KEY`, ensuring API credentials never reach the browser:

| Capability | Route Handler | Olostep Endpoint | How It Works |
| :--- | :--- | :--- | :--- |
| **Live Search** | `app/api/scan/route.ts` | `POST /v1/searches` | Queries the web for open opportunities tailored to the selected student profile and category, keeping up to 4 top links. |
| **Deep Markdown Scrape** | `app/api/scan/route.ts` | `POST /v1/scrapes` | When search snippets are under 180 characters and lack deadlines or document lists, scrapes up to 2 source pages as clean Markdown and extracts deadlines, eligibility criteria, and checklists. |
| **60-Minute Cache** | `app/api/scan/route.ts` | Local `.cache/scan-cache.json` | Caches scan results per profile and category for 60 minutes so repeat scans return instantaneously with **0 API credits**. |
| **Watch Portal Monitor** | `app/api/monitor/route.ts` | `POST /v1/monitors` | Creates a recurring Olostep monitor on an opportunity's official URL, returning a live `monitor_id` to track deadline or status changes (`GET /v1/monitors/{id}/events`, `DELETE /v1/monitors/{id}`). |

> **Graceful Fallback:** On initial load (and if a live scan is offline or unconfigured), the dashboard populates with curated Pakistani opportunity listings from `data/mockOpportunities.ts`.

---

## 🛠 Tech Stack

* **Frontend & Routing:** Next.js 14 (App Router), React, TypeScript
* **Styling & Motion:** Tailwind CSS, custom SVG scroll-path animations, CSS keyframe radar transitions, `prefers-reduced-motion` support
* **Web Intelligence & Monitoring:** [Olostep API](https://olostep.com/) (`Searches`, `Scrapes`, `Monitors`)
* **Deployment:** Vercel (auto-deployed from `main` with environment-isolated secrets)

---

## 💻 Setup & Local Run

Requires **Node.js 20.9+** and an **Olostep API Key**.

1. **Clone the repository and install dependencies:**
   ```bash
   git clone https://github.com/mariiii-03/TaleemRadar.git
   cd TaleemRadar
   npm install
   ```

2. **Configure your environment variable:**
   Create a `.env.local` file in the project root:
   ```env
   OLOSTEP_API_KEY=your_olostep_api_key
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Build for production:**
   ```bash
   npm run build
   npm start
   ```

---

## 📂 Project Structure

```text
TaleemRadar/
├── app/
│   ├── api/
│   │   ├── scan/route.ts         # Olostep Search + Scrape pipeline & 60m local cache
│   │   └── monitor/route.ts      # Olostep Watch Portal monitor creation & status
│   ├── layout.tsx                # Root metadata, fonts, and theme setup
│   └── page.tsx                  # Main landing & interactive dashboard flow
├── components/
│   ├── Hero.tsx                  # Radar splash, profile selector & swipeable match deck
│   ├── ProcessStrip.tsx          # 4-step scroll-drawn SVG roadmap & side ribbons
│   └── Opportunities.tsx         # Uniform grid folders, Live Scan, Watch Portal & checklists
├── data/
│   └── mockOpportunities.ts      # Curated Pakistani admissions, scholarships & internships
└── README.md
```