# Phase 5: Usability Testing & Iteration Log

## 1. Usability Test Protocol
Participants tested the live SubGuard MVP while thinking aloud across four unguided tasks (~10 minutes per session):

1. **Task 1 — Comprehension (1 min):** Explain what the app does and identify how much can be saved annually from flagged items without clicking anything.
2. **Task 2 — Core Creation (2 min):** Add a real subscription or free trial, set its next renewal date, and save it.
3. **Task 3 — Audit Action (2 min):** Locate an item (e.g., `Netflix Mobile`) and flag it as `Plan to Cancel`, then observe what updates on screen.
4. **Task 4 — Safety Net (2 min):** Set a calendar reminder for an upcoming free trial and export the subscription list as a CSV.

---

## 2. Pre-Launch QA Summary
| Verification Check | Status | Notes |
|---|---|---|
| TypeScript strict build (`tsc -b && vite build`) | Pass | Zero type errors or build warnings. |
| Empty state & sample data reset | Pass | Clean empty-state onboarding and instant Indian student sample reload. |
| Billing cycle normalization | Pass | Weekly (`×52/12`), Monthly (`×1`), and Yearly (`/12`) totals compute accurately. |
| LocalStorage persistence | Pass | Subscriptions, currency (`INR ₹` default), and alert lead time persist across refreshes. |
| Mobile responsiveness (`<= 600px`) | Pass | Summary collapses cleanly into a 2×2 grid; ledger table scrolls smoothly. |

---

## 3. User Testing Feedback & Fixes Implemented

| # | Participant | Task | Friction Observed | Severity | Fix Implemented | Status |
|---|---|---|---|---|---|---|
| 1 | Sumit *(B.Tech 3rd Yr)* | Task 4 *(CSV Export)* | Missed "Export CSV" initially because it blended in with topbar actions; also wanted relatable Indian app examples. | Low | Added a dedicated **Export CSV** button directly in the ledger toolbar and updated form placeholders with Indian student apps (`Spotify Student`, `Swiggy One`, `Canva`, `Netflix`, `Gym`). | Verified |
| 2 | Akshay *(B.Com 2nd Yr)* | Task 4 *(Calendar Alert)* | Wanted to choose a 1-day or 3-day pre-renewal reminder instead of a single fixed offset. | Medium | Added a persisted **Alert lead time** selector (`1`, `3`, or `7` days before) in the Renewal Radar that updates both `.ics` alarms and Google Calendar event dates. | Verified |
| 3 | Jay *(B.Sc. Physics 1st Yr)* | Task 3 *(Audit Action)* | Hesitated to click `Cancel` because he thought it would trigger a live UPI mandate cancellation immediately. | High | Renamed audit tags to **Keeping / Reviewing / Plan to Cancel** across the app and added helper text and tooltips clarifying they are personal audit tags only. | Verified |
| 4 | Parth *(B.Tech 4th Yr)* | Task 4 *(Calendar Export)* | Downloading an `.ics` file required extra manual import steps in Google Calendar; expected a direct one-click link. | Medium | Added a one-click **Google Cal** button pre-filled with the reminder date, price, and notes alongside `.ics` download in both the radar and table rows. | Verified |
| 5 | Adit *(BCA 2nd Yr)* | Task 2 *(Add Subscription)* | The default 14-day renewal date felt arbitrary when adding monthly plans or 7-day free trials. | Medium | Updated the modal to default new subscriptions to **30 days from today**, automatically switching to **7 days** when "This is a free trial" is checked. | Verified |

---

## 4. Post-Fix Verification
* All 5 usability fixes—along with switching the default currency to **INR (`₹`)** and updating sample data to realistic Indian student subscriptions—were implemented and verified with a clean production build (`tsc -b && vite build`, 0 errors).
