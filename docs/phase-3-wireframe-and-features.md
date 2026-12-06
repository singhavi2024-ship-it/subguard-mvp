# Phase 3: Feature Prioritization & Wireframes

## 1. Prioritized Feature List

### P0 — Core MVP (Built)
1. **Quick-Add & Edit Subscription Modal**
   * Fields: Service name, price, billing cycle (`Monthly`, `Yearly`, `Weekly`), next renewal date (smart defaults: 30 days for subscriptions, 7 days for free trials), category, Free Trial toggle, audit tag (`Keeping`, `Reviewing`, `Plan to Cancel`), and optional notes.
   * One-click Indian student presets (`Spotify Student`, `YouTube Premium Student`, `Netflix Mobile`, `Swiggy One`, `ChatGPT Go`, `Google One 100GB`, `Local Gym`).
2. **Spend Summary Strip**
   * Real-time calculation of **Monthly Spend**, **Annual Total**, **Due in 7 Days** (count and amount), and **Potential Annual Savings** (sum of all items tagged `Plan to Cancel`).
3. **7-Day Renewal Radar**
   * Highlights subscriptions and free trials renewing within 7 days with urgency badges (`<= 3 days` crimson, `4–7 days` amber).
   * Configurable alert lead time (`1`, `3`, or `7` days before renewal) with one-click **Google Calendar** and **`.ics` download** reminders.
4. **Interactive Audit Ledger**
   * Search by service/notes, filter (`All`, `Keeping`, `Reviewing`, `Plan to Cancel`, `Trials`), sort (`Renewal date`, `Highest cost`, `Name A–Z`), and one-click inline status cycling.
5. **Category Spend Breakdown**
   * Horizontal percentage bars showing monthly spend share across `Entertainment`, `Productivity`, `Cloud & AI`, `Health`, `Utilities`, and `Other`.
6. **Zero-Login Privacy, Demo Mode & Portability**
   * Two-option entry screen (`Preview Demo` with pre-loaded test data vs. `Custom Ledger` with a test nickname) so reviewers can inspect sample data immediately while usability testers can start from a clean empty state.
   * Local browser storage (`localStorage`), multi-currency switcher (`INR ₹` default, `USD`, `EUR`, `GBP`), sample data reset, and one-click **Export CSV**.

### Written Justification for Non-Core Additions (Anti-Scope-Creep Note)
* **Two-Option Welcome Mode (`Preview Demo` vs. `Custom Ledger`):** Added so graders can inspect realistic Indian student test data in one click without setup, while usability test participants can start an empty ledger to test Task 2 ("Add a subscription") cleanly. Collects only an optional test nickname—no passwords, emails, or payment details.
* **Lightweight Usability Telemetry (`Live User Stats`):** Added to observe unguided Task 1–4 interaction counts (adds, audit tag cycles, calendar/CSV exports) across test sessions via anonymous session IDs and Netlify Blobs, with zero PII or financial data stored.

### P1 — Post-MVP Roadmap
* Optional browser push or email renewal notifications.
* Historical spend trends over time.

### P2 — Out of Scope for MVP
* Direct bank / UPI API integrations (excluded to preserve user privacy and trust).
* Shared household / multi-user billing splits.

---

## 2. Core User Flow

```mermaid
flowchart LR
    A["Open SubGuard"] --> B{"Subscriptions present?"}
    B -- "No" --> C["Empty state: Add first subscription or Load sample data"]
    B -- "Yes" --> D["Dashboard: Monthly/Annual Spend (₹) + 7-Day Renewal Radar"]
    C --> E["Quick-Add Modal (presets + smart default date)"]
    E --> D
    D --> F["Click audit tag: Keeping / Reviewing / Plan to Cancel"]
    F --> G["Potential Annual Savings updates live"]
    D --> H["Export Google Calendar link, .ics alert, or CSV"]
```

---

## 3. Screen-by-Screen Wireframes

### Desktop Dashboard
```text
+-------------------------------------------------------------------------------+
| SubGuard      [INR (₹) v]   [Export CSV]   [+ Add subscription]               |
+-------------------------------------------------------------------------------+
| Monthly spend     Annual total       Due in 7 days        Potential savings   |
| ₹1,822.58         ₹21,871.00         4 renewals (₹1,208)  ₹7,788.00 / yr      |
+-------------------------------------------------------------------------------+
| [!] Renewing within 7 days                    Alert lead time: [3 days before]|
| * Canva Pro [Free trial] [In 2 days]   ₹500/mo  [Plan to Cancel] [GCal] [.ics]|
| * Swiggy One [Free trial] [In 3 days]  ₹149/mo  [Plan to Cancel] [GCal] [.ics]|
+-------------------------------------------------------------------------------+
| [Search...] [All|Keeping|Reviewing|Plan to Cancel|Trials] [Sort v][Export CSV]|
| -------------------------------------------- | Spend by category              |
| Service          Cost       Next renewal Tag | Productivity   27%  [======  ] |
| Canva Pro        ₹500/mo    In 2 days    [C] | Health         27%  [======  ] |
| Swiggy One       ₹149/mo    In 3 days    [C] | Cloud & AI     22%  [=====   ] |
| Spotify Student  ₹59/mo     In 5 days    [K] | Entertainment  11%  [===     ] |
| Local Gym        ₹500/mo    In 6 days    [R] | Utilities      12%  [===     ] |
+-------------------------------------------------------------------------------+
```

### Add / Edit Subscription Modal
```text
+-----------------------------------------------------+
| Add subscription                                [X] |
|-----------------------------------------------------|
| Quick fill: [Spotify Student] [Netflix Mobile] ...  |
|                                                     |
| Service name      [ e.g. Spotify Student, Canva   ] |
| Price (₹) & Cycle [ 149      ] [ Monthly        v ] |
| Next renewal date [ 2027-01-05 ] [ Category     v ] |
| [ ] This is a free trial (defaults to 7 days)       |
| Audit decision (personal tag only)                  |
|   ( Keeping )   ( Reviewing )   ( Plan to Cancel )  |
| Notes (optional)  [ e.g. Cancel before Friday     ] |
|                          [ Cancel ] [ Add subscription ]
+-----------------------------------------------------+
```

### Mobile Layout (`<= 600px`)
* Compact header with currency switcher and primary `+ Add subscription` CTA.
* 2×2 spend summary grid.
* Stacked 7-Day Renewal Radar cards and horizontally scrollable audit ledger table.

---

## 4. Visual Design System
* **Style:** Clean personal-finance ledger with tabular numerals and high-contrast status tags.
* **Palette:** Canvas `#F6F7F9`, Surface `#FFFFFF`, Primary Ink `#111827`, Muted Ink `#525D6F`, Accent Cobalt `#1D4ED8`, Urgent Crimson `#B91C1C`, Caution Amber `#B45309`, Savings Emerald `#047857`.
* **Typography:** `Plus Jakarta Sans` for UI text and `IBM Plex Mono` for currency amounts and dates.
