# Phase 1: Problem Statement

## Project Overview
**SubGuard** — A privacy-first personal subscription and free-trial renewal tracker built for Indian college students and young adults (INR / UPI AutoPay context).

---

## 1. Problem Statement
College students and young professionals routinely lose **₹300–₹1,000+ per month** on forgotten free trials, silent UPI AutoPay mandates, and unused recurring apps (streaming, food-delivery passes, cloud storage, AI tools, and gym memberships).

Existing tracking solutions either require linking sensitive bank/UPI credentials—which most students distrust—or are buried inside bloated finance apps that take too long to set up. As a result, users only notice unwanted charges **after** money has already been debited.

---

## 2. Target Audience
* **Primary Users:** College students and early-career young adults (ages 18–26) managing modest monthly budgets (₹500–₹1,500 discretionary spend).
* **Current Habits:** Pay for 4–8 recurring services (Spotify Student, YouTube Premium, JioHotstar, Netflix Mobile, Swiggy One, Zomato Gold, Google One, ChatGPT Go, local gym) via UPI AutoPay or debit cards, and frequently try 7–14 day free trials.
* **Core Pain Points:**
  * Free trials silently convert into paid UPI AutoPay debits with no advance warning.
  * No single view of total monthly and annualized recurring spend in `₹`.
  * Reluctance to connect bank accounts or UPI apps to third-party trackers due to privacy and security concerns.

---

## 3. Gaps in Existing Alternatives
| Alternative | Key Limitation |
|---|---|
| Spreadsheets (Excel / Google Sheets) | Requires manual formulas, offers no renewal countdowns or alerts, and is clunky on mobile. |
| Bank-linked trackers | Require bank/SMS permissions, raise privacy concerns, and often sit behind a paid subscription. |
| Manual calendar reminders | Show individual dates but do not calculate total monthly/yearly spend or highlight potential savings. |

---

## 4. Proposed Solution
**SubGuard** is a lightweight, zero-login web application (all data stays locally on the user's device) that enables users to:
1. **Log any app or free trial in under 15 seconds** using Indian student quick-fill presets and smart default renewal dates.
2. **See real monthly and annual spend in `₹`** alongside a live category breakdown.
3. **Catch upcoming renewals early** via a 7-day Renewal Radar with one-click Google Calendar and `.ics` reminders (1, 3, or 7 days before billing).
4. **Run a 2-minute subscription audit** by tagging services as `Keeping`, `Reviewing`, or `Plan to Cancel` to instantly calculate potential annual savings.

---

## 5. MVP Success Metrics
* **Setup Speed:** A new user can log 3 subscriptions in under 60 seconds.
* **Value Discovery:** At least 4 out of 5 users discover a higher actual monthly spend than they estimated or flag at least 1 service to review/cancel.
* **Usability:** Zero blocking issues during unguided usability testing across core tasks.
