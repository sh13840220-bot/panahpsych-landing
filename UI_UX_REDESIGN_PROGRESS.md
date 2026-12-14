# PANAH Full UI/UX Redesign — Persistent Progress Log

> **Last Updated:** 2026-12-14  
> **Active Branch (All 3 Repos):** `feature/ui-ux-redesign`  
> **Scope:** `panahpsych-landing` (`panahpsych.ir`), `panahpsych-app` (`app.panahpsych.ir`), `panahpsych-contract` (`contract.panahpsych.ir`)

---

## 1. Repository & Branch Matrix

| Repository | Branch | Base Branch & Commit | Latest Commit | Status |
| --- | --- | --- | --- | --- |
| `panahpsych-landing` | `feature/ui-ux-redesign` | `feature/client-appointment-dashboard` (`eb4dab3`) | `39c0c5e` (Milestone 1 pending) | In Progress |
| `panahpsych-app` | `feature/ui-ux-redesign` | `main` (`2f67e88`) | `8d7fe9f` (Milestone 1 pending) | In Progress |
| `panahpsych-contract` | `feature/ui-ux-redesign` | `main` (`008decb`) | `eac6d09` (Milestone 1 pending) | In Progress |

---

## 2. Completed Tasks

- [x] **Stage 0 — Setup & Baselines:**
  - Branched from `feature/client-appointment-dashboard` (`landing`) and `main` (`app`, `contract`); renamed to `feature/ui-ux-redesign`.
  - Baseline `npm run lint` (`tsc --noEmit`) & `npm run build` passed in all 3 repos:
    - `landing`: JS `1059.45 KB` | CSS `65.91 KB`
    - `app`: JS `491.30 KB` | CSS `69.51 KB`
    - `contract`: JS `370.50 KB` | CSS `29.52 KB`
  - Saved Persian string baselines (`baseline_panahpsych-{landing,app,contract}.json`) via `persian_strings.mjs`.
- [x] **Stage 1 — Audit, Tokens & Before Screenshots:**
  - Documented full screen/component audit in `panahpsych-landing/docs/redesign/AUDIT.md`.
  - Documented brand tokens, WCAG 2.1 contrast audit, and derived tokens in `panahpsych-landing/docs/redesign/TOKENS.md`.
  - Captured "before" screenshots (`1440×900`, `390×844`, `960×900`) in `<artifact_dir>/before/`.
- [x] **Stage 2 — Unified Design System (`palette.css`, `tokens.css`, `src/ui/`, `preview.html`):**
  - Extracted repo-specific light/dark palettes into `src/styles/palette.css` (`palette_check.mjs`: 0 mismatches).
  - Created byte-identical `src/styles/tokens.css` across all 3 repos (8pt grid, radii, 2 diffuse shadows, glass blur, `AbarLow`/`AbarMid` scale, motion + `prefers-reduced-motion`, `--pnh-*` semantic aliases scoped to `:root, .dark, body.dark-mode, .light-theme`, Tailwind v4 `@theme inline`).
  - Copied 10 `Abar*.woff` font files into `panahpsych-contract/public/fonts/` and migrated `contract/src/index.css` & `contract/index.html` from `Vazirmatn` + `#0d9488` to PANAH olive/earth tokens while keeping `#000` `@media print` rules & inline `<script>` intact.
  - Built RTL-safe `src/ui/` primitives (`Button`, `IconButton`, `Card`, `Field`, `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, `ChoiceGroup`, `Badge`, `StatusPill`, `Tabs`, `SegmentedControl`, `Modal`, `BottomSheet`, `Alert`, `Toast`, `Skeleton`, `EmptyState`, `Stepper`, `ProgressBar`, `Avatar`, `Container`, `Section`, `PageHeader`, `DataList`).
  - Created dev-only `preview.html` + `src/preview/main.tsx` + `src/preview/fixtures.json` (+ `stubClient.ts` in `app`), verified excluded from `dist/`.

---

## 3. Pending Milestones

- [x] **Milestone 1:** Commit `UI_UX_REDESIGN_PROGRESS.md` across all 3 repos.
- [x] **Milestone 2:** `panahpsych-landing` — `Header`, `NavSearch`, `ScrollProgress`, `ScrollToTop`, `Footer`, `HomePage`, `CollaborationPage`, `ArticlesSoonPage` (`lint`, `build`, and `persian_diff.mjs` 3703/3703 IDENTICAL).
- [x] **Milestone 3:** `panahpsych-landing` — `AuthSoonPage`, `Psychologist*` auth pages, `DashboardPage` (+ `DashboardPageView`), `booking.css` (`lint`, `build`, and `persian_diff.mjs` 3703/3703 IDENTICAL).
- [x] **Milestone 4:** `panahpsych-landing` — `PsychologyTestsPage`, `TestsSoonPage`, `AssessmentResultsPage` (+ `AssessmentResultsView`), `SmartAnalysisCard`, shared `src/styles/quiz.css` across all 11 quiz pages + `Gad7QuizPage`, `preview.html` screen wiring, `index.css` cleanup (`lint`, `build`, `dist/` clean, `persian_diff.mjs` 3703/3703 IDENTICAL).
- [ ] **Milestone 5:** `panahpsych-app` — `App.tsx` auth states, `Portal.tsx` + `portal.css`, `AvailabilityView` + `visit-planner.css`, `Account.tsx` + `account.css`, `Rates.tsx`, `OnlineSessionModal`, `AppointmentNotesModal`, `Owner.tsx`, `Operations.tsx` + `operations.css`, `preview.html` wiring.
- [ ] **Milestone 6:** `panahpsych-contract` — `App.tsx` screen UI & audit fixes, `public/discipline.html` re-skin, `preview.html` wiring, `contract_dom_check.mjs`.
- [ ] **Milestone 7:** Full lint/build/bundle comparison, `persian_strings.mjs` diff, `dist/` preview check, live browser verification (`1440`, `768`, `390`, `360`, Light & Dark), after-screenshots.
- [ ] **Milestone 8:** Final `UI_UX_REDESIGN_PROGRESS.md` update, `redesign_walkthrough.md` artifact, and 8-section Persian report.

---

## 4. Design & Architectural Decisions

1. **No Figma MCP:** Starter/View seat limit bypassed by building a live clickable React preview (`preview.html`) and unified `src/ui/` library directly in code.
2. **Brand Tokens Source of Truth:** Production code uses `AbarLow`/`AbarMid` and olive/earth palette (`#E2E4DD`, `#F3F4F0`, `#7D8B70`, `#20301E`, `#7F634A`, `#47443E`, `#68635B`, `#A3B69A`, `#B69472`). Discrepancy with `AGENTS.md` (`Vazirmatn` / `#A8C5C0`) will be noted in the final report.
3. **Contract Unification:** `panahpsych-contract` screen UI unified onto PANAH olive/earth light palette + `AbarLow`/`AbarMid` while keeping formal B&W `@media print` A4 layout and all inline `<script>` DOM selectors verbatim.
4. **Copy & Logic Integrity:** Zero changes to Supabase schemas/functions/RPCs, auth flows, payment gateways (Zibal/DigiPay/Blu), routes, or Persian copy (`persian_strings.mjs` verified). Synthetic preview strings live strictly in `src/preview/fixtures.json`.
5. **Unused Legacy Files in `panahpsych-app`:** `Sidebar.tsx`, `DashboardView.tsx`, `AppointmentsView.tsx`, `ClientsView.tsx`, `ProfileView.tsx`, `ReviewsView.tsx`, `SettingsView.tsx`, `WorkshopsView.tsx`, `Header.tsx`, `Footer.tsx`, `NewAppointmentModal.tsx`, `FinancialRevenueChart.tsx` are unmounted dead code; left untouched and flagged for Sina's cleanup decision.

---

## 5. Modified Files Inventory (Updated Per Milestone)

- `panahpsych-landing`: `src/styles/palette.css`, `src/styles/tokens.css`, `src/index.css`, `src/ui/*`, `preview.html`, `src/preview/*`, `docs/redesign/*`, `UI_UX_REDESIGN_PROGRESS.md`
- `panahpsych-app`: `src/styles/palette.css`, `src/styles/tokens.css`, `src/index.css`, `src/ui/*`, `preview.html`, `src/preview/*`, `docs/redesign/PROGRESS.md`, `UI_UX_REDESIGN_PROGRESS.md`
- `panahpsych-contract`: `public/fonts/Abar*.woff`, `index.html`, `src/styles/palette.css`, `src/styles/tokens.css`, `src/index.css`, `src/ui/*`, `preview.html`, `src/preview/*`, `docs/redesign/PROGRESS.md`, `UI_UX_REDESIGN_PROGRESS.md`

---

## 6. Test Results & Blockers

- **Lint & Build (Stage 2):** PASS (`0` errors) in all 3 repos; `dist/` verified clean of `preview` artifacts.
- **Known Localhost Note:** `https://trustseal.enamad.ir/logo.aspx?...` returns `net::ERR_BLOCKED_BY_ORB` on `127.0.0.1` (expected external domain restriction).
- **Blockers:** None.

---

## 7. How to Resume

1. Confirm all 3 repos are on branch `feature/ui-ux-redesign`.
2. Stop any running Vite dev servers before editing `src/` files (Node 26 Windows watcher `EBUSY` guard).
3. Continue from the first unchecked `[ ]` item in Section 3.
4. After each milestone: run `npm run lint`, `npm run build`, and `node <artifact_dir>/scratch/persian_strings.mjs` diff against `baseline_*.json`, update this file, and commit locally (never push/merge/deploy).
