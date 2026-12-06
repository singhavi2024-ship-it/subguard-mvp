# Phase 4: MVP Implementation

## 1. Product Summary
**SubGuard** is a privacy-first personal subscription and free-trial renewal tracker built with **React, TypeScript, and Vite** in Google Antigravity. It runs entirely in the browser with zero bank login or account signup, defaulting to **INR (`₹`)** for Indian college students.

---

## 2. Tech Stack
* **Frontend:** React 19, TypeScript (strict mode), Vite 6
* **Icons & Styling:** `lucide-react`, custom responsive CSS (`Plus Jakarta Sans` + `JetBrains Mono`)
* **Persistence:** Browser `localStorage` (subscriptions, currency preference, and reminder lead time)
* **Export & Reminders:** Client-side CSV generator, `.ics` calendar file generator (`VALARM`), and direct Google Calendar event links

---

## 3. Implemented MVP Features
* **Spend Summary Strip:** Live calculation of Monthly Spend, Annual Total, Renewals Due in 7 Days, and Potential Annual Savings (from items tagged `Plan to Cancel`), normalizing weekly (`×52/12`), monthly (`×1`), and yearly (`/12`) billing cycles.
* **7-Day Renewal Radar:** Automatically surfaces services and free trials renewing within 7 days, with urgency pills, selectable alert lead time (`1`, `3`, or `7` days before), one-click **Google Calendar** links, and **`.ics`** reminder downloads.
* **Quick-Add & Edit Modal:** Indian student quick-fill presets (`Spotify Student`, `YouTube Premium Student`, `Netflix Mobile`, `Swiggy One`, `ChatGPT Go`, `Google One 100GB`, `Local Gym`), smart default renewal dates (30 days for regular plans, 7 days for free trials), and inline validation.
* **Interactive Audit Ledger:** Search, filter (`All`, `Keeping`, `Reviewing`, `Plan to Cancel`, `Trials`), sort (`Renewal date`, `Highest cost`, `Name A–Z`), and one-click status cycling with clear helper text confirming tags are personal only.
* **Category Spend Breakdown:** Live horizontal bar breakdown of monthly spend by category.
* **Portability:** Multi-currency switcher (`INR ₹`, `USD $`, `EUR €`, `GBP £`), prominent **Export CSV** controls, and one-click sample data reset.

---

## 4. Submission Artifacts
* **Live Deployed URL:** `[Add Netlify / Vercel URL]`
* **GitHub Repository:** https://github.com/singhavi2024-ship-it/subguard-mvp
* **Demo / Screenshots:**
  1. `[Screenshot 1 — Main Dashboard with Spend Summary & 7-Day Renewal Radar in ₹]`
  2. `[Screenshot 2 — Add Subscription Modal with Quick-Fill Presets]`
  3. `[Screenshot 3 — Category Breakdown & Google Calendar / CSV Export]`
