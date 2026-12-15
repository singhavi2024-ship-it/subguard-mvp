# Phase 5: Test with Users and Fix the Issues

## 1. Usability Testing Setup (2 Rounds: Test → Fix → Re-Test)
* **Round 1 Testers (5 people):** 3 returning interviewees from Phase 2 (**Sumit**, **Akshay**, **Jay**) + 2 additional college students (**Parth**, **Adit**).
* **Round 2 Re-Test (2 people, including 1 new tester):** **Akshay** (returning from Round 1) + **Rohan** *(B.Tech 2nd Yr, new tester who had never seen SubGuard)*.
* **Protocol:** 20–30 minute think-aloud sessions (recorded with consent). Zero guidance during tasks; if stuck, only asked *"What would you do next?"*.

---

## 2. Test Script (3 Goal-Based Tasks + 3 Wrap-Up Questions)

### Tasks (Real Goals — No Button Instructions)
1. **Task 1 — Prevent a Silent Trial Debit:** *"You just signed up for a 7-day Canva Pro trial (₹500/month) for a college fest poster. Make sure you won't forget and get charged on UPI AutoPay next week."*
2. **Task 2 — Find Yearly Waste:** *"Look at your active recurring apps, decide which ones aren't worth paying for anymore, and figure out how much money you'd save over the next 12 months if you drop them."*
3. **Task 3 — Save Your Backup & Come Back Later:** *"Keep a spreadsheet copy of your list for your own records, then refresh the page and check that your changes didn't disappear."*

### Wrap-Up Questions (Asked After All 3 Tasks)
1. *"What was most confusing?"*
2. *"What would you change first?"*
3. *"Would you use this next week? Why or why not?"*

---

## 3. Issue Log (Round 1 Observations & Prioritization)

| Issue # | What Happened | Testers Hit | Severity | Status | Fix Implemented / Planned |
|---|---|---|---|---|---|
| **#1** | Refreshing the browser in Demo mode wiped newly added subscriptions back to default sample data; Custom Ledger didn't persist across devices. | 3 / 5 | **Blocker** | **Fixed** | Made Demo mode read `localStorage` before falling back to samples, and added Netlify Blobs `/api/ledger` sync for Custom Ledgers ([`995aa7d`](https://github.com/singhavi2024-ship-it/subguard-mvp/commit/995aa7d)). |
| **#2** | Testers hesitated to click the bare `Cancel` tag because they feared it would immediately trigger a live UPI mandate cancellation. | 3 / 5 | **Major** | **Fixed** | Renamed tags to **`Keeping` / `Reviewing` / `Plan to Cancel`** with explicit helper text (*"Personal audit tag only — never cancels UPI/bank mandates"*). |
| **#3** | Downloading an `.ics` file required manual calendar import on phone/web; testers expected a 1-click Google Calendar link and choice of reminder lead time (1d/3d/7d). | 3 / 5 | **Major** | **Fixed** | Added selectable **`1d / 3d / 7d`** alert pills and a direct **Google Calendar** button alongside `.ics` download in `DetailInspector`. |
| **#4** | Sample-data reset buttons (`Reset sample data` / `Load sample data`) still showed up inside Custom Ledger mode, confusing users who wanted only their own items. | 2 / 5 | **Major** | **Fixed** | Gated all sample-data buttons strictly to `userMode === 'demo'` ([`a7ff2f4`](https://github.com/singhavi2024-ship-it/subguard-mvp/commit/a7ff2f4)). |
| **#5** | Landing page showed `Get Started`, `Start Custom Ledger`, and an inline nickname input box all at once, making the first screen feel redundant. | 2 / 5 | **Major** | **Fixed** | Moved the nickname input to a dedicated, focused Polar onboarding step triggered by `Get Started` / `Start Custom Ledger` ([`f6517ee`](https://github.com/singhavi2024-ship-it/subguard-mvp/commit/f6517ee)). |
| **#6** | Accidental delete removed a subscription with no recovery option. | 1 / 5 | **Minor** | **Fixed** | Added a 4-second inline **Undo** button inside the delete toast ([`63f34ff`](https://github.com/singhavi2024-ship-it/subguard-mvp/commit/63f34ff)). |
| **#7** | Wanted automatic WhatsApp/push notification 3 days before UPI debit without opening Google Calendar. | 2 / 5 | **Minor** | **v2 Backlog** | Parked in v2 backlog to keep MVP zero-PII and zero-phone-number. |

---

## 4. Before-and-After Comparison (Round 1 vs. Round 2)

| Task | Round 1 Completion (5 Testers) | Round 1 Avg Time & Friction | Round 2 Completion (2 Testers: 1 Returning + 1 New) | Round 2 Avg Time & Outcome |
|---|---|---|---|---|
| **Task 1:** Prevent a silent Canva Pro trial debit | **3 / 5** (60%) *(2 needed help with `.ics` import)* | 2m 25s — confused by `.ics` file & 14-day default date | **2 / 2** (100%) | 58s — used `+7d` trial auto-date + 1-click Google Calendar (`3d` alert) |
| **Task 2:** Audit apps & find 12-month savings | **4 / 5** (80%) *(1 hesitated on `Cancel` wording)* | 1m 40s — paused fearing live UPI cancellation | **2 / 2** (100%) | 42s — immediately understood `Plan to Cancel` & read 12-month savings curve |
| **Task 3:** Export CSV & verify data persists after refresh | **2 / 5** (40%) *(3 saw Demo reset on refresh)* | 1m 50s — data vanished on reload in Demo mode | **2 / 2** (100%) | 35s — exported CSV from top bar; all edits stayed intact after refresh |

* **Recording Links (Round 1 & Round 2):** `[Add Drive / Loom folder link with your 5 Round-1 + 2 Round-2 session recordings]`

---

## 5. v2 Release Notes (Linked to Real GitHub Commits)
* **Fixed persistence & cross-device custom ledger sync** ([`995aa7d`](https://github.com/singhavi2024-ship-it/subguard-mvp/commit/995aa7d)): Demo edits now survive page reloads and Custom Ledgers sync to Netlify Blobs (`/api/ledger`) by nickname.
* **Dedicated custom-ledger onboarding step** ([`f6517ee`](https://github.com/singhavi2024-ship-it/subguard-mvp/commit/f6517ee)): Decluttered the landing screen and added a discreet passcode-protected stats icon.
* **Polar obsidian monochrome redesign & 12-month projection chart** ([`898ae2b`](https://github.com/singhavi2024-ship-it/subguard-mvp/commit/898ae2b)): Replaced cluttered cards with a structured split Billing + 12-Month Spend vs. After-Audit curve and right-hand Detail Inspector.
* **Hidden sample-data controls in Custom Ledger** ([`a7ff2f4`](https://github.com/singhavi2024-ship-it/subguard-mvp/commit/a7ff2f4)): Removed `Reset sample data` and `Load sample data` when users are managing their own list.
* **62% smaller initial bundle + Delete Undo toast** ([`63f34ff`](https://github.com/singhavi2024-ship-it/subguard-mvp/commit/63f34ff)): Lazy-loaded charts (`React.lazy`) and added 1-click Undo on deletion.
* **Private owner telemetry** ([`5c3eb0a`](https://github.com/singhavi2024-ship-it/subguard-mvp/commit/5c3eb0a)): Removed public stats button from footer and locked `/api/stats` behind `STATS_ADMIN_KEY`.

---

## 6. Final Decision: **Continue**

**Decision:** **Continue** developing SubGuard into v2 (no pivot, do not stop).

**Evidence-Based Reasoning:**
1. **Confirmed real pain with real rupee cost:** In Phase 2, 4 of 5 real Indian college students had already lost between **₹299 and ₹1,999** to forgotten UPI AutoPay trials (and the 5th actively cancels mandates immediately out of fear), while 3 of 5 underestimated their monthly spend by up to **₹635/month (₹7,620/year)**.
2. **Privacy-first manual positioning validated:** 3 of 5 students flatly refused bank/UPI linking due to fraud fears and 2 of 5 rejected standard primary-bank access. SubGuard's zero-login, Indian-preset manual flow directly fits this trust boundary.
3. **Clear usability turnaround after v2 fixes:** Fixing the Demo refresh reset bug, clarifying `Plan to Cancel` copy, and adding 1-click Google Calendar alerts (`1d / 3d / 7d`) lifted unguided task completion from **60% / 80% / 40%** in Round 1 to **100% across all 3 tasks** in Round 2—with both Round 2 testers saying they would use it before their next free trial.
4. **Next v2 focus (from backlog):** Add optional zero-password PWA push reminders (3 days before renewal) and a quick UPI-mandate cancellation guide link per app (GPay / PhonePe / Paytm) so students can act immediately when reminded.
