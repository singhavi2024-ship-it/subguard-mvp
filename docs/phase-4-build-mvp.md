# Phase 4: Build the MVP with Google Antigravity

## 1. Submission Links & Demo
* **Live Deployed MVP:** https://subguard-mvp.netlify.app/
* **GitHub Repository (19 commits):** https://github.com/singhavi2024-ship-it/subguard-mvp
* **2-Minute End-to-End Demo Video:** [Watch / Download Demo Video on GitHub](https://github.com/singhavi2024-ship-it/subguard-mvp/blob/main/docs/phase-4-demo.mp4)
* **Owner Usability Stats (Passcode-Protected):** https://subguard-mvp.netlify.app/?stats=1 *(or click the bar-chart icon in the top-right corner of the landing page; enter passcode **`subguard`** to view)*

---

## 2. One-Page Product Brief & Agent Implementation Plan

### Product Brief
* **One-Line Scope:** SubGuard lets Indian college students log recurring apps and free trials in under 15 seconds, see their true annual `₹` spend, and set pre-renewal calendar alerts so they stop losing money to forgotten UPI AutoPay debits—without bank linking, passwords, or payment credentials.
* **Core User Journey:** Landing (`Preview Demo` or `Start Custom Ledger`) → Add subscription with Indian presets (`+7d` trial / `+30d` regular default) → Inspect Monthly/Annual `₹` spend & 12-month savings curve → Tag `Keeping / Reviewing / Plan to Cancel` → Export `1d / 3d / 7d` Google Calendar or `.ics` alert & CSV.
* **Tech Choice:** React 19 + TypeScript (strict mode) + Vite 6 static frontend hosted on Netlify, with `localStorage` for instant offline persistence and two lightweight Netlify Functions (`@netlify/blobs`) for nickname-based cross-device ledger sync and passcode-protected usability stats.

### Agent Implementation Plan (Executed Step-by-Step)
1. Scaffold React + TypeScript + Vite app with strict typing (`src/types.ts`, `src/utils.ts`).
2. Build core ledger CRUD, billing-cycle normalization (`weekly ×52/12`, `monthly ×1`, `yearly /12`), Indian `INR ₹` defaults, and `SubscriptionModal` with quick-fill presets.
3. Add pre-renewal safety net: selectable `1d / 3d / 7d` lead time, `.ics` generator (`VALARM`), one-click Google Calendar URL builder, and CSV export.
4. Build Polar-inspired obsidian dark UI (`PolarOverviewCard` 12-month spend vs. after-audit curve, structured monochrome ledger table, `DetailInspector`, and `WelcomeScreen` with dedicated nickname step).
5. Code-split `LiveStatsModal` (`React.lazy`), add Netlify Blobs persistence (`/api/ledger`, `/api/stats` gated by `STATS_ADMIN_KEY`), verify with `tsc -b && vite build` and live browser checks, and deploy on Netlify.

---

## 3. Build Log (Prompts, What Worked, What Broke & Fixes)

| Session | Prompt / Goal | What Worked | What Broke | How It Was Fixed (Commit) |
|---|---|---|---|---|
| 1 | Scaffold SubGuard MVP with INR student presets, 7-day radar, audit tags, `.ics`/Google Cal & CSV | Strict TypeScript build, cycle normalization, Indian `₹` presets, and calendar links worked cleanly | Initial build defaulted to USD (`$`) with US sample services | Switched default currency to `INR (₹)` and updated presets/samples to Indian student apps ([`1cf068c`](https://github.com/singhavi2024-ship-it/subguard-mvp/commit/1cf068c)) |
| 2 | Add 2-option entry (`Preview Demo` vs. `Custom Ledger`) and live user stats charts | Netlify Blobs `/api/stats` synced live across testers; Recharts rendered usage charts | KPI cards squished vertically in flex container; IST timezone (`UTC+5:30`) shifted `toISOString()` to previous day so today's chart bar was blank; rapid clicks raced on Blobs write | Switched modal body to block flow, bucketed dates in local time, and serialized POST queue ([`3e0bf6b`](https://github.com/singhavi2024-ship-it/subguard-mvp/commit/3e0bf6b)) |
| 3 | Optimize bundle size & protect stats from public visitors | Lazy-loaded `LiveStatsModal` cut initial bundle 62% (`707 KB → 267 KB`) with 0 Vite warnings; added delete Undo toast | Stats button was visible in public footer | Removed public footer button and locked `GET/DELETE /api/stats` behind Netlify env var `STATS_ADMIN_KEY` ([`63f34ff`](https://github.com/singhavi2024-ship-it/subguard-mvp/commit/63f34ff), [`5c3eb0a`](https://github.com/singhavi2024-ship-it/subguard-mvp/commit/5c3eb0a)) |
| 4 | Redesign UI in Polar obsidian monochrome style (from Mobbin reference) | 12-month spend vs. after-audit curve, structured ledger table, and right-hand Detail Inspector rendered cleanly | Light-mode `:root` variables at top of `styles.css` clashed with `#000` background (white-on-white text); inline nickname box cluttered landing page | Rewrote `styles.css` cleanly in pure obsidian dark, balanced 2-column grid, and moved nickname input to a dedicated step ([`898ae2b`](https://github.com/singhavi2024-ship-it/subguard-mvp/commit/898ae2b), [`f6517ee`](https://github.com/singhavi2024-ship-it/subguard-mvp/commit/f6517ee)) |
| 5 | Fix data resetting on page refresh in Demo & Custom Ledger | `localStorage` saved changes, but Demo loader ignored it on refresh | `loadSubscriptionsFor('demo')` always returned fresh sample data; Custom Ledger didn't sync across devices | Made Demo read `localStorage` first and added `/api/ledger` Netlify Blobs sync for Custom Ledgers ([`995aa7d`](https://github.com/singhavi2024-ship-it/subguard-mvp/commit/995aa7d)) |

---

## 4. Must-Have Feature Checklist

| Feature | Priority | Status | Reason / Notes |
|---|---|---|---|
| Quick-Add & Edit Subscription Modal + Indian `₹` presets | Must have | **Done** | Includes `+7d` trial / `+30d` regular smart default dates and inline validation. |
| Monthly & Annual `₹` Spend Overview + 12-Month Projection | Must have | **Done** | Animated counters + live SVG curve comparing current spend vs. after-audit spend. |
| 7-Day Free-Trial & Renewal Radar (`Due 7d` / `Free Trials`) | Must have | **Done** | Surfaces urgent renewals (`<=3d` red, `4–7d` amber) in top nav and overview breakdown. |
| Personal Audit Tags (`Keeping` / `Reviewing` / `Plan to Cancel`) | Must have | **Done** | Clarified as personal-only tags; updates annual savings live. |
| Pre-Renewal Calendar Alerts (`1d / 3d / 7d` Google Cal + `.ics`) | Must have | **Done** | Both one-click Google Calendar link and `.ics` download with `VALARM`. |
| Two-Option Entry (`Preview Demo` vs. `Custom Ledger`) | Scope addition (justified) | **Done** | Lets reviewers inspect sample data immediately while testers start an empty ledger with zero passwords/PII. |
| Passcode-Protected Usability Stats (`?stats=1`) | Scope addition (justified) | **Done** | Tracks anonymous Phase 5 task interactions without storing passwords or financial data. |
| Bank / UPI Auto-Fetch & Password Auth | Won't have | **Cut (by design)** | Rejected by Phase 2 users (fraud/privacy) and prohibited by student MVP rules. |

---

## 5. Plain-Language File-by-File Explanation (For Review Q&A)
* [`src/App.tsx`](../src/App.tsx): Main app controller—manages state (subscriptions, filters, currency, selected item, Demo vs. Custom Ledger mode), `localStorage` + `/api/ledger` sync, and renders the top nav, overview card, ledger table, and inspector.
* [`src/components/WelcomeScreen.tsx`](../src/components/WelcomeScreen.tsx): Polar-style obsidian landing screen (`Preview Demo` vs. `Start Custom Ledger`) and the dedicated nickname step.
* [`src/components/PolarOverviewCard.tsx`](../src/components/PolarOverviewCard.tsx): Top split summary card showing animated Monthly/Annual `₹` totals, top 4 upcoming renewals, and the 12-month current vs. after-audit SVG curve.
* [`src/components/DetailInspector.tsx`](../src/components/DetailInspector.tsx): Right-hand detail panel for the selected subscription—lets users switch audit tags, pick `1d / 3d / 7d` alert lead time, open Google Calendar, download `.ics`, edit, or delete.
* [`src/components/SubscriptionModal.tsx`](../src/components/SubscriptionModal.tsx): Add/Edit modal with Indian student quick-fill chips, validation, and smart default dates.
* [`src/components/LiveStatsModal.tsx`](../src/components/LiveStatsModal.tsx): Lazy-loaded, passcode-protected owner dashboard (`?stats=1`) displaying Recharts interaction charts and user session metrics.
* [`src/types.ts`](../src/types.ts) & [`src/utils.ts`](../src/utils.ts): Data types, Indian student presets/samples, billing-cycle math, currency formatting, `.ics`/Google Calendar/CSV generators, and monogram helper.
* [`src/stats.ts`](../src/stats.ts): Client-side event queue and local-time aggregator sending anonymous usability counts to `/api/stats`.
* [`netlify/functions/ledger.mjs`](../netlify/functions/ledger.mjs) & [`netlify/functions/stats.mjs`](../netlify/functions/stats.mjs): Serverless Netlify Functions backed by Netlify Blobs for cross-device custom ledger sync and passcode-gated stats.
