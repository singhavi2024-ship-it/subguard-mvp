# Phase 3: Wireframe and Feature List

## 1. User Journey (7 Steps: Problem → Solved)
1. **Trigger ("I have the problem"):** A college student signs up for a 7-day free trial (e.g., Canva Pro ₹500 or stock footage ₹1,999) or gets surprised by a UPI AutoPay debit SMS and wants to see everything they pay for in one place.
2. **Zero-Friction Entry:** Opens SubGuard on phone or laptop—no bank login, no password—and chooses either **Preview Demo** (to explore sample Indian student subscriptions) or **Start Custom Ledger** (enters a test nickname).
3. **Rapid Logging (<15 sec per app):** Clicks **+ Add**, taps an Indian student quick-fill chip (`Spotify Student ₹59`, `ChatGPT Go ₹399`, `Netflix Mobile ₹149`, etc.) or types a custom trial; next renewal auto-defaults to `+7 days` for trials or `+30 days` for monthly plans.
4. **Spend Reality Check ("Aha Moment"):** Immediately sees true **Monthly Spend**, **Annual Total (`₹`)**, and the **12-Month Cumulative Spend Curve** at the top of the dashboard.
5. **2-Minute Audit:** Clicks through apps and toggles personal audit tags (`Keeping` → `Reviewing` → `Plan to Cancel`), watching **Potential Annual Savings (`₹/yr`)** and the dashed after-audit curve update live.
6. **Pre-Debit Safety Net:** Clicks an upcoming trial in the ledger, selects a **1, 3, or 7-day-before** alert lead time in the Detail Inspector, and clicks **Google Calendar** or **Download `.ics`**.
7. **Solved:** Exports a **CSV** snapshot if needed, knows exact renewal dates days before UPI AutoPay debits, and cancels unwanted mandates on time.

---

## 2. Brainstormed Feature List (18 Features) Sorted with MoSCoW

| # | Feature | MoSCoW | Evidence Link (from Phase 2 Interviews) |
|---|---|---|---|
| 1 | **Quick-Add & Edit Subscription Modal** (name, ₹ price, cycle, next renewal, Free Trial toggle, Indian student presets) | **Must have** | **3/5 refused bank linking** (Sumit, Parth, Adit) & **2/5 conditional** — manual entry must take <15s (`"manual entry only"`, Sumit & Adit). |
| 2 | **Monthly & Annual `₹` Spend Overview + 12-Month Savings Projection** | **Must have** | **5/5 had inaccurate spend estimates**; Akshay underestimated by ₹635/mo (₹7,620/yr) and Adit by ₹78/mo. |
| 3 | **7-Day Free-Trial & Renewal Radar** (urgent countdown badges + `Due 7d` / `Free Trials` filters) | **Must have** | **4/5 lost ₹299–₹1,999 on forgotten trials** (Sumit ₹499, Akshay ₹1,999, Jay ₹1,499, Adit ₹299). |
| 4 | **Personal Audit Tags (`Keeping` / `Reviewing` / `Plan to Cancel`) + Live Annual Savings** | **Must have** | Users needed a safe personal checklist to decide what to cancel without granting write access to UPI (`"read-only"`, Jay). |
| 5 | **Pre-Renewal Calendar Alerts (`1d / 3d / 7d` Google Calendar link + `.ics` download)** | **Must have** | Sumit & Akshay only noticed charges *after* the bank SMS arrived; advance alerts prevent UPI AutoPay debits. |
| 6 | Category Spend Breakdown (horizontal monthly % bars) | **Should have** | Helps heavy multi-app users (Akshay: 8 apps, Jay: 7 apps) spot which category drives spend. |
| 7 | One-click CSV Export | **Should have** | Lets students save/share a personal spreadsheet copy without lock-in. |
| 8 | Two-Option Entry (`Preview Demo` vs. `Custom Ledger` with test nickname) | **Should have** | Lets evaluators inspect sample data in 1 click while testers start an empty ledger cleanly. |
| 9 | Multi-currency Switcher (`INR ₹` default, `USD`, `EUR`, `GBP`) | **Should have** | Useful for international SaaS/AI tools priced in USD. |
| 10 | Accidental-Delete Undo Toast | **Should have** | Prevents data loss when cleaning up a ledger quickly. |
| 11 | Search & Sort (`Renewal date`, `Highest cost`, `Name`) | **Could have** | Helpful once a user tracks 7+ apps (Akshay, Jay). |
| 12 | Cross-device Custom Ledger Sync (nickname-based, zero passwords) | **Could have** | Keeps test ledgers intact across refreshes and devices. |
| 13 | Browser Push / WhatsApp Bot Reminders | **Could have** | Nice upgrade for v2 once calendar alerts are validated. |
| 14 | Historical Month-by-Month Spend Archive | **Could have** | Requires multi-month usage data post-MVP. |
| 15 | Direct Bank / UPI Account Linking & Auto-Fetch | **Won't have (now)** | Explicitly rejected by 3/5 users (fraud/privacy fears) and violates student MVP privacy rules. |
| 16 | Automated One-Click UPI Mandate Cancellation | **Won't have (now)** | High security/trust risk; users refused write access to bank/UPI. |
| 17 | Password / Email Authentication & Payment Checkout | **Won't have (now)** | Out of scope for zero-PII student MVP. |
| 18 | Shared Family / Roommate Split Billing | **Won't have (now)** | Secondary workflow; parked for post-MVP. |

---

## 3. Low-Fidelity Wireframes & Paper Sketch (Core Screens)

* **Clickable Figma Low-Fidelity Prototype (Grey boxes & real labels only, 5 linked screens):** [Open in Figma](https://www.figma.com/design/ssFeqPMEFoi5kuX2hCgvy8) · [Play Clickable Flow](https://www.figma.com/proto/ssFeqPMEFoi5kuX2hCgvy8?node-id=1-2&starting-point-node-id=1-2) *(also mirrored offline in [`docs/phase-3-wireframe-clickable.html`](phase-3-wireframe-clickable.html))*.
* **Hand-Drawn Paper & Pen Sketch (v2 Redraw):** [`docs/phase-3-wireframe-sketch.jpg`](phase-3-wireframe-sketch.jpg)

![SubGuard Hand-Drawn Paper & Pen Wireframe Sketch](phase-3-wireframe-sketch.jpg)

---

## 4. Notes from 2 Wireframe Checks (with Phase 2 Interviewees)

| Check # | Interviewee | Main Task Given | Confusion / Friction Observed | Change Made Before Coding |
|---|---|---|---|---|
| 1 | **Sumit** *(B.Tech 3rd Yr)* | *"You just started a 7-day Canva Pro trial; add it and make sure you'll be reminded before UPI debits."* | Paused on the bare `"Cancel"` tag button—asked if clicking it would cancel his UPI mandate right away. Also wanted to know how many days before renewal the reminder fires. | Renamed tag to **`Plan to Cancel`** with helper copy (*"personal tag only — never cancels UPI/bank"*), and added explicit **`1d / 3d / 7d`** alert lead-time pills. |
| 2 | **Jay** *(B.Sc. Physics 1st Yr)* | *"Find which trial renews soonest and save a reminder for it."* | Found downloading a `.ics` file unfamiliar on mobile and asked for a direct Google Calendar button; also wanted quick-fill Indian student apps (Spotify Student, Netflix Mobile, ChatGPT Go) instead of typing everything from scratch. | Added a one-click **Google Calendar** button next to **Download `.ics`** in the Detail Inspector, and replaced generic presets with Indian student `₹` presets. |

---

## 5. One-Line MVP Scope Statement
> **“My MVP lets Indian college students log recurring apps and free trials in under 15 seconds, see their true annual `₹` spend, and set pre-renewal calendar alerts so that they stop losing money to forgotten UPI AutoPay debits. It will not include bank/UPI account linking, automated mandate cancellation, password/email accounts, or shared split billing.”**
