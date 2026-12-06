# Phase 4: MVP Implementation

## 1. Product Summary
**SubGuard** is a privacy-first personal subscription and free-trial renewal tracker built with **React, TypeScript, and Vite** in Google Antigravity. It runs entirely in the browser with zero bank login or account signup, defaulting to **INR (`₹`)** for Indian college students.

---

## 2. Tech Stack
* **Frontend:** React 19, TypeScript (strict mode), Vite 6
* **Icons & Styling:** `lucide-react`, custom responsive CSS (`Plus Jakarta Sans` + `IBM Plex Mono`)
* **Persistence & Test Telemetry:** Browser `localStorage` for user ledger data + lightweight Netlify Function (`netlify/functions/stats.mjs` with `@netlify/blobs` and `recharts`) for anonymous usability interaction counts (zero passwords, payment details, or personal data)
* **Export & Reminders:** Client-side CSV generator, `.ics` calendar file generator (`VALARM`), and direct Google Calendar event links

---

## 3. Implemented MVP Features
* **Spend Summary Strip:** Live calculation of Monthly Spend, Annual Total, Renewals Due in 7 Days, and Potential Annual Savings (from items tagged `Plan to Cancel`), normalizing weekly (`×52/12`), monthly (`×1`), and yearly (`/12`) billing cycles.
* **7-Day Renewal Radar:** Automatically surfaces services and free trials renewing within 7 days, with urgency pills, selectable alert lead time (`1`, `3`, or `7` days before), one-click **Google Calendar** links, and **`.ics`** reminder downloads.
* **Quick-Add & Edit Modal:** Indian student quick-fill presets (`Spotify Student`, `YouTube Premium Student`, `Netflix Mobile`, `Swiggy One`, `ChatGPT Go`, `Google One 100GB`, `Local Gym`), smart default renewal dates (30 days for regular plans, 7 days for free trials), and inline validation.
* **Interactive Audit Ledger:** Search, filter (`All`, `Keeping`, `Reviewing`, `Plan to Cancel`, `Trials`), sort (`Renewal date`, `Highest cost`, `Name A–Z`), one-click status cycling, and accidental-delete **Undo** support.
* **Category Spend Breakdown:** Live horizontal bar breakdown of monthly spend by category.
* **Portability & Performance:** Multi-currency switcher (`INR ₹`, `USD $`, `EUR €`, `GBP £`), prominent **Export CSV** controls, one-click sample data reset, and lazy-loaded (`React.lazy`) stats charting for fast initial load.

### Written Justification for Additions Beyond Core Ledger
* **Two-Option Entry (`Preview Demo` vs. `Custom Ledger`):** Lets evaluators preview pre-populated Indian student test data immediately while giving usability testers an empty workspace for Task 2 without collecting passwords or personal data.
* **Usability Interaction Stats (`Live User Stats`):** Tracks anonymous Task 1–4 feature interactions (`Add Sub`, `Audit Tag`, `Google Cal`, `.ics`, `CSV Export`) across test sessions to verify real task completion during Phase 5 testing.

---

## 4. Submission Artifacts

* **Live Deployed URL:** https://subguard-mvp.netlify.app/
* **GitHub Repository:** https://github.com/singhavi2024-ship-it/subguard-mvp
