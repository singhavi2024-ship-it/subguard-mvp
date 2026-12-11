# Phase 2: User Interviews & Research Synthesis

## 1. Research Objective
Validate whether Indian college students underestimate their recurring subscription spend, experience surprise UPI AutoPay / free-trial charges, and prefer manual tracking over bank-account linking.

---

## 2. Interview Questions Used
1. **Monthly Spend (`₹`):** How many paid apps or subscriptions do you currently have, and how much do you estimate they cost per month?
2. **UPI AutoPay / Trial Surprises:** Have you ever been charged for a free trial or recurring UPI mandate you forgot to cancel? Which one and how much?
3. **Current Workflow:** How do you currently track renewal dates (SMS, Notes, calendar, or memory)?
4. **Trust & Privacy:** Would you link your bank account or UPI app to a third-party tracker, or prefer manual entry?
5. **Decision Trigger:** If you could see your yearly total in `₹` and get reminded 3 days before renewal, what would push you to cancel an unused service?

---

## 3. Participant Summary & Findings

| # | Participant | Date | Recording Link | Estimated vs. Actual Monthly Spend | Top Pain Point | Willing to Link Bank? |
|---|---|---|---|---|---|---|

| 1 | Sumit *(B.Tech 3rd Yr, Hostel)* | 2026-12-06 | - [Recording](https://voca.ro/1mkeK5Wh1NeT) | Est. ₹900 vs. Actual ₹916 (Netflix ₹199, Spotify ₹139, YT Premium ₹149, Google One ₹130, Fitness app ₹299) | Forgot to cancel a photo editor trial; UPI AutoPay debited ₹499, noticed only through the bank SMS. | No *(manual entry only)* |


| 2 | Akshay *(B.Com 2nd Yr, Shared PG)* | 2026-12-06 | -[Recording](https://voca.ro/19HTCFafCDmb)| Est. ₹3,500 vs. Actual ₹4,135 (Editing software ₹1,600, Stock music ₹499, Cloud storage ₹650, Netflix ₹199, Spotify ₹139, YT Premium ₹149, Canva Pro ₹500, AI tool ₹399) | Forgot to cancel a stock footage trial; UPI AutoPay debited ₹1,999. | Yes *(separate UPI account only)* |


| 3 | Jay *(B.Sc. Physics 1st Yr, Home)* | 2026-12-06 |  [Recording](https://voca.ro/1bKWwDBstTLq)| Est. ₹2,000 vs. Actual ₹1,715 (Netflix ₹499, Spotify ₹139, YT Premium ₹149, Google One ₹130, JioHotstar ₹149, Canva Pro ₹500, Swiggy One ₹149) | Forgot to cancel a design tool trial; UPI AutoPay debited ₹1,499. | Yes *(read-only, with option to disconnect)* |


| 4 | Parth *(B.Tech 4th Yr, Hostel)* | 2026-12-06 | - [Recording](https://voca.ro/1awuAbeKRQYZ)| Est. ₹200 vs. Actual ₹148 (Spotify Student ₹59, YT Premium Student ₹89) | None; cancels AutoPay right after starting a trial. | No *(manual only)* |


| 5 | Adit *(BCA 2nd Yr, PG)* | 2026-12-06 | - [Recording](https://voca.ro/1j03HKybKp7W)| Est. ₹500 vs. Actual ₹578 (JioHotstar ₹149, Kids' learning app ₹299, Google One ₹130) | Forgot to cancel a kids' learning app; UPI AutoPay debited ₹299. | No *(manual entry, worried about fraud)* |

---

## 4. Key Insights & MVP Impact
* **Most Common Pain Point:** Forgotten free trials and scattered renewal dates triggering unexpected UPI AutoPay debits (4 of 5 participants—Sumit, Akshay, Jay, and Adit; only Parth avoided surprises by canceling immediately).
* **Estimate vs. Actual Spend:** Estimates ranged from ₹200–₹3,500 vs. actuals of ₹148–₹4,135; 3 of 5 underestimated (Sumit by **₹16**, Adit by **₹78**, Akshay by **₹635**) while 2 of 5 overestimated (Parth by **₹52**, Jay by **₹285**).
* **Privacy & Bank Linking:** 3 of 5 refused bank linking (Sumit, Parth, Adit—manual entry / fraud concern), while 2 of 5 accepted only conditional options (Akshay: separate UPI account only; Jay: **read-only with disconnect option**).
* **Direct Impact on MVP:** Built SubGuard as **manual-first and zero-bank-login**, put **yearly `₹` totals and 7-day renewal alerts** front and center, and added quick calendar reminder exports.
