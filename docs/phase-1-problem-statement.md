# Phase 1: What Problem Are You Solving?

## 1. Chosen Niche & Lens
* **Niche:** Indian college students and early-career young adults (ages 18–26) managing recurring digital subscriptions via UPI AutoPay and debit cards.
* **Lens:** Silent recurring money leaks & forgotten free-trial conversions ("invisible spend").

---

## 2. One-Page Problem Statement (Template)

* **Who:** Indian college students and young adults (ages 18–26, living in hostels, shared PGs, or at home) who pay for 3–8 recurring apps/services (streaming, cloud storage, AI tools, editing apps, food passes, fitness) via UPI AutoPay (GPay/PhonePe/Paytm) or debit cards.
* **Problem:** *"I signed up for a free trial for a project or out of curiosity, forgot to cancel it, and UPI AutoPay silently debited ₹299–₹1,999 from my account—I only found out when the bank SMS came after the money was already gone."*
* **When:** Every month around billing cycles and 7-to-14-day free-trial cutoffs—typically happening 1–3 times per semester per student.
* **Today's Workaround:** Relying on memory, scrolling through cluttered bank/UPI SMS alerts after the debit, or manually jotting dates in Notes/Calendar. Existing bank-linked trackers require sensitive bank/UPI credentials that students distrust due to fraud/privacy fears, and spreadsheets require manual math with no countdown alerts.
* **Why It Matters:** Costs students **₹299–₹1,999 per forgotten trial** (and ₹500–₹4,100+/month in scattered recurring spend), triggers surprise low-balance stress on modest budgets, and wastes time disputing or cancelling mandates after billing.

---

## 3. Problem-Hunt Log (20 Observations)

| # | Observation | Source |
|---|---|---|
| 1 | Hostel roommate got debited ₹499 for a photo-editor trial he used once for an Instagram post | Hostel conversation (B.Tech 3rd Yr) |
| 2 | Student realized Canva Pro auto-renewed at ₹500/mo two months after college fest ended | Campus club meeting |
| 3 | Friend didn't know how to find active UPI AutoPay mandates inside PhonePe until after a debit | Mess dinner chat |
| 4 | PG mate underestimated his monthly subscriptions by ₹600+ when listing them out loud | Shared PG discussion |
| 5 | Student paid ₹1,999 for a stock-footage trial after missing a single renewal email | Video editing classmate |
| 6 | Two classmates refused to install a finance tracker because it asked for SMS/bank-reading permissions | WhatsApp hostel group |
| 7 | Student kept paying ₹149/mo for Swiggy One during winter break while living at home | Hostel corridor chat |
| 8 | Design student forgot a 7-day trial on a UI tool and got charged ₹1,499 via UPI AutoPay | College lab observation |
| 9 | Student manually cancels UPI AutoPay immediately after starting any trial because he doesn't trust reminders | Library conversation |
| 10 | Classmate had 2 overlapping cloud storage plans (Google One + iCloud+) without realizing combined annual cost | Study group chat |
| 11 | Student missed a gym auto-debit due to low account balance and had to pay a late fee | Gym locker-room chat |
| 12 | Friend put a trial end date in Apple Notes and never opened the note again until billed | Coffee shop conversation |
| 13 | Student subscribed to Netflix Mobile + JioHotstar + Prime simultaneously during exams without watching them | Hostel room chat |
| 14 | PG resident asked friends on WhatsApp *"how do I cancel this ₹299 recurring payment?"* | College WhatsApp group |
| 15 | Student saw yearly total of ₹15,000+ only after adding up 6 small ₹99–₹399 subscriptions on a calculator | Personal budgeting chat |
| 16 | Classmate tried Google Calendar for renewal reminders but stopped because it didn't track total spend | Class break discussion |
| 17 | Student worried about UPI fraud and avoids connecting any third-party app to his primary bank account | Canteen conversation |
| 18 | Freelancing student lost track of 8 creator tools (editing, stock music, AI, cloud) costing ₹4,100+/mo | Campus creator group |
| 19 | Student paid ₹299/mo for a learning app his younger sibling stopped using 2 months earlier | Phone call with BCA student |
| 20 | Student wanted a 3-day-before alert specifically because cancelling on the billing day is often too late for UPI mandates | Hostel group discussion |

---

## 4. Scoring Table of Top 10 Problems (1–5 Scale)

| # | Problem | Who & Frequency | Pain (1–5) | Frequency (1–5) | Reachability This Week (1–5) | Total (/15) |
|---|---|---|---|---|---|---|
| **1** | **Forgotten free trials & silent UPI AutoPay subscription renewals with no privacy-safe tracker** | **College students, monthly / every trial** | **5** | **5** | **5** | **15** |
| 2 | Splitting group hostel/PG food & outing bills unevenly | Hostel students, weekly | 4 | 5 | 5 | 14 |
| 3 | Missing college assignment & exam deadlines across WhatsApp/LMS | Undergrads, weekly | 4 | 4 | 5 | 13 |
| 4 | Finding verified, affordable PGs near campus without broker scams | New college students, yearly | 5 | 2 | 4 | 11 |
| 5 | Tracking attendance percentage across subjects to stay above 75% | Undergrads, weekly | 3 | 4 | 5 | 12 |
| 6 | Organizing scattered lecture PDFs and past-year exam papers | Undergrads, monthly | 3 | 3 | 5 | 11 |
| 7 | Keeping track of borrowed money/items among roommates | Hostel students, monthly | 3 | 3 | 5 | 11 |
| 8 | Remembering library book return dates to avoid fines | Campus students, monthly | 2 | 3 | 4 | 9 |
| 9 | Comparing mess vs. tiffin meal plans on a tight budget | Hostel/PG students, semesterly | 3 | 2 | 4 | 9 |
| 10 | Finding teammates for hackathons and college project courses | CS/Engg students, semesterly | 3 | 2 | 4 | 9 |

**Selected Problem:** **#1 (Score: 15/15)** — Forgotten free trials & silent UPI AutoPay subscription renewals.

---

## 5. Assumption List (10 Assumptions — Top 3 Riskiest Marked)

1. **[RISKIEST #1]** College students frequently forget to cancel free trials or unused UPI AutoPay subscriptions and get charged unexpectedly.
2. **[RISKIEST #2]** Most students refuse to link their bank account or UPI app to a third-party tracker and strongly prefer fast manual entry over automated bank sync.
3. **[RISKIEST #3]** Seeing total annualized spend in `₹` plus a 3-day pre-renewal reminder is enough to make students actually audit and cancel unused subscriptions.
4. Students underestimate how much they spend monthly across small ₹59–₹500 subscriptions.
5. Students can list and log their 3–8 recurring apps manually in under 2 minutes if given quick-fill Indian presets.
6. Most students pay for recurring apps via UPI AutoPay (GPay/PhonePe/Paytm) rather than credit cards.
7. A 1-click Google Calendar / `.ics` reminder is an acceptable substitute for push notifications in an MVP.
8. Grouping upcoming renewals within 7 days surfaces the most urgent decisions first.
9. Students want to test an app with sample data before typing in their own subscriptions.
10. A browser-based web app (accessible on phone and laptop with zero app-store install) reduces onboarding friction.

---

## 6. 5-Line Reflection (Why This Problem, and Why You)
I chose this problem because I have personally watched friends and hostelmates—and experienced myself—lose ₹300 to ₹2,000 in a single click when a free trial silently auto-debited via UPI AutoPay. Every student I spoke to carries 3–8 small subscriptions that feel harmless individually but quietly add up to ₹10,000–₹40,000 a year. Existing finance apps either demand bank/SMS permissions that Indian students distrust or bury subscriptions under complex budgeting menus. Because I live on campus and use these exact UPI mandates and student plans daily, I can reach real users immediately, understand their exact privacy boundaries, and validate a fast, zero-login solution in days. SubGuard focuses strictly on catching renewals early and making the real annual cost impossible to ignore.
