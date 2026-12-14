# PANAH UI/UX Audit

> Comprehensive screen-by-screen audit across `panahpsych-landing`, `panahpsych-app`, and `panahpsych-contract`.  
> Priorities: **P0** (Stage 3 approval-gate key screens), **P1** (Stage 4 core journeys), **P2** (Stage 4 secondary/long-tail views).

---

## 1. Cross-Cutting Findings

1. **Fragmented visual systems:** `landing` mixes 2,885 lines of custom CSS (`index.css`), separate `booking.css`, and heavy inline `style={{...}}` objects (`DashboardPage`, `AssessmentResultsPage`, `CollaborationPage`, `Footer`). `app` mixes `portal.css`, `account.css`, `visit-planner.css`, `operations.css`, and hardcoded dark-mode Tailwind hexes. `contract` uses an entirely disconnected medical-teal `#0d9488` + `Vazirmatn` theme.
2. **Design Language violations (`PANAH_DESIGN_LANGUAGE_v1.0.md`):**
   - Emojis in navigation & quiz UI (`Header.tsx` `TESTS_LIST` uses `📊 🌿 🌧️ 💎 🧩 🌌`; `PsychologyTestsPage.tsx` uses `⏱ 📝`; `DashboardPage.tsx` uses `👋`; `Gad7QuizPage.tsx` uses `⚠️ 🔒`).
   - Saturated `rose` / `emerald` / `red` utility colors (`DashboardView`, `Sidebar`, `panahpsych-contract`).
   - Contrast failures on `--text-secondary` (`#737970` on `#E2E4DD` = 3.49:1) and dark cards (`#D8D2C8` on `#68635B` = 3.96:1; `#47443E` on `#B69472` = 3.45:1).
3. **Inconsistent primitives:** Multiple button styles (`.btn-primary`, `.btn-primary-pill`, `.user-panel-btn-primary`, `.bk-primary`, raw Tailwind classes), inconsistent field heights, missing consistent focus rings (`outline` vs `ring`), and non-logical directional CSS (`left`/`right` instead of `start`/`end` in `booking.css`, `portal.css`, `AppointmentsView`).
4. **Artificial loading delay:** `HomePage.tsx` waits 900ms on a `setTimeout` before showing static hero/bento cards, harming perceived performance and LCP.
5. **Legacy dead components in `panahpsych-app`:** `Sidebar.tsx`, `Header.tsx`, `Footer.tsx`, `DashboardView.tsx`, `AppointmentsView.tsx`, `ClientsView.tsx`, `ProfileView.tsx`, `ReviewsView.tsx`, `SettingsView.tsx`, `WorkshopsView.tsx`, `NewAppointmentModal.tsx`, `FinancialRevenueChart.tsx` are not imported by `App.tsx` or `Owner.tsx` (which mount `Portal.tsx` and `Operations.tsx`). Both active portal views and unused/legacy views are inventoried below.

---

## 2. `panahpsych-landing` (`panahpsych.ir`)

| Screen / Component | Role | Purpose | Key UX / UI Problems | Priority |
| --- | --- | --- | --- | --- |
| `Header.tsx` + `NavSearch.tsx` | Public / Client | Floating nav bar, dropdown, search modal, mobile drawer, theme toggle | Dropdown contains emojis; mobile menu is basic stacked list without clear section hierarchy; `NavSearch` (1,459 lines) has dense inline styles & custom modal behavior; header spacing tight on 360–390px. | **P0** |
| `Footer.tsx` | Public | Brand copyright, social links, DigiPay/Blu/eNAMAD trust seals | Inline styles, flat pill wrap on mobile, low visual hierarchy between legal copy, contact links, and trust seals (must preserve DigiPay, Blu, eNAMAD). | **P0** |
| `HomePage.tsx` | Public | Brand hero + collaboration CTA + 3 trust/value cards | 900ms fake `setTimeout` skeleton on static content; sparse hero without calm visual breathing cues/actions; inconsistent card padding & typography sizes (`style={{...}}`). | **P0** |
| `ClientsSoonPage.tsx` + `PaymentStep.tsx` (`/booking`) | Client | 6-step appointment booking & Blu/Zibal/DigiPay checkout | `booking.css` overrides brand tokens (`#fafbf7`, `#224832`); 6-column stepper text cramps at 390px; logical `left` icon placement; payment gateway & receipt upload steps feel utilitarian rather than calm/trustworthy. | **P0** |
| `AuthSoonPage.tsx` (`/auth-soon`, `/darmangar`, `/ravanshenas/*`) | Client / Therapist | Login, signup, password reset, therapist handoff | Cluttered mode tabs/links, inconsistent form field styling and error/success alerts, weak mobile spacing. | **P0** |
| `PsychologyTestsPage.tsx` (`/assessments`) | Public / Client | Catalog of 11 psychological assessments | Emoji metadata (`⏱`, `📝`), uniform flat grid with no category/duration scanning cues or calm hierarchy. | **P0** |
| `Gad7QuizPage.tsx` (`/assessments/gad-7`) + `SmartAnalysisCard.tsx` | Client | GAD-7 intro, consent, 7-step Likert quiz, result | Emojis (`⚠️`, `🔒`), narrow option cards without large touch states/keyboard clarity, inline styles, inconsistent progress bar. | **P0** |
| `DashboardPage.tsx` (`/dashboard`) | Client | Client appointments list with status tabs + test count | Uses `👋` emoji, mixes inline styles and `.user-panel-*` classes, dense appointment cards, basic filter tabs without clear empty/error states. | **P0** |
| `AssessmentResultsPage.tsx` (`/assessment-results`) | Client | Historical quiz results grouped by test type | Heavy inline `style={{...}}` on every element, lacks clean timeline/card hierarchy and responsive spacing. | **P1** |
| `CollaborationPage.tsx` + `CypressTreeAchievements.tsx` (`/collaboration`) | Therapist prospect | Founder letter, standards, interactive achievements tree | Extensive inline styles, long wall of text without clear editorial rhythm/reading width; `CypressTreeAchievements` needs token alignment. | **P1** |
| Remaining 10 Quiz Pages (`Dass21`, `Bdi2`, `Bai`, `Rosenberg`, `Mbti`, `NeoFfi`, `Neo`, `Cfi`, `BarOn`, `Scl90`) | Client | Self-assessment workflows | Duplicated ad-hoc card/option markup and inline styles across 10 files; should share unified `src/ui/` quiz layout & `ChoiceGroup`. | **P1** |
| `ArticlesSoonPage.tsx`, `PsychologistChangePassword.tsx`, `PsychologistDashboard.tsx` | Public / Therapist | Coming-soon placeholder & therapist handoff | Basic `.soon-card` styling; align to `Card`, `EmptyState`, `PageHeader`. | **P2** |

---

## 3. `panahpsych-app` (`app.panahpsych.ir`)

| Screen / Component | Role | Purpose | Key UX / UI Problems | Priority |
| --- | --- | --- | --- | --- |
| `App.tsx` (Auth states + `pendingUser` password screen) | Therapist | Loading, access denied redirect, mandatory initial password reset | Hardcoded `#47443E`/`#F8F5EF`/`#405542`/`text-red-800`; lacks brand header/focus polish. | **P0** |
| `Portal.tsx` (Active therapist shell, hub tiles, `Records` schedule/clients) | Therapist | Top bar, 6-tile hub, upcoming/past appointments, client history | Top bar lacks mobile-friendly action grouping; tile grid drops awkwardly on mobile; appointment rows (`.record`) lack clear status badges & action hierarchy; search/filter row cramped. | **P0** |
| `AvailabilityView.tsx` | Therapist | Weekly slot planner, office management, timeline preview | Dense multi-fieldset layout (`visit-planner.css`), small touch targets on day/duration switches, cluttered published-slot accordions. | **P0** |
| `Owner.tsx` + `Operations.tsx` | Admin / Owner | Owner login + 14-section operations console (`summary`, `payments`, `gateways`, `income`, `bank`, `clients`, `team`, `visits`, `rates`, `offices`, `contracts`, `tests`, `site`, `log`) | `operations.css` is ultra-compressed (32 lines) with tiny inputs, raw `<meter>`, `#304c40` hardcoded active state, cramped action buttons, `<select>` fallback on mobile instead of clean tabs/sheet. | **P0** |
| `Account.tsx` (`Profile`, `Bank`, `Admin`) + `Rates.tsx` | Therapist / Admin | Profile editing, IBAN/bank verification, session fee settings | `account.css` has basic inputs, cramped photo picker, plain text error/status lines, `Rates` grid lacks clear currency/duration hierarchy. | **P1** |
| `OnlineSessionModal.tsx` & `AppointmentNotesModal.tsx` | Therapist | Active session workspace & clinical note modal | Hardcoded modal overlays without consistent `Modal` focus trap / Esc handling / `Button` tokens. | **P1** |
| Unused legacy components (`Sidebar.tsx`, `DashboardView.tsx`, `AppointmentsView.tsx`, `ClientsView.tsx`, `ProfileView.tsx`, `ReviewsView.tsx`, `SettingsView.tsx`, `WorkshopsView.tsx`, `Header.tsx`, `Footer.tsx`, `NewAppointmentModal.tsx`, `FinancialRevenueChart.tsx`) | Legacy / Unused | Earlier prototype views not mounted by `App.tsx` | Hardcoded `#5A564F`/`#A3B69A`/`rose-400` classes; keep untouched or align only if needed after confirming with Sina in Stage 4. | **P2** |

---

## 4. `panahpsych-contract` (`contract.panahpsych.ir`)

| Screen / Component | Role | Purpose | Key UX / UI Problems | Priority |
| --- | --- | --- | --- | --- |
| `src/App.tsx` + `index.css` + `index.html` | Therapist signer | Interactive cooperation contract, legal articles, assistant sidebar/guide, signature upload, submit & A4 PDF/print | Disconnected medical-teal `#0d9488` + `Vazirmatn` + `emerald`/`rose` palette; visually noisy assistant + print guide banners; floating button overlaps mobile content; **must preserve all inline-script DOM IDs and formal B&W `@media print` A4 layout**. | **P0** |
| `public/discipline.html` | Therapist signer | Static disciplinary regulations page | Uses `#0d9488` teal + `Vazirmatn` + bright yellow/orange/red level badges; re-skin in Stage 4 to PANAH olive/earth + `AbarLow` while keeping content. | **P1** |

---

## 5. Live Browser Observations ("Before" Screenshots)

Captured via local Vite dev servers (`127.0.0.1:3000`, `:3001`, `:3002`) at `1440×900`, `960×900` (contract), and `390×844` (mobile).

- **Landing Header & Mobile Drawer:** Hairline border spans behind the floating pill; mobile drawer (`390×844`) attaches with square bottom corners clashing with the pill header; duplicate auth link appears inside drawer while account pill is already visible; active nav link contrast on `/collaboration` is faint.
- **Landing Home & Dark Mode:** Dark mode logo badge renders over an awkward contrasting block; DigiPay badge has low contrast on dark footer; mobile hero horizontal padding is tight at `390px`.
- **Assessments & GAD-7:** Card divider/CTA alignment shifts with description length; DASS-21 copy has typo `"خودشناسی اولویه"` (documented only — preserved verbatim per copy-lock constraint); GAD-7 warning and login-required callouts share identical neutral gray styling; primary CTA falls below the `844px` mobile fold.
- **Auth (`/auth-soon`):** Secondary mode-switch links render as gray underlined boxes; `"بازگشت به صفحه اصلی"` competes visually with the primary submit CTA; inputs rely on placeholders without visible `<label>` elements.
- **Contract (`127.0.0.1:3002`):** `tracking` (`letter-spacing`) on numeric/LTR fields breaks the Persian `"مثال:"` placeholder into disconnected letters; IBAN & address placeholders clip at `960px`; duplicate `"چاپ و خروجی PDF"` buttons appear simultaneously, with the fixed floating mobile button overlapping address inputs at `390×844`; bottom signature/submit column sits slightly off-center. (Note: webview browser does not support `emulateMedia({ media: 'print' })`, so print verification uses `960px` layout + CSS `@media print` inspection.)

